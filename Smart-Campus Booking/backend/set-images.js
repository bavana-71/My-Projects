require('dotenv').config();
const mongoose = require('mongoose');
const Resource = require('./models/Resource');

const images = {
  'Mini Auditorium': '/images/mini-auditorium.jpg',
  'Conference Room A': '/images/conference-room-a.jpg'
};

async function run() {
  await mongoose.connect(process.env.MONGO_URI);
  for (const [name, imageUrl] of Object.entries(images)) {
    const result = await Resource.updateOne({ name }, { $set: { imageUrl } });
    console.log(name, result.matchedCount ? 'updated' : 'not found');
  }
  await mongoose.disconnect();
}

run().catch((error) => { console.error(error); process.exit(1); });