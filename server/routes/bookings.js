const express = require('express');
const Booking = require('../models/Booking');
const Guide = require('../models/Guide');
const Trip = require('../models/Trip');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// Create new booking
router.post('/', authenticate, async (req, res) => {
  try {
    const {
      tripId,
      guideId,
      bookingType,
      serviceDetails,
      startDateTime,
      endDateTime
    } = req.body;

    // Validation
    if (!tripId || !guideId || !bookingType) {
      return res.status(400).json({
        message: 'Trip ID, Guide ID, and booking type are required'
      });
    }

    // Verify trip belongs to user
    const trip = await Trip.findOne({
      _id: tripId,
      userId: req.user._id
    });

    if (!trip) {
      return res.status(404).json({
        message: 'Trip not found'
      });
    }

    // Verify guide exists and is available
    const guide = await Guide.findOne({
      _id: guideId,
      isActive: true,
      'verification.isVerified': true,
      'availability.isAvailable': true
    });

    if (!guide) {
      return res.status(404).json({
        message: 'Guide not found or not available'
      });
    }

    // Calculate pricing
    const selectedService = guide.services.find(service => 
      service.name === serviceDetails?.serviceName
    ) || guide.services[0];

    if (!selectedService) {
      return res.status(400).json({
        message: 'Service not found'
      });
    }

    const bookingData = {
      tripId,
      userId: req.user._id,
      guideId,
      bookingType,
      serviceDetails: {
        serviceName: selectedService.name,
        duration: selectedService.duration,
        startDateTime: new Date(startDateTime),
        endDateTime: new Date(endDateTime),
        meetingPoint: serviceDetails.meetingPoint
      },
      pricing: {
        basePrice: selectedService.pricing.basePrice,
        additionalCharges: [],
        totalAmount: selectedService.pricing.basePrice,
        currency: selectedService.pricing.currency
      }
    };

    const booking = new Booking(bookingData);
    await booking.save();

    // Update trip with assigned guide
    trip.assignedGuide = {
      guideId: guide._id,
      assignedDate: new Date(),
      totalCost: selectedService.pricing.basePrice,
      status: 'pending'
    };
    await trip.save();

    // Populate booking data for response
    await booking.populate('guideId userId tripId');

    res.status(201).json({
      message: 'Booking created successfully',
      booking
    });

  } catch (error) {
    console.error('Booking creation error:', error);
    res.status(500).json({
      message: 'Failed to create booking'
    });
  }
});

// Get user's bookings
router.get('/', authenticate, async (req, res) => {
  try {
    const { status, limit = 10, page = 1 } = req.query;
    
    let query = { userId: req.user._id };
    if (status) {
      query.status = status;
    }

    const bookings = await Booking.find(query)
      .populate('guideId', 'profile expertise ratings location')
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
    console.error('Bookings fetch error:', error);
    res.status(500).json({
      message: 'Failed to fetch bookings'
    });
  }
});

// Confirm booking (guides only)
router.put('/:bookingId/confirm', authenticate, authorize('guide'), async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.bookingId)
      .populate('guideId');

    if (!booking) {
      return res.status(404).json({
        message: 'Booking not found'
      });
    }

    // Verify guide owns this booking
    if (booking.guideId.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: 'Access denied. Not your booking.'
      });
    }

    booking.status = 'confirmed';
    await booking.save();

    // Update trip status
    await Trip.findByIdAndUpdate(booking.tripId, {
      'assignedGuide.status': 'confirmed'
    });

    res.json({
      message: 'Booking confirmed successfully',
      booking
    });

  } catch (error) {
    console.error('Booking confirmation error:', error);
    res.status(500).json({
      message: 'Failed to confirm booking'
    });
  }
});

module.exports = router;