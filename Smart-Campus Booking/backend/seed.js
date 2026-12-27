const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Resource = require('./models/Resource');
const bcrypt = require('bcryptjs');

dotenv.config();

const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/campus-booking';

mongoose.connect(mongoUri)
  .then(async () => {
    console.log('Connected to MongoDB');

    // Clear existing
    await User.deleteMany({});
    await Resource.deleteMany({});

    // Sample users
    const hashedAdmin = await bcrypt.hash('admin123', 10);
    const hashedStudent = await bcrypt.hash('student123', 10);
    const hashedFaculty = await bcrypt.hash('faculty123', 10);

    await User.insertMany([
      { email: 'admin@campus.com', password: hashedAdmin, role: 'admin' },
      { email: 'student@campus.com', password: hashedStudent, role: 'student' },
      { email: 'faculty@campus.com', password: hashedFaculty, role: 'faculty' }
    ]);

    // Sample resources - Added detailed halls with descriptions
await Resource.insertMany([
      {
        name: 'Quantum Theatre',
        type: 'hall',
        capacity: 150,
        description: 'Modern theatre hall for performances and large gatherings.',
        imageUrl: 'https://instasize.com/p/ba4628d11c35d649daf1d9eee72e292a3f648e91d5c27c670e2c84bebc1ff479',
        features: ['AC', 'Projector', 'Stage', 'Sound System', 'Lighting'],
        qrCodeUrl: 'https://q.me-qr.com/nsd0usah',
        isBooked: false
      },
      {
        name: 'SDC Hall',
        type: 'hall',
        capacity: 100,
        description: 'Premium hall for events.',
        imageUrl: 'https://ibb.co/xqpQ9cYY',
        features: ['AC', 'Projector', 'Stage', 'WiFi'],
        isBooked: false
      },
      {
        name: 'Core Space',
        type: 'hall',
        capacity: 80,
        description: 'Modern core space for meetings.',
        imageUrl: 'https://ibb.co/5h8tNc8f',
        features: ['AC', 'Projector', 'Whiteboard'],
        isBooked: false
      },
      {
        name: 'Mini Auditorium',
        type: 'hall',
        capacity: 50,
        description: 'Small auditorium for intimate events.',
        features: ['AC', 'Projector'],
        isBooked: false
      },
      {
        name: 'Conference Room A',
        type: 'hall',
        capacity: 30,
        description: 'Conference room for small meetings.',
        features: ['AC', 'Whiteboard', 'WiFi'],
        isBooked: false
      }
    ]);

    console.log('Sample halls seeded with features');
    process.exit(0);
  }).catch(err => {
    console.error(err);
    process.exit(1);
  });
