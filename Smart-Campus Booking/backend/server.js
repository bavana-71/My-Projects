
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const http = require('http');
const { Server } = require('socket.io');
const cron = require('node-cron');

// Models
const Booking = require('./models/Booking');
const Notification = require('./models/Notification');

dotenv.config();

const app = express();
const server = http.createServer(app);

// ---------------- CORS CONFIGURATION ----------------

const allowedOrigins = [
    'http://localhost:3000',
    'http://localhost:3001',
    'http://localhost:3002',
    'http://localhost:3003',
    'http://localhost:3004',
    'http://localhost:3005',
    'http://localhost:3006',
    'http://localhost:3007',
    'http://localhost:3008',
    'http://localhost:3009',
    'http://localhost:3010',
    'https://smart-campus-booking-frontend.vercel.app'
];

const allowedOrigin = (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
    } else {
        console.error('Blocked CORS origin:', origin);
        callback(new Error('Not allowed by CORS'));
    }
};

// ---------------- SOCKET.IO ----------------

const io = new Server(server, {
    cors: {
        origin: allowedOrigin,
        methods: ['GET', 'POST', 'PUT', 'DELETE'],
        credentials: true
    }
});

// ---------------- MIDDLEWARE ----------------

app.use(cors({
    origin: allowedOrigin,
    credentials: true
}));

app.use(express.json());

// ---------------- MONGODB CONNECTION ----------------

mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log('MongoDB connected');
    })
    .catch(err => {
        console.error('MongoDB connection error:', err);
    });

// ---------------- ROUTES ----------------

const authRoutes = require('./routes/auth');
const bookingRoutes = require('./routes/booking');
const checkinRoutes = require('./routes/checkin');
const chatbotRoutes = require('./routes/chatbot');
const adminRoutes = require('./routes/admin');

// Basic route
app.get('/', (req, res) => {
    res.send('Campus Booking Backend Ready');
});

// Authentication
app.use('/api/auth', authRoutes);

// Booking
app.use('/api/bookings', bookingRoutes);

// Check-in
app.use('/api/checkin', checkinRoutes);

// Chatbot
app.use('/api/chatbot', chatbotRoutes);

// Admin
app.use('/api/admin', adminRoutes);

// ---------------- AUTO-CANCEL CRON JOB ----------------

cron.schedule('* * * * *', async () => {
    try {
        // Avoid database operations before MongoDB connects
        if (mongoose.connection.readyState !== 1) {
            return;
        }

        const bookings = await Booking.find({
            status: 'confirmed',
            checkInTime: null,
            startTime: {
                $lt: new Date(Date.now() - 40 * 60 * 1000)
            }
        });

        for (const booking of bookings) {
            booking.status = 'cancelled';

            // Existing resource update logic retained
            if (booking.resourceId) {
                booking.resourceId.isBooked = false;
                await booking.resourceId.save();
            }

            await booking.save();

            const notif = new Notification({
                userId: booking.userId,
                message: 'Booking auto-cancelled due to no check-in within 40 minutes',
                type: 'cancel'
            });

            await notif.save();

            io.to(booking.userId.toString()).emit(
                'notification',
                notif
            );
        }

    } catch (error) {
        console.error('Auto-cancel cron error:', error);
    }
});

// ---------------- SOCKET.IO CONNECTION ----------------

io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    socket.on('disconnect', () => {
        console.log('User disconnected:', socket.id);
    });
});

// ---------------- SERVER START ----------------

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

// ---------------- EXPORT ----------------

module.exports = { io };
