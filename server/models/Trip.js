const mongoose = require('mongoose');

const tripSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  tripDetails: {
    destination: {
      type: String,
      required: [true, 'Destination is required']
    },
    budget: {
      amount: {
        type: Number,
        required: [true, 'Budget amount is required'],
        min: [0, 'Budget cannot be negative']
      },
      currency: {
        type: String,
        default: 'INR'
      }
    },
    duration: {
      days: {
        type: Number,
        required: [true, 'Trip duration is required'],
        min: [1, 'Trip must be at least 1 day']
      },
      startDate: {
        type: Date,
        required: [true, 'Start date is required']
      },
      endDate: {
        type: Date,
        required: [true, 'End date is required']
      }
    },
    groupSize: {
      adults: {
        type: Number,
        required: [true, 'Number of adults is required'],
        min: [1, 'At least one adult is required']
      },
      children: {
        type: Number,
        default: 0,
        min: [0, 'Children count cannot be negative']
      }
    },
    preferences: {
      accommodationType: {
        type: String,
        enum: ['budget', 'mid-range', 'luxury', 'eco-friendly', 'homestay']
      },
      interests: [{
        type: String,
        enum: ['culture', 'adventure', 'nature', 'food', 'history', 'spiritual', 'wildlife']
      }],
      mobility: {
        type: String,
        enum: ['high', 'moderate', 'limited'],
        default: 'moderate'
      }
    }
  },
  itinerary: [{
    day: {
      type: Number,
      required: true
    },
    date: {
      type: Date,
      required: true
    },
    activities: [{
      name: {
        type: String,
        required: true
      },
      description: String,
      timeSlot: {
        start: String,
        end: String
      },
      location: {
        name: String,
        coordinates: {
          type: [Number], // [longitude, latitude]
          required: false
        },
        address: String
      },
      cost: {
        amount: Number,
        currency: {
          type: String,
          default: 'INR'
        }
      },
      category: {
        type: String,
        enum: ['transport', 'accommodation', 'activity', 'meal', 'shopping']
      }
    }],
    accommodation: {
      name: String,
      address: String,
      checkIn: String,
      checkOut: String,
      cost: Number
    },
    totalDayCost: {
      type: Number,
      default: 0
    }
  }],
  assignedGuide: {
    guideId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Guide'
    },
    assignedDate: Date,
    totalCost: Number,
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'in-progress', 'completed', 'cancelled'],
      default: 'pending'
    }
  },
  bookingDetails: {
    status: {
      type: String,
      enum: ['draft', 'vocal-processed', 'agent-sent', 'confirmed', 'cancelled'],
      default: 'draft'
    },
    externalBookingId: String,
    confirmationNumber: String,
    bookingAgent: {
      name: String,
      contactInfo: String
    },
    totalCost: {
      type: Number,
      default: 0
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'partial', 'completed', 'refunded'],
      default: 'pending'
    }
  },
  vapiData: {
    originalAudio: String, // URL to audio file
    processedText: String,
    extractedData: {
      budget: Number,
      people: Number,
      days: Number,
      destination: String,
      preferences: [String]
    },
    confidence: {
      type: Number,
      min: 0,
      max: 1
    },
    processedAt: Date
  },
  reviews: [{
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5
    },
    comment: String,
    photos: [String],
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Indexes for efficient queries
tripSchema.index({ userId: 1 });
tripSchema.index({ 'tripDetails.destination': 1 });
tripSchema.index({ 'tripDetails.duration.startDate': 1 });
tripSchema.index({ 'bookingDetails.status': 1 });
tripSchema.index({ 'assignedGuide.guideId': 1 });

// Virtual populate for user and guide details
tripSchema.virtual('user', {
  ref: 'User',
  localField: 'userId',
  foreignField: '_id',
  justOne: true
});

tripSchema.virtual('guide', {
  ref: 'Guide',
  localField: 'assignedGuide.guideId',
  foreignField: '_id',
  justOne: true
});

// Calculate total trip cost
tripSchema.methods.calculateTotalCost = function() {
  let total = 0;
  
  // Add itinerary costs
  this.itinerary.forEach(day => {
    total += day.totalDayCost || 0;
  });
  
  // Add guide cost
  if (this.assignedGuide && this.assignedGuide.totalCost) {
    total += this.assignedGuide.totalCost;
  }
  
  this.bookingDetails.totalCost = total;
  return total;
};

module.exports = mongoose.model('Trip', tripSchema);