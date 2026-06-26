const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  reportedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    enum: ['job', 'recruiter', 'company'],
    required: true
  },
  company: {
    type: String,
    required: true,
    trim: true
  },
  recruiterName: {
    type: String,
    trim: true,
    default: null
  },
  recruiterEmail: {
    type: String,
    trim: true,
    default: null
  },
  jobTitle: {
    type: String,
    trim: true,
    default: null
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    minlength: [20, 'Please provide more details (at least 20 characters)'],
    maxlength: [2000, 'Description cannot exceed 2000 characters']
  },
  scamType: {
    type: String,
    enum: ['registration_fee', 'fake_job', 'identity_theft', 'payment_scam', 'work_from_home_scam', 'ghost_job', 'other'],
    required: true
  },
  evidenceUrl: {
    type: String,
    default: null
  },
  upvotes: {
    type: Number,
    default: 0
  },
  upvotedBy: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  status: {
    type: String,
    enum: ['pending', 'verified', 'dismissed'],
    default: 'pending'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

reportSchema.index({ company: 1 });
reportSchema.index({ createdAt: -1 });
reportSchema.index({ upvotes: -1 });

module.exports = mongoose.model('Report', reportSchema);
