
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Resource = require('./models/Resource');

dotenv.config();

const halls = [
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
];

async function seedResources() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    for (const hall of halls) {
      await Resource.updateOne(
        { name: hall.name },
        { $set: hall },
        { upsert: true }
      );

      console.log(`Restored: ${hall.name}`);
    }

    console.log('All halls restored successfully.');
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await mongoose.disconnect();
  }
}

seedResources();
