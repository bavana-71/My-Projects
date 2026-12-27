
require('dotenv').config();
const mongoose = require('mongoose');
const Resource = require('./models/Resource');

async function updateImages() {
  await mongoose.connect(process.env.MONGO_URI);

  const images = {
    'Quantum Theatre': '/hall-images/quantum-theatre.jpg',
    'SDC Hall': '/hall-images/sdc-hall.jpg',
    'Core Space': '/hall-images/core-space.jpg',
   'Mini Auditorium': '/hall-images/mini-auditorium.jpeg',
    'Conference Room A': '/hall-images/conference-hall-a.jpg'
  };

  for (const [name, imageUrl] of Object.entries(images)) {
    await Resource.updateOne(
      { name },
      { $set: { imageUrl } }
    );
  }

  console.log('All five hall images updated!');
  await mongoose.disconnect();
}

updateImages().catch(async (error) => {
  console.error(error);
  await mongoose.disconnect();
  process.exit(1);
});
