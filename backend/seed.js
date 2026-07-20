/**
 * Seed script - Creates a default admin user
 * Run: npm run seed
 */
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

const seedAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    const existingAdmin = await User.findOne({ email: 'admin@emcobe.com' });

    if (existingAdmin) {
      console.log('Admin user already exists:');
      console.log('  Email: admin@emcobe.com');
      console.log('  Username: admin');
      console.log('  Password: admin123');
    } else {
      await User.create({
        fullName: 'System Admin',
        username: 'admin',
        email: 'admin@emcobe.com',
        password: 'admin123',
        role: 'admin',
      });
      console.log('Admin user created successfully!');
      console.log('  Email: admin@emcobe.com');
      console.log('  Username: admin');
      console.log('  Password: admin123');
    }

    // Also create a demo user
    const existingUser = await User.findOne({ email: 'user@emcobe.com' });
    if (!existingUser) {
      await User.create({
        fullName: 'Demo User',
        username: 'demouser',
        email: 'user@emcobe.com',
        password: 'user123',
        role: 'user',
      });
      console.log('Demo user created successfully!');
      console.log('  Email: user@emcobe.com');
      console.log('  Username: demouser');
      console.log('  Password: user123');
    }

    await mongoose.disconnect();
    console.log('Done!');
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seedAdmin();
