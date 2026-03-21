import express from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Profile from '../models/Profile.js';

const router = express.Router();

const JWT_SECRET = process.env.JWT_SECRET || 'elevate_prep_secret';
const JWT_EXPIRES_IN = '7d';

// Sign Up
router.post('/signup', async (req, res) => {
  try {
    const { email, password, username } = req.body;

    if (!email || !password || !username) {
      return res.status(400).json({ error: 'Email, password, and username are required' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    console.log('=== SIGNUP STARTED ===', email);

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: 'An account with this email already exists' });
    }

    // Create user (password is hashed automatically via pre-save hook)
    const user = await User.create({ email, password, username });
    console.log('✅ User created in MongoDB:', user._id);

    // Create profile in MongoDB
    await Profile.findByIdAndUpdate(
      user._id.toString(),
      { _id: user._id.toString(), username, email, full_name: username },
      { upsert: true, new: true }
    );
    console.log('✅ Profile created in MongoDB');

    // Generate JWT
    const token = jwt.sign(
      { userId: user._id, email: user.email, username: user.username },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    res.status(201).json({
      message: 'Account created successfully',
      requiresEmailConfirmation: false,
      user: { id: user._id.toString(), email: user.email, username: user.username },
      token
    });
  } catch (error) {
    console.error('❌ Signup error:', error.message);
    res.status(500).json({ error: error.message || 'Failed to create account' });
  }
});

// Sign In
router.post('/signin', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    console.log('Signin attempt for:', email);

    // Find user in MongoDB
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Verify password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Get latest username from profile (may have been updated)
    const profile = await Profile.findById(user._id.toString());
    const username = profile?.username || user.username;

    // Generate JWT
    const token = jwt.sign(
      { userId: user._id, email: user.email, username },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    console.log('✅ Signin successful:', user._id);

    res.json({
      message: 'Signed in successfully',
      user: { id: user._id.toString(), email: user.email, username },
      token
    });
  } catch (error) {
    console.error('Signin error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Sign Out (client just discards the token)
router.post('/signout', async (req, res) => {
  res.json({ message: 'Signed out successfully' });
});

export default router;
