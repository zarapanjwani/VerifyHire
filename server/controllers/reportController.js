const Report = require('../models/Report');
const Recruiter = require('../models/Recruiter');

const createReport = async (req, res, next) => {
  try {
    const { type, company, recruiterName, recruiterEmail, jobTitle, description, scamType } = req.body;

    if (!type || !company || !description || !scamType) {
      return res.status(400).json({
        success: false,
        message: 'Please provide type, company, description, and scam type'
      });
    }

    const report = await Report.create({
      reportedBy: req.user.id,
      type,
      company,
      recruiterName: recruiterName || null,
      recruiterEmail: recruiterEmail || null,
      jobTitle: jobTitle || null,
      description,
      scamType
    });

    // If recruiter is being reported, increment their report count
    if (recruiterEmail) {
      await Recruiter.findOneAndUpdate(
        { email: recruiterEmail.toLowerCase() },
        {
          $inc: { reportCount: 1 },
          $addToSet: { reportedBy: req.user.id },
          verificationStatus: 'flagged'
        }
      );
    }

    res.status(201).json({
      success: true,
      message: 'Report submitted. Thank you for helping the community.',
      report
    });
  } catch (error) {
    next(error);
  }
};

const getReports = async (req, res, next) => {
  try {
    const { type, page = 1, limit = 12, sort = 'recent' } = req.query;
    const query = { status: { $ne: 'dismissed' } };
    if (type && type !== 'all') query.type = type;

    const sortOption = sort === 'popular' ? { upvotes: -1 } : { createdAt: -1 };

    const reports = await Report.find(query)
      .populate('reportedBy', 'name')
      .sort(sortOption)
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Report.countDocuments(query);

    res.json({
      success: true,
      reports,
      pagination: { page: parseInt(page), total, pages: Math.ceil(total / limit) }
    });
  } catch (error) {
    next(error);
  }
};

const upvoteReport = async (req, res, next) => {
  try {
    const report = await Report.findById(req.params.id);
    if (!report) {
      return res.status(404).json({ success: false, message: 'Report not found' });
    }

    const alreadyUpvoted = report.upvotedBy.includes(req.user.id);

    if (alreadyUpvoted) {
      report.upvotes -= 1;
      report.upvotedBy = report.upvotedBy.filter(id => id.toString() !== req.user.id.toString());
    } else {
      report.upvotes += 1;
      report.upvotedBy.push(req.user.id);
    }

    await report.save();

    res.json({
      success: true,
      upvotes: report.upvotes,
      upvoted: !alreadyUpvoted
    });
  } catch (error) {
    next(error);
  }
};

const getReportStats = async (req, res, next) => {
  try {
    const totalReports = await Report.countDocuments();
    const byType = await Report.aggregate([
      { $group: { _id: '$type', count: { $sum: 1 } } }
    ]);
    const byScamType = await Report.aggregate([
      { $group: { _id: '$scamType', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]);

    res.json({
      success: true,
      stats: {
        totalReports,
        byType,
        byScamType
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { createReport, getReports, upvoteReport, getReportStats };
