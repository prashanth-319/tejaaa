const express = require('express');
const Guide = require('../models/Guide');
const Booking = require('../models/Booking');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

// Get all available guides
router.get('/', async (req, res) => {
  try {
    const { 
      region, 
      specialization, 
      maxDistance, 
      userLat, 
      userLng,
      minRating,
      maxPrice,
      availability,
      limit = 20,
      page = 1 
    } = req.query;

    let query = { isActive: true, 'verification.isVerified': true };
    
    // Filter by region
    if (region) {
      query['expertise.regions'] = { $in: [region] };
    }
    
    // Filter by specialization
    if (specialization) {
      query['expertise.specializations'] = { $in: [specialization] };
    }
    
    // Filter by minimum rating
    if (minRating) {
      query['ratings.average'] = { $gte: parseFloat(minRating) };
    }
    
    // Filter by availability
    if (availability === 'true') {
      query['availability.isAvailable'] = true;
    }

    let guides = await Guide.find(query)
      .populate('userId', 'profile email')
      .sort({ 'ratings.average': -1, createdAt: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    // Filter by location if coordinates provided
    if (userLat && userLng && maxDistance) {
      const distance = parseFloat(maxDistance) * 1000; // Convert km to meters
      
      guides = await Guide.find({
        ...query,
        'location.current': {
          $near: {
            $geometry: {
              type: 'Point',
              coordinates: [parseFloat(userLng), parseFloat(userLat)]
            },
            $maxDistance: distance
          }
        }
      })
      .populate('userId', 'profile email')
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));
    }

    // Filter by max price
    if (maxPrice) {
      guides = guides.filter(guide => 
        guide.services.some(service => 
          service.pricing.basePrice <= parseFloat(maxPrice)
        )
      );
    }

    const total = await Guide.countDocuments(query);

    res.json({
      guides,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / parseInt(limit))
      }
    });

  } catch (error) {
    console.error('Guides fetch error:', error);
    res.status(500).json({
      message: 'Failed to fetch guides'
    });
  }
});

// Get specific guide profile
router.get('/:guideId', async (req, res) => {
  try {
    const guide = await Guide.findById(req.params.guideId)
      .populate('userId', 'profile email lastLogin')
      .populate({
        path: 'userId',
        select: 'profile email lastLogin'
      });

    if (!guide || !guide.isActive) {
      return res.status(404).json({
        message: 'Guide not found'
      });
    }

    res.json({ guide });

  } catch (error) {
    console.error('Guide fetch error:', error);
    res.status(500).json({
      message: 'Failed to fetch guide details'
    });
  }
});

// Update guide profile (guides only)
router.put('/profile', authenticate, authorize('guide'), async (req, res) => {
  try {
    const guide = await Guide.findOne({ userId: req.user._id });
    
    if (!guide) {
      return res.status(404).json({
        message: 'Guide profile not found'
      });
    }

    const allowedUpdates = ['expertise', 'services', 'profile', 'availability'];
    allowedUpdates.forEach(field => {
      if (req.body[field]) {
        guide[field] = { ...guide[field], ...req.body[field] };
      }
    });

    await guide.save();

    res.json({
      message: 'Guide profile updated successfully',
      guide
    });

  } catch (error) {
    console.error('Guide profile update error:', error);
    res.status(500).json({
      message: 'Failed to update guide profile'
    });
  }
});

// Update guide location (guides only)
router.put('/location', authenticate, authorize('guide'), async (req, res) => {
  try {
    const { coordinates, accuracy } = req.body;

    if (!coordinates || coordinates.length !== 2) {
      return res.status(400).json({
        message: 'Valid coordinates [longitude, latitude] are required'
      });
    }

    const guide = await Guide.findOne({ userId: req.user._id });
    
    if (!guide) {
      return res.status(404).json({
        message: 'Guide profile not found'
      });
    }

    await guide.updateLocation(coordinates, accuracy);

    res.json({
      message: 'Location updated successfully',
      location: guide.location.current
    });

  } catch (error) {
    console.error('Location update error:', error);
    res.status(500).json({
      message: 'Failed to update location'
    });
  }
});

// Get guide's bookings (guides only)
router.get('/bookings/my', authenticate, authorize('guide'), async (req, res) => {
  try {
    const guide = await Guide.findOne({ userId: req.user._id });
    
    if (!guide) {
      return res.status(404).json({
        message: 'Guide profile not found'
      });
    }

    const { status, limit = 10, page = 1 } = req.query;
    
    let query = { guideId: guide._id };
    if (status) {
      query.status = status;
    }

    const bookings = await Booking.find(query)
      .populate('userId', 'profile email')
      .populate('tripId', 'tripDetails')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    const total = await Booking.countDocuments(query);

    res.json({
      bookings,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / parseInt(limit))
      }
    });

  } catch (error) {
    console.error('Guide bookings fetch error:', error);
    res.status(500).json({
      message: 'Failed to fetch bookings'
    });
  }
});

module.exports = router;