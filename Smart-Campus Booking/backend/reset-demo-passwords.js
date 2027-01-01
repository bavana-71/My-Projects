require('dotenv').config();

const mongoose = require('mongoose');
const User = require('./models/User');

const demoAccounts = [
  { email: 'student@campus.com', password: 'Student@123' },
  { email: 'faculty@campus.com', password: 'Faculty@123' },
  { email: 'admin@campus.com', password: 'Admin@123' }
];

async function resetDemoPasswords() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connected');

    for (const account of demoAccounts) {
      const user = await User.findOne({ email: account.email });

      if (!user) {
        console.log('Account not found:', account.email);
        continue;
      }

      user.password = account.password;
      await user.save();

      console.log('Updated:', user.email, '| Role:', user.role);
    }
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await mongoose.disconnect();
  }
}

resetDemoPasswords();
