
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

const demoUsers = [
  {
    email: 'admin@campus.com',
    password: 'admin123',
    role: 'admin'
  },
  {
    email: 'student@campus.com',
    password: 'student123',
    role: 'student'
  },
  {
    email: 'faculty@campus.com',
    password: 'faculty123',
    role: 'faculty'
  }
];

async function seedUsers() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    for (const demo of demoUsers) {
      let user = await User.findOne({ email: demo.email });

      if (user) {
        user.password = demo.password;
        user.role = demo.role;
        await user.save();
        console.log(`Updated: ${demo.email}`);
      } else {
        user = new User(demo);
        await user.save();
        console.log(`Created: ${demo.email}`);
      }
    }

    console.log('Demo users fixed successfully.');
  } catch (error) {
    console.error('Seeding failed:', error);
  } finally {
    await mongoose.disconnect();
  }
}

seedUsers();
