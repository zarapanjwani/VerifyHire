const mongoose = require('mongoose');

const analysisSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    enum: ['job', 'recruiter', 'offer_letter'],
    required: true
  },
  inputContent: {
    type: String,
    required: true
  },
  trustScore: {
    type: Number,
    min: 0,
    max: 100,
    required: true
  },
  riskLevel: {
    type: String,
    enum: ['Low', 'Medium', 'High', 'Critical'],
    required: true
  },
  redFlags: [{
    type: String
  }],
  positiveSignals: [{
    type: String
  }],
  recommendations: [{
    type: String
  }],
  summary: {
    type: String
  },
  metadata: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

analysisSchema.index({ userId: 1, createdAt: -1 });
analysisSchema.index({ type: 1 });

module.exports = mongoose.model('Analysis', analysisSchema);
