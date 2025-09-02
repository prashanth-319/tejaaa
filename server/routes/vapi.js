const express = require('express');
const Trip = require('../models/Trip');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// Webhook to receive processed vocal input from VAPI
router.post('/webhook', authenticate, async (req, res) => {
  try {
    const {
      tripId,
      audioUrl,
      processedText,
      extractedData,
      confidence
    } = req.body;

    // Validation
    if (!tripId || !extractedData) {
      return res.status(400).json({
        message: 'Trip ID and extracted data are required'
      });
    }

    // Find the trip
    const trip = await Trip.findOne({
      _id: tripId,
      userId: req.user._id
    });

    if (!trip) {
      return res.status(404).json({
        message: 'Trip not found'
      });
    }

    // Update trip with VAPI data
    trip.vapiData = {
      originalAudio: audioUrl,
      processedText,
      extractedData,
      confidence: confidence || 0,
      processedAt: new Date()
    };

    // Update trip details from extracted data
    if (extractedData.budget) {
      trip.tripDetails.budget.amount = extractedData.budget;
    }
    
    if (extractedData.people) {
      trip.tripDetails.groupSize.adults = extractedData.people;
    }
    
    if (extractedData.days) {
      trip.tripDetails.duration.days = extractedData.days;
    }
    
    if (extractedData.destination) {
      trip.tripDetails.destination = extractedData.destination;
    }

    if (extractedData.preferences) {
      trip.tripDetails.preferences.interests = extractedData.preferences;
    }

    // Update booking status
    trip.bookingDetails.status = 'vocal-processed';

    await trip.save();

    res.json({
      message: 'VAPI data processed successfully',
      trip: {
        id: trip._id,
        status: trip.bookingDetails.status,
        extractedData: trip.vapiData.extractedData
      }
    });

  } catch (error) {
    console.error('VAPI webhook error:', error);
    res.status(500).json({
      message: 'Failed to process VAPI data'
    });
  }
});

// Send trip data to external booking agent
router.post('/send-to-booking-agent', authenticate, async (req, res) => {
  try {
    const { tripId } = req.body;

    if (!tripId) {
      return res.status(400).json({
        message: 'Trip ID is required'
      });
    }

    const trip = await Trip.findOne({
      _id: tripId,
      userId: req.user._id,
      'bookingDetails.status': 'vocal-processed'
    }).populate('userId', 'profile email');

    if (!trip) {
      return res.status(404).json({
        message: 'Trip not found or not ready for booking agent'
      });
    }

    // Format data for external booking agent
    const bookingAgentData = {
      clientInfo: {
        name: `${trip.userId.profile.firstName} ${trip.userId.profile.lastName}`,
        email: trip.userId.email,
        phone: trip.userId.profile.phone
      },
      tripRequirements: {
        destination: trip.tripDetails.destination,
        budget: trip.tripDetails.budget.amount,
        currency: trip.tripDetails.budget.currency,
        duration: trip.tripDetails.duration.days,
        startDate: trip.tripDetails.duration.startDate,
        groupSize: {
          adults: trip.tripDetails.groupSize.adults,
          children: trip.tripDetails.groupSize.children
        },
        preferences: trip.tripDetails.preferences
      },
      vocalInput: {
        originalRequest: trip.vapiData.processedText,
        confidence: trip.vapiData.confidence
      },
      platformBookingId: trip._id
    };

    // Send to external booking agent (mock API call)
    const externalBookingResponse = await sendToExternalBookingAgent(bookingAgentData);

    // Update trip with booking agent response
    trip.bookingDetails.status = 'agent-sent';
    trip.bookingDetails.externalBookingId = externalBookingResponse.bookingId;
    trip.bookingDetails.bookingAgent = externalBookingResponse.agent;

    await trip.save();

    res.json({
      message: 'Trip data sent to booking agent successfully',
      externalBookingId: externalBookingResponse.bookingId,
      estimatedResponse: externalBookingResponse.estimatedResponseTime
    });

  } catch (error) {
    console.error('Booking agent error:', error);
    res.status(500).json({
      message: 'Failed to send data to booking agent'
    });
  }
});

// Mock function to simulate external booking agent API
async function sendToExternalBookingAgent(data) {
  // In production, this would be a real API call to external booking service
  console.log('Sending to external booking agent:', data);
  
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  return {
    bookingId: `EXT_${Date.now()}`,
    agent: {
      name: 'TravelBooking Pro',
      contactInfo: 'bookings@travelpro.com'
    },
    estimatedResponseTime: '24-48 hours',
    status: 'processing'
  };
}

// Process VAPI input and create trip
router.post('/process-input', authenticate, async (req, res) => {
  try {
    const { audioUrl, processedText, extractedData } = req.body;

    // Create new trip from VAPI input
    const tripData = {
      userId: req.user._id,
      tripDetails: {
        destination: extractedData.destination || '',
        budget: {
          amount: extractedData.budget || 0,
          currency: 'INR'
        },
        duration: {
          days: extractedData.days || 1,
          startDate: extractedData.startDate || new Date(),
          endDate: extractedData.endDate || new Date(Date.now() + (extractedData.days || 1) * 24 * 60 * 60 * 1000)
        },
        groupSize: {
          adults: extractedData.people || 1,
          children: 0
        },
        preferences: {
          interests: extractedData.preferences || []
        }
      },
      vapiData: {
        originalAudio: audioUrl,
        processedText,
        extractedData,
        confidence: extractedData.confidence || 0,
        processedAt: new Date()
      },
      bookingDetails: {
        status: 'vocal-processed'
      }
    };

    const trip = new Trip(tripData);
    await trip.save();

    res.status(201).json({
      message: 'VAPI input processed and trip created',
      trip: {
        id: trip._id,
        destination: trip.tripDetails.destination,
        budget: trip.tripDetails.budget.amount,
        duration: trip.tripDetails.duration.days,
        groupSize: trip.tripDetails.groupSize.adults
      }
    });

  } catch (error) {
    console.error('VAPI input processing error:', error);
    res.status(500).json({
      message: 'Failed to process VAPI input'
    });
  }
});

module.exports = router;