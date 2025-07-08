const mongoose = require('mongoose');

const complaintSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  description: {
    type: String,
    required: true,
    maxlength: 2000
  },
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: true
  },
  subCategory: {
    type: String,
    required: true
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  status: {
    type: String,
    enum: ['pending', 'in_progress', 'resolved', 'closed', 'rejected'],
    default: 'pending'
  },
  poster: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  solver: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number],
      required: true,
      index: '2dsphere'
    },
    address: {
      type: String,
      required: true
    },
    landmark: String,
    city: {
      type: String,
      required: true
    },
    state: {
      type: String,
      required: true
    },
    country: {
      type: String,
      required: true
    },
    zipCode: String
  },
  media: [{
    type: {
      type: String,
      enum: ['image', 'video', 'audio', 'document'],
      required: true
    },
    url: {
      type: String,
      required: true
    },
    thumbnail: String, // For videos
    size: Number,
    duration: Number, // For audio/video
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  }],
  tags: [String],
  isAnonymous: {
    type: Boolean,
    default: false
  },
  visibility: {
    type: String,
    enum: ['public', 'private', 'restricted'],
    default: 'public'
  },
  urgencyLevel: {
    type: Number,
    min: 1,
    max: 10,
    default: 5
  },
  expectedResolutionTime: {
    type: Number, // in hours
    default: 72
  },
  timeline: [{
    action: {
      type: String,
      enum: ['created', 'adopted', 'in_progress', 'update_posted', 'resolved', 'verified', 'closed', 'rejected'],
      required: true
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    description: String,
    timestamp: {
      type: Date,
      default: Date.now
    },
    media: [{
      type: String,
      url: String
    }]
  }],
  updates: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    message: {
      type: String,
      required: true,
      maxlength: 1000
    },
    media: [{
      type: String,
      url: String
    }],
    timestamp: {
      type: Date,
      default: Date.now
    },
    isPublic: {
      type: Boolean,
      default: true
    }
  }],
  interactions: {
    views: {
      type: Number,
      default: 0
    },
    likes: [{
      user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      timestamp: {
        type: Date,
        default: Date.now
      }
    }],
    shares: [{
      user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      platform: String, // social media platform
      timestamp: {
        type: Date,
        default: Date.now
      }
    }],
    comments: [{
      user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
      },
      message: {
        type: String,
        required: true,
        maxlength: 500
      },
      timestamp: {
        type: Date,
        default: Date.now
      },
      likes: [{
        user: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User'
        },
        timestamp: {
          type: Date,
          default: Date.now
        }
      }],
      replies: [{
        user: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
          required: true
        },
        message: {
          type: String,
          required: true,
          maxlength: 300
        },
        timestamp: {
          type: Date,
          default: Date.now
        }
      }]
    }]
  },
  resolution: {
    resolvedAt: Date,
    resolutionProof: [{
      type: String,
      url: String,
      description: String
    }],
    verificationStatus: {
      type: String,
      enum: ['pending', 'verified', 'disputed', 'rejected'],
      default: 'pending'
    },
    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    verifiedAt: Date,
    rating: {
      score: {
        type: Number,
        min: 1,
        max: 5
      },
      feedback: String,
      ratedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      ratedAt: Date
    }
  },
  escalation: {
    isEscalated: {
      type: Boolean,
      default: false
    },
    escalatedAt: Date,
    escalatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    escalationReason: String,
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  },
  metadata: {
    source: {
      type: String,
      enum: ['web', 'mobile', 'api'],
      default: 'web'
    },
    deviceInfo: String,
    ipAddress: String,
    userAgent: String,
    reportedBy: [{
      user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      reason: String,
      timestamp: {
        type: Date,
        default: Date.now
      }
    }],
    adminNotes: [{
      admin: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      note: String,
      timestamp: {
        type: Date,
        default: Date.now
      }
    }]
  },
  expiresAt: Date,
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Indexes
complaintSchema.index({ 'location.coordinates': '2dsphere' });
complaintSchema.index({ category: 1 });
complaintSchema.index({ status: 1 });
complaintSchema.index({ poster: 1 });
complaintSchema.index({ solver: 1 });
complaintSchema.index({ priority: 1 });
complaintSchema.index({ createdAt: -1 });
complaintSchema.index({ isActive: 1 });
complaintSchema.index({ tags: 1 });

