const mongoose = require('mongoose');

const offerLetterSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  fileName: {
    type: String,
    required: true
  },
  fileUrl: {
    type: String,
    required: true
  },
  fileType: {
    type: String,
    enum: ['pdf', 'image'],
    required: true
  },
  extractedText: {
    type: String,
    default: null
  },
  trustScore: {
    type: Number,
    min: 0,
    max: 100
  },
  riskLevel: {
    type: String,
    enum: ['Low', 'Medium', 'High', 'Critical']
  },
  analysis: {
    hasSalary: Boolean,
    hasJoiningDate: Boolean,
    hasCompanyAddress: Boolean,
    hasSignature: Boolean,
    hasRegistrationNumber: Boolean,
    redFlags: [String],
    suspiciousClauses: [String],
    positiveSignals: [String],
    recommendations: [String],
    summary: String,
    warnings: [String]
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

offerLetterSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('OfferLetter', offerLetterSchema);
