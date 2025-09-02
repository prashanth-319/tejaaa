const express = require('express');
const User = require('../models/User');
const Guide = require('../models/Guide');
const { generateToken, authenticate } = require('../middleware/auth');

const router = express.Router();

// Register new user
router.post('/register', async (req, res) => {
  try {
    const { email, password, role, profile } = req.body;

    // Validation
    if (!email || !password || !profile?.firstName || !profile?.lastName) {
      return res.status(400).json({
        message: 'Email, password, first name, and last name are required'
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(409).json({
        message: 'User with this email already exists'
      });
    }

    // Create new user
    const userData = {
      email: email.toLowerCase(),
      password,
      role: role || 'tourist',
      profile
    };

    const user = new User(userData);
    await user.save();

    // If user is a guide, create guide profile
    if (role === 'guide') {
      const guideData = {
        userId: user._id,
        expertise: {
          regions: req.body.expertise?.regions || [],
          specializations: req.body.expertise?.specializations || [],
          languages: req.body.expertise?.languages || ['English']
        },
        services: req.body.services || [],
        profile: {
          bio: req.body.guideBio || '',
          experience: req.body.experience || 0
        },
        location: {
          current: {
            type: 'Point',
            coordinates: req.body.location?.coordinates || [0, 0]
          }
        }
      };

      const guide = new Guide(guideData);
      await guide.save();
    }

    // Generate token
    const token = generateToken(user._id);

    res.status(201).json({
      message: 'User registered successfully',
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
        profile: user.profile
      },
      token
    });

  } catch (error) {
    console.error('Registration error:', error);
    
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        message: 'Validation failed',
        errors: Object.values(error.errors).map(err => err.message)
      });
    }

    res.status(500).json({
      message: 'Registration failed due to server error'
    });
  }
});

// Login user
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: 'Email and password are required'
      });
    }

    // Find user and include password for comparison
    const user = await User.findOne({ email: email.toLowerCase() });
    
    if (!user) {
      return res.status(401).json({
        message: 'Invalid email or password'
      });
    }

    if (!user.isActive) {
      return res.status(401).json({
        message: 'Account is deactivated. Please contact support.'
      });
    }

    // Compare password
    const isPasswordValid = await user.comparePassword(password);
    
    if (!isPasswordValid) {
      return res.status(401).json({
        message: 'Invalid email or password'
      });
    }

    // Update last login
    await user.updateLastLogin();

    // Generate token
    const token = generateToken(user._id);

    res.json({
      message: 'Login successful',
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
        profile: user.profile
      },
      token
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      message: 'Login failed due to server error'
    });
  }
});

// Get current user profile
router.get('/profile', authenticate, async (req, res) => {
  try {
    let userProfile = {
      user: req.user
    };

    // If user is a guide, include guide profile
    if (req.user.role === 'guide') {
      const guide = await Guide.findOne({ userId: req.user._id });
      userProfile.guide = guide;
    }

    res.json(userProfile);
  } catch (error) {
    console.error('Profile fetch error:', error);
    res.status(500).json({
      message: 'Failed to fetch profile'
    });
  }
});

// Update user profile
router.put('/profile', authenticate, async (req, res) => {
  try {
    const { profile, preferences } = req.body;
    
    const user = await User.findById(req.user._id);
    
    if (profile) {
      user.profile = { ...user.profile, ...profile };
    }
    
    if (preferences) {
      user.preferences = { ...user.preferences, ...preferences };
    }

    await user.save();

    res.json({
      message: 'Profile updated successfully',
      user
    });

  } catch (error) {
    console.error('Profile update error:', error);
    res.status(500).json({
      message: 'Failed to update profile'
    });
  }
});

// Logout (client-side token removal)
router.post('/logout', authenticate, (req, res) => {
  res.json({
    message: 'Logout successful. Please remove the token from client storage.'
  });
});

module.exports = router;