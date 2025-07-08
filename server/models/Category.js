const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    unique: true,
    maxlength: 50
  },
  description: {
    type: String,
    required: true,
    maxlength: 200
  },
  icon: {
    type: String,
    required: true
  },
  color: {
    type: String,
    required: true,
    default: '#3B82F6'
  },
  subCategories: [{
    name: {
      type: String,
      required: true,
      trim: true
    },
    description: String,
    icon: String,
    isActive: {
      type: Boolean,
      default: true
    }
  }],
  isActive: {
    type: Boolean,
    default: true
  },
  sortOrder: {
    type: Number,
    default: 0
  },
  metadata: {
    complaintsCount: {
      type: Number,
      default: 0
    },
    resolvedCount: {
      type: Number,
      default: 0
    },
    averageResolutionTime: {
      type: Number,
      default: 0
    },
    popularTags: [String]
  },
  permissions: {
    requireVerification: {
      type: Boolean,
      default: false
    },
    allowAnonymous: {
      type: Boolean,
      default: true
    },
    maxUploads: {
      type: Number,
      default: 5
    },
    allowedFileTypes: [{
      type: String,
      enum: ['image', 'video', 'audio', 'document']
    }]
  }
}, {
  timestamps: true
});

// Indexes
categorySchema.index({ name: 1 });
categorySchema.index({ isActive: 1 });
categorySchema.index({ sortOrder: 1 });

// Virtual for resolution rate
categorySchema.virtual('resolutionRate').get(function() {
  if (this.metadata.complaintsCount === 0) return 0;
  return (this.metadata.resolvedCount / this.metadata.complaintsCount) * 100;
});

// Method to increment complaint count
categorySchema.methods.incrementComplaintCount = function() {
  this.metadata.complaintsCount += 1;
  return this.save();
};

// Method to increment resolved count
categorySchema.methods.incrementResolvedCount = function() {
  this.metadata.resolvedCount += 1;
  return this.save();
};

// Method to add subcategory
categorySchema.methods.addSubCategory = function(name, description, icon) {
  this.subCategories.push({
    name,
    description,
    icon,
    isActive: true
  });
  return this.save();
};

// Method to get active subcategories
categorySchema.methods.getActiveSubCategories = function() {
  return this.subCategories.filter(sub => sub.isActive);
};

module.exports = mongoose.model('Category', categorySchema);
