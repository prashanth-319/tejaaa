const mongoose = require('mongoose');

const guideSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  expertise: {
    regions: [{
      type: String,
      required: true
    }],
    specializations: [{
      type: String,
      enum: ['cultural-tours', 'adventure', 'wildlife', 'spiritual', 'eco-tourism', 'tribal-heritage', 'handicrafts']
    }],
    languages: [{
      type: String,
      required: true
    }]
  },
  services: [{
    name: {
      type: String,
      required: true
    },
    description: {
      type: String,
      required: true
    },
    pricing: {
      basePrice: {
        type: Number,
        required: true
      },
      currency: {
        type: String,
        default: 'INR'
      },
      pricingType: {
        type: String,
        enum: ['per-day', 'per-hour', 'per-trip', 'per-person'],
        default: 'per-day'
      }
    },
    duration: {
      min: Number,
      max: Number,
      unit: {
        type: String,
        enum: ['hours', 'days'],
        default: 'days'
      }
    }
  }],
  profile: {
    bio: {
      type: String,
      required: [true, 'Guide bio is required'],
      maxlength: [1000, 'Bio cannot exceed 1000 characters']
    },
    experience: {
      type: Number,
      required: [true, 'Years of experience is required'],
      min: [0, 'Experience cannot be negative']
    },
    certifications: [{
      name: String,
      issuedBy: String,
      issuedDate: Date,
      expiryDate: Date
    }],
    photos: [{
      url: String,
      caption: String
    }],
    communityAffiliation: {
      type: String,
      trim: true
    }
  },
  location: {
    current: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point'
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        required: true
      },
      accuracy: Number,
      timestamp: {
        type: Date,
        default: Date.now
      }
    },
    baseLocation: {
      address: String,
      city: String,
      state: String,
      country: String,
      zipCode: String
    }
  },
  availability: {
    isAvailable: {
      type: Boolean,
      default: true
    },
    schedule: [{
      date: Date,
      timeSlots: [{
        startTime: String,
        endTime: String,
        isBooked: {
          type: Boolean,
          default: false
        }
      }]
    }]
  },
  ratings: {
    average: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },
    totalReviews: {
      type: Number,
      default: 0
    }
  },
  verification: {
    isVerified: {
      type: Boolean,
      default: false
    },
    documents: [{
      type: String,
      url: String,
      uploadDate: Date
    }],
    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    verifiedDate: Date
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Index for geospatial queries
guideSchema.index({ 'location.current': '2dsphere' });
guideSchema.index({ userId: 1 });
guideSchema.index({ 'expertise.regions': 1 });
guideSchema.index({ 'verification.isVerified': 1 });
guideSchema.index({ 'availability.isAvailable': 1 });

// Virtual populate for user details
guideSchema.virtual('user', {
  ref: 'User',
  localField: 'userId',
  foreignField: '_id',
  justOne: true
});

// Update location method
guideSchema.methods.updateLocation = function(coordinates, accuracy) {
  this.location.current = {
    type: 'Point',
    coordinates,
    accuracy,
    timestamp: new Date()
  };
  return this.save();
};

module.exports = mongoose.model('Guide', guideSchema);