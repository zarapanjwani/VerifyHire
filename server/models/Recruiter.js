const mongoose = require('mongoose');

const recruiterSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    lowercase: true,
    trim: true
  },
  company: {
    type: String,
    required: true,
    trim: true
  },
  linkedinUrl: {
    type: String,
    default: null
  },
  trustScore: {
    type: Number,
    min: 0,
    max: 100,
    default: 50
  },
  verificationStatus: {
    type: String,
    enum: ['verified', 'suspicious', 'unverified', 'flagged'],
    default: 'unverified'
  },
  reportCount: {
    type: Number,
    default: 0
  },
  aiAnalysis: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  reportedBy: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  checkedBy: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

recruiterSchema.index({ email: 1 });
recruiterSchema.index({ company: 1 });

module.exports = mongoose.model('Recruiter', recruiterSchema);
