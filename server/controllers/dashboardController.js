const Analysis = require('../models/Analysis');
const Report = require('../models/Report');
const OfferLetter = require('../models/OfferLetter');
const Recruiter = require('../models/Recruiter');

const getDashboard = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const [
      totalAnalyses,
      jobsChecked,
      recruitersVerified,
      offerLettersAnalyzed,
      reportsSubmitted,
      recentActivity,
      riskBreakdown
    ] = await Promise.all([
      Analysis.countDocuments({ userId }),
      Analysis.countDocuments({ userId, type: 'job' }),
      Analysis.countDocuments({ userId, type: 'recruiter' }),
      OfferLetter.countDocuments({ userId }),
      Report.countDocuments({ reportedBy: userId }),
      Analysis.find({ userId })
        .sort({ createdAt: -1 })
        .limit(5)
        .select('type trustScore riskLevel summary createdAt'),
      Analysis.aggregate([
        { $match: { userId: require('mongoose').Types.ObjectId.createFromHexString(userId) } },
        { $group: { _id: '$riskLevel', count: { $sum: 1 } } }
      ])
    ]);

    // Calculate average trust score
    const avgResult = await Analysis.aggregate([
      { $match: { userId: require('mongoose').Types.ObjectId.createFromHexString(userId) } },
      { $group: { _id: null, avg: { $avg: '$trustScore' } } }
    ]);
    const avgTrustScore = avgResult[0]?.avg ? Math.round(avgResult[0].avg) : 0;

    res.json({
      success: true,
      dashboard: {
        stats: {
          totalAnalyses,
          jobsChecked,
          recruitersVerified,
          offerLettersAnalyzed,
          reportsSubmitted,
          avgTrustScore
        },
        recentActivity,
        riskBreakdown
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDashboard };
