const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const courseRoutes = require('./routes/courses');
const sessionRoutes = require('./routes/sessions');
const Course = require('./models/Course');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/sessions', sessionRoutes);

// Root route
app.get('/', (req, res) => {
  res.json({ message: 'Smart Learning Environment API is running' });
});

// Seed Initial Courses Function
const seedCourses = async () => {
  try {
    const coursesData = require('./coursesData');
    await Course.deleteMany({});
    console.log('Seeding initial adaptive courses...');
    await Course.insertMany(coursesData);
    console.log('Courses seeded successfully!');
  } catch (err) {
    console.error('Failed to seed courses:', err);
  }
};

// Seed Initial Admin User
const seedAdmin = async () => {
  try {
    const User = require('./models/User');
    const bcrypt = require('bcryptjs');
    const adminExists = await User.findOne({ role: 'admin' });
    if (!adminExists) {
      console.log('Seeding initial admin credentials...');
      const hashedPassword = await bcrypt.hash('admin', 10);
      const newAdmin = new User({
        username: 'admin',
        email: 'admin@gmail.com',
        password: hashedPassword,
        role: 'admin',
        preferences: {
          learningStyle: 'Interactive',
          dailyTargetSeconds: 3600
        }
      });
      await newAdmin.save();
      console.log('Admin user seeded successfully (admin / admin).');
    }
  } catch (err) {
    console.error('Failed to seed admin user:', err);
  }
};

// MongoDB Connection
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/smart_learning';

mongoose.connect(MONGODB_URI)
  .then(() => {
    console.log('Successfully connected to MongoDB.');
    seedCourses();
    seedAdmin();
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  })
  .catch(err => {
    console.error('MongoDB connection error:', err);
    // If local MongoDB is not running, we start the server anyway so UI can run with dynamic fallbacks or user can run it later
    console.log('Starting server in offline-database fallback mode (API endpoints will return mocks where appropriate)...');
    app.listen(PORT, () => {
      console.log(`Server running in fallback mode on port ${PORT}`);
    });
  });
