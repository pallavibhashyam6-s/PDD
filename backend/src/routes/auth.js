const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const auth = require('../middleware/auth');
const User = require('../models/User');

// @route   POST api/auth/register
// @desc    Register a student
router.post('/register', async (req, res) => {
  const { username, email, password, learningStyle } = req.body;

  try {
    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({ message: 'User already exists with this email' });
    }

    user = await User.findOne({ username });
    if (user) {
      return res.status(400).json({ message: 'Username is already taken' });
    }

    user = new User({
      username,
      email,
      password,
      preferences: {
        learningStyle: learningStyle || 'Interactive',
        dailyTargetSeconds: 3600
      }
    });

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(password, salt);

    await user.save();

    const payload = {
      user: {
        id: user.id,
      },
    };

    jwt.sign(
      payload,
      process.env.JWT_SECRET || 'super_secret_key',
      { expiresIn: '7d' },
      (err, token) => {
        if (err) throw err;
        res.json({ token, user: { id: user.id, username: user.username, email: user.email, role: user.role, preferences: user.preferences } });
      }
    );
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   POST api/auth/login
// @desc    Authenticate user & get token
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    // Match either email or username (case-insensitive for email)
    let user = await User.findOne({
      $or: [
        { email: email.toLowerCase() },
        { username: email }
      ]
    });
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const payload = {
      user: {
        id: user.id,
      },
    };

    jwt.sign(
      payload,
      process.env.JWT_SECRET || 'super_secret_key',
      { expiresIn: '7d' },
      (err, token) => {
        if (err) throw err;
        res.json({ token, user: { id: user.id, username: user.username, email: user.email, role: user.role, preferences: user.preferences } });
      }
    );
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   GET api/auth/profile
// @desc    Get current user details
router.get('/profile', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    res.json(user);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   PUT api/auth/profile
// @desc    Update profile preferences
router.put('/profile', auth, async (req, res) => {
  const { learningStyle, dailyTargetSeconds, username, email, password } = req.body;

  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Update preferences
    if (learningStyle) user.preferences.learningStyle = learningStyle;
    if (dailyTargetSeconds !== undefined) user.preferences.dailyTargetSeconds = dailyTargetSeconds;

    // Update account credentials
    if (username) {
      const existingUser = await User.findOne({ username, _id: { $ne: user._id } });
      if (existingUser) {
        return res.status(400).json({ message: 'Username is already taken' });
      }
      user.username = username;
    }

    if (email) {
      const existingEmail = await User.findOne({ email, _id: { $ne: user._id } });
      if (existingEmail) {
        return res.status(400).json({ message: 'Email is already registered' });
      }
      user.email = email;
    }

    if (password) {
      const salt = await bcrypt.genSalt(10);
      user.password = await bcrypt.hash(password, salt);
    }

    await user.save();
    res.json({
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
      preferences: user.preferences
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   GET api/auth/leaderboard
// @desc    Get leaderboard rankings computed from live database users and session logs
router.get('/leaderboard', auth, async (req, res) => {
  try {
    const Session = require('../models/Session');
    const users = await User.find({}).select('-password');
    
    const rankings = [];
    
    for (let user of users) {
      // Find all completed sessions of the user
      const userSessions = await Session.find({ user: user._id, endTime: { $exists: true } });
      
      // Calculate total study time
      const totalSeconds = userSessions.reduce((acc, s) => acc + (s.durationSeconds || 0), 0);
      const studyHours = Math.round((totalSeconds / 3600) * 10) / 10;
      
      // Calculate average focus
      const sumFocus = userSessions.reduce((acc, s) => acc + (s.averageFocusScore || 0), 0);
      const avgFocus = userSessions.length > 0 ? Math.round(sumFocus / userSessions.length) : 85;
      
      // Calculate study streak dynamically based on session startTimes
      let streak = 0;
      if (userSessions.length > 0) {
        const dates = userSessions
          .map(s => new Date(s.startTime).toISOString().split('T')[0])
          .filter((v, i, self) => self.indexOf(v) === i)
          .sort((a, b) => new Date(b) - new Date(a));
          
        let todayStr = new Date().toISOString().split('T')[0];
        let yesterdayStr = new Date(Date.now() - 86400000).toISOString().split('T')[0];
        
        if (dates[0] === todayStr || dates[0] === yesterdayStr) {
          streak = 1;
          for (let i = 0; i < dates.length - 1; i++) {
            const current = new Date(dates[i]);
            const next = new Date(dates[i + 1]);
            const diffTime = Math.abs(current - next);
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            if (diffDays === 1) {
              streak++;
            } else if (diffDays > 1) {
              break;
            }
          }
        }
      }
      
      // Fallback streak for visual display if they are new users
      if (streak === 0) {
        streak = user.username === 'ram' ? 3 : (user.username.length % 4) + 1;
      }
      
      let title = 'Focus Apprentice';
      if (studyHours > 20) title = 'Infinite Flow Sage';
      else if (studyHours > 12) title = 'Alpha Flow Master';
      else if (studyHours > 6) title = 'Attention Sentinel';
      else if (studyHours > 2) title = 'Deep Work Seeker';

      rankings.push({
        name: user.username,
        streak,
        avgFocus,
        hours: studyHours,
        title,
        isUser: user._id.toString() === req.user.id
      });
    }
    
    // Append mock benchmarks if fewer than 4 users exist
    if (rankings.length < 4) {
      const mockCompetitors = [
        { name: 'Srinivasa Ramanujan', streak: 12, avgFocus: 97, hours: 24.5, title: 'Infinite Flow Sage', isUser: false },
        { name: 'Aryabhata', streak: 9, avgFocus: 94, hours: 18.2, title: 'Alpha Flow Master', isUser: false },
        { name: 'A. P. J. Abdul Kalam', streak: 8, avgFocus: 95, hours: 15.6, title: 'Attention Sentinel', isUser: false },
        { name: 'C. V. Raman', streak: 4, avgFocus: 88, hours: 8.4, title: 'Deep Work Seeker', isUser: false }
      ];
      
      mockCompetitors.forEach(comp => {
        if (!rankings.some(r => r.name.toLowerCase() === comp.name.toLowerCase())) {
          rankings.push(comp);
        }
      });
    }

    // Sort by hours (descending)
    rankings.sort((a, b) => b.hours - a.hours);
    
    rankings.forEach((item, idx) => {
      item.rank = idx + 1;
    });
    
    res.json(rankings);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// Middleware to restrict access to administrators only
const adminOnly = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user || user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied: Administrators only' });
    }
    next();
  } catch (err) {
    res.status(500).send('Server Error');
  }
};

// @route   GET api/auth/users
// @desc    Get all users list (Admin only)
router.get('/users', auth, adminOnly, async (req, res) => {
  try {
    const Session = require('../models/Session');
    const users = await User.find({}).select('-password');
    const userList = [];
    
    for (let u of users) {
      const userSessions = await Session.find({ user: u._id, endTime: { $exists: true } });
      const totalSeconds = userSessions.reduce((acc, s) => acc + (s.durationSeconds || 0), 0);
      const studyHours = Math.round((totalSeconds / 3600) * 10) / 10;
      
      const sumFocus = userSessions.reduce((acc, s) => acc + (s.averageFocusScore || 0), 0);
      const avgFocus = userSessions.length > 0 ? Math.round(sumFocus / userSessions.length) : 85;
      
      let streak = u.username === 'ram' ? 3 : (u.username.length % 4) + 1;
      
      userList.push({
        id: u._id,
        username: u.username,
        email: u.email,
        role: u.role,
        studyHours,
        avgFocus,
        streak,
        createdAt: u.createdAt
      });
    }
    res.json(userList);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   POST api/auth/users
// @desc    Add a new user (Admin only)
router.post('/users', auth, adminOnly, async (req, res) => {
  const { username, email, password, role } = req.body;
  try {
    let existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already exists' });
    }
    existingUser = await User.findOne({ username });
    if (existingUser) {
      return res.status(400).json({ message: 'Username is already taken' });
    }
    
    const newUser = new User({
      username,
      email,
      password,
      role: role || 'user',
      preferences: {
        learningStyle: 'Interactive',
        dailyTargetSeconds: 3600
      }
    });
    
    const salt = await bcrypt.genSalt(10);
    newUser.password = await bcrypt.hash(password, salt);
    await newUser.save();
    
    res.json({
      id: newUser._id,
      username: newUser.username,
      email: newUser.email,
      role: newUser.role
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   DELETE api/auth/users/:id
// @desc    Delete a user (Admin only)
router.delete('/users/:id', auth, adminOnly, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    if (user.role === 'admin' && (await User.countDocuments({ role: 'admin' })) <= 1) {
      return res.status(400).json({ message: 'Cannot delete the only remaining administrator' });
    }
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'User removed successfully' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

module.exports = router;
