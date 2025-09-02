const express = require('express');
const Trip = require('../models/Trip');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// Create new trip
router.post('/', authenticate, async (req, res) => {
  try {
    const tripData = {
      userId: req.user._id,
      ...req.body
    };

    const trip = new Trip(tripData);
    await trip.save();

    res.status(201).json({
      message: 'Trip created successfully',
      trip
    });

  } catch (error) {
    console.error('Trip creation error:', error);
    
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        message: 'Validation failed',
        errors: Object.values(error.errors).map(err => err.message)
      });
    }

    res.status(500).json({
      message: 'Failed to create trip'
    });
  }
});

// Get user's trips
router.get('/', authenticate, async (req, res) => {
  try {
    const { status, limit = 10, page = 1 } = req.query;
    
    const query = { userId: req.user._id };
    if (status) {
      query['bookingDetails.status'] = status;
    }

    const trips = await Trip.find(query)
      .populate('assignedGuide.guideId', 'profile expertise ratings')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    const total = await Trip.countDocuments(query);

    res.json({
      trips,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / parseInt(limit))
      }
    });

  } catch (error) {
    console.error('Trips fetch error:', error);
    res.status(500).json({
      message: 'Failed to fetch trips'
    });
  }
});

// Get specific trip
router.get('/:tripId', authenticate, async (req, res) => {
  try {
    const trip = await Trip.findOne({
      _id: req.params.tripId,
      userId: req.user._id
    })
    .populate('assignedGuide.guideId')
    .populate('userId', 'profile email');

    if (!trip) {
      return res.status(404).json({
        message: 'Trip not found'
      });
    }

    res.json({ trip });

  } catch (error) {
    console.error('Trip fetch error:', error);
    res.status(500).json({
      message: 'Failed to fetch trip details'
    });
  }
});

// Update trip
router.put('/:tripId', authenticate, async (req, res) => {
  try {
    const trip = await Trip.findOne({
      _id: req.params.tripId,
      userId: req.user._id
    });

    if (!trip) {
      return res.status(404).json({
        message: 'Trip not found'
      });
    }

    // Update allowed fields
    const allowedUpdates = ['tripDetails', 'itinerary', 'preferences'];
    allowedUpdates.forEach(field => {
      if (req.body[field]) {
        trip[field] = { ...trip[field], ...req.body[field] };
      }
    });

    await trip.save();

    res.json({
      message: 'Trip updated successfully',
      trip
    });

  } catch (error) {
    console.error('Trip update error:', error);
    res.status(500).json({
      message: 'Failed to update trip'
    });
  }
});

// Delete trip
router.delete('/:tripId', authenticate, async (req, res) => {
  try {
    const trip = await Trip.findOneAndDelete({
      _id: req.params.tripId,
      userId: req.user._id
    });

    if (!trip) {
      return res.status(404).json({
        message: 'Trip not found'
      });
    }

    res.json({
      message: 'Trip deleted successfully'
    });

  } catch (error) {
    console.error('Trip deletion error:', error);
    res.status(500).json({
      message: 'Failed to delete trip'
    });
  }
});

// Add review to trip
router.post('/:tripId/review', authenticate, async (req, res) => {
  try {
    const { rating, comment, photos } = req.body;

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({
        message: 'Valid rating (1-5) is required'
      });
    }

    const trip = await Trip.findOne({
      _id: req.params.tripId,
      userId: req.user._id,
      'bookingDetails.status': 'confirmed'
    });

    if (!trip) {
      return res.status(404).json({
        message: 'Trip not found or not eligible for review'
      });
    }

    const review = {
      rating,
      comment: comment || '',
      photos: photos || [],
      createdAt: new Date()
    };

    trip.reviews.push(review);
    await trip.save();

    res.status(201).json({
      message: 'Review added successfully',
      review
    });

  } catch (error) {
    console.error('Review creation error:', error);
    res.status(500).json({
      message: 'Failed to add review'
    });
  }
});

module.exports = router;