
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

// ==================================================
// CORS CONFIGURATION
// ==================================================

const allowedOrigin = (origin, callback) => {
    // Allow requests without an Origin header
    // and local development environments.
    const isLocalhost =
        /^http:\/\/localhost:(3000|3001|3002|3003|3004|3005|3006|3007|3008|3009|3010)$/.test(origin || '');

    // Main production Vercel domain
    const isProductionVercel =
        origin === 'https://smart-campus-booking-frontend.vercel.app';

    // Vercel preview deployment domains
    const isVercelPreview =
        /^https:\/\/smart-campus-booking-frontend-[a-z0-9-]+\.vercel\.app$/.test(origin || '');

    const allowed =
        !origin ||
        isLocalhost ||
        isProductionVercel ||
        isVercelPreview;

    if (allowed) {
        callback(null, true);
    } else {
        console.log('[CORS] Blocked origin:', origin);
        callback(new Error('Not allowed by CORS'));
    }
};

// ==================================================
// SOCKET.IO CONFIGURATION
// ==================================================

const io = new Server(server, {
    cors: {
        origin: allowedOrigin,
        methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
        credentials: true
    }
});

// ==================================================
// MIDDLEWARE
// ==================================================

app.use(cors({
    origin: allowedOrigin,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    credentials: true
}));

app.use(express.json());

// ==================================================
// MONGODB CONNECTION
// ==================================================

mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log('MongoDB connected');
    })
    .catch(err => {
        console.error('MongoDB connection error:', err);
    });

// ==================================================
// ROUTES
// ==================================================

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

// ==================================================
// AUTO-CANCEL CRON JOB
// ==================================================

cron.schedule('* * * * *', async () => {
    try {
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

// ==================================================
// SOCKET.IO CONNECTION
// ==================================================

io.on('connection', (socket) => {

    console.log('User connected:', socket.id);

    socket.on('disconnect', () => {
        console.log('User disconnected:', socket.id);
    });

});

// ==================================================
// SERVER START
// ==================================================

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

// ==================================================
// EXPORT
// ==================================================

module.exports = { io };
