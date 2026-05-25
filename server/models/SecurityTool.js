const mongoose = require('mongoose');

const securityToolSchema = new mongoose.Schema(
  {
    toolName: {
      type: String,
      required: [true, 'Tool name is required'],
      trim: true,
      unique: true,
    },
    category: {
      type: String,
      required: true,
      enum: ['antivirus', 'vpn', 'password-manager', 'firewall', 'browser-protection', 'other'],
    },
    description: {
      type: String,
      required: true,
      maxlength: [500, 'Description too long'],
    },
    website: {
      type: String,
      trim: true,
    },
    isFree: {
      type: Boolean,
      default: true,
    },
    platforms: [
      {
        type: String,
        enum: ['Windows', 'macOS', 'Linux', 'Android', 'iOS', 'Web'],
      },
    ],
    rating: {
      type: Number,
      min: 0,
      max: 5,
      default: 4.0,
    },
    tags: [String],
    featured: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

securityToolSchema.index({ category: 1 });
securityToolSchema.index({ featured: -1, rating: -1 });

module.exports = mongoose.model('SecurityTool', securityToolSchema);
