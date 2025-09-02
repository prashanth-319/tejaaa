const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  tripId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Trip',
    required: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  guideId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Guide',
    required: true
  },
  bookingType: {
    type: String,
    enum: ['guide-service', 'full-trip', 'partial-trip'],
    required: true
  },
  serviceDetails: {
    serviceName: String,
    duration: {
      value: Number,
      unit: String
    },
    startDateTime: {
      type: Date,
      required: true
    },
    endDateTime: {
      type: Date,
      required: true
    },
    meetingPoint: {
      name: String,
      address: String,
      coordinates: [Number] // [longitude, latitude]
    }
  },
  pricing: {
    basePrice: {
      type: Number,
      required: true
    },
    additionalCharges: [{
      description: String,
      amount: Number
    }],
    totalAmount: {
      type: Number,
      required: true
    },
    currency: {
      type: String,
      default: 'INR'
    }
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'in-progress', 'completed', 'cancelled', 'refunded'],
    default: 'pending'
  },
  payment: {
    status: {
      type: String,
      enum: ['pending', 'partial', 'completed', 'failed', 'refunded'],
      default: 'pending'
    },
    method: String,
    transactionId: String,
    paidAmount: {
      type: Number,
      default: 0
    }
  },
  communication: [{
    from: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    message: {
      type: String,
      required: true
    },
    timestamp: {
      type: Date,
      default: Date.now
    },
    isRead: {
      type: Boolean,
      default: false
    }
  }],
  cancellation: {
    cancelledBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    reason: String,
    cancelledAt: Date,
    refundAmount: Number
  }
}, {
  timestamps: true
});

// Indexes
bookingSchema.index({ userId: 1 });
bookingSchema.index({ guideId: 1 });
bookingSchema.index({ tripId: 1 });
bookingSchema.index({ status: 1 });
bookingSchema.index({ 'serviceDetails.startDateTime': 1 });

// Virtual populate
bookingSchema.virtual('user', {
  ref: 'User',
  localField: 'userId',
  foreignField: '_id',
  justOne: true
});

bookingSchema.virtual('guide', {
  ref: 'Guide',
  localField: 'guideId',
  foreignField: '_id',
  justOne: true
});

bookingSchema.virtual('trip', {
  ref: 'Trip',
  localField: 'tripId',
  foreignField: '_id',
  justOne: true
});

module.exports = mongoose.model('Booking', bookingSchema);