// Virtual for like count
complaintSchema.virtual('likeCount').get(function() {
  return this.interactions.likes.length;
});

// Virtual for comment count
complaintSchema.virtual('commentCount').get(function() {
  return this.interactions.comments.length;
});

// Virtual for share count
complaintSchema.virtual('shareCount').get(function() {
  return this.interactions.shares.length;
});

// Virtual for time since creation
complaintSchema.virtual('timeAgo').get(function() {
  const now = new Date();
  const diff = now - this.createdAt;
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  
  if (days > 0) return `${days}d ago`;
  if (hours > 0) return `${hours}h ago`;
  return `${minutes}m ago`;
});

// Method to add a timeline entry
complaintSchema.methods.addTimelineEntry = function(action, user, description, media) {
  this.timeline.push({
    action,
    user,
    description,
    media,
    timestamp: new Date()
  });
  return this.save();
};

// Method to add an update
complaintSchema.methods.addUpdate = function(user, message, media, isPublic = true) {
  this.updates.push({
    user,
    message,
    media,
    isPublic,
    timestamp: new Date()
  });
  return this.save();
};

// Method to increment view count
complaintSchema.methods.incrementViews = function() {
  this.interactions.views += 1;
  return this.save();
};

// Method to toggle like
complaintSchema.methods.toggleLike = function(userId) {
  const likeIndex = this.interactions.likes.findIndex(
    like => like.user.toString() === userId.toString()
  );
  
  if (likeIndex > -1) {
    this.interactions.likes.splice(likeIndex, 1);
  } else {
    this.interactions.likes.push({ user: userId });
  }
  
  return this.save();
};

// Method to add comment
complaintSchema.methods.addComment = function(userId, message) {
  this.interactions.comments.push({
    user: userId,
    message,
    timestamp: new Date()
  });
  return this.save();
};

// Method to change status
complaintSchema.methods.changeStatus = function(newStatus, userId, description) {
  this.status = newStatus;
  this.addTimelineEntry(newStatus, userId, description);
  return this.save();
};

// Method to assign solver
complaintSchema.methods.assignSolver = function(solverId, userId) {
  this.solver = solverId;
  this.status = 'in_progress';
  this.addTimelineEntry('adopted', userId, 'Complaint adopted by solver');
  return this.save();
};

// Method to mark as resolved
complaintSchema.methods.markResolved = function(userId, proofMedia, description) {
  this.status = 'resolved';
  this.resolution.resolvedAt = new Date();
  this.resolution.resolutionProof = proofMedia;
  this.addTimelineEntry('resolved', userId, description, proofMedia);
  return this.save();
};

// Static method to find nearby complaints
complaintSchema.statics.findNearby = function(longitude, latitude, maxDistance = 5000) {
  return this.find({
    'location.coordinates': {
      $near: {
        $geometry: {
          type: 'Point',
          coordinates: [longitude, latitude]
        },
        $maxDistance: maxDistance
      }
    },
    isActive: true
  });
};

// Static method to get trending complaints
complaintSchema.statics.getTrending = function(limit = 10) {
  return this.aggregate([
    { $match: { isActive: true } },
    {
      $addFields: {
        engagementScore: {
          $add: [
            { $size: '$interactions.likes' },
            { $multiply: [{ $size: '$interactions.comments' }, 2] },
            { $multiply: [{ $size: '$interactions.shares' }, 3] },
            { $divide: ['$interactions.views', 10] }
          ]
        }
      }
    },
    { $sort: { engagementScore: -1, createdAt: -1 } },
    { $limit: limit }
  ]);
};

module.exports = mongoose.model('Complaint', complaintSchema);
