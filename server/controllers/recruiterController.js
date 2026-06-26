const Recruiter = require('../models/Recruiter');
const Analysis = require('../models/Analysis');
const { verifyRecruiter } = require('../services/geminiService');

const checkRecruiter = async (req, res, next) => {
  try {
    const { name, email, company, linkedinUrl } = req.body;

    if (!name || !email || !company) {
      return res.status(400).json({
        success: false,
        message: 'Please provide recruiter name, email, and company'
      });
    }

    // Check if recruiter already exists in DB
    let existingRecruiter = await Recruiter.findOne({ email: email.toLowerCase() });

    if (existingRecruiter) {
      // Add this user to checkedBy if not already there
      if (!existingRecruiter.checkedBy.includes(req.user.id)) {
        existingRecruiter.checkedBy.push(req.user.id);
        await existingRecruiter.save();
      }

      return res.json({
        success: true,
        message: 'Recruiter found in database',
        recruiter: existingRecruiter,
        fromCache: true
      });
    }

    // Run AI verification
    const aiResult = await verifyRecruiter({ name, email, company, linkedinUrl });

    // Save recruiter to DB
    const recruiter = await Recruiter.create({
      name,
      email: email.toLowerCase(),
      company,
      linkedinUrl: linkedinUrl || null,
      trustScore: aiResult.trustScore,
      verificationStatus: aiResult.verificationStatus,
      aiAnalysis: aiResult,
      checkedBy: [req.user.id]
    });

    // Also save as an Analysis
    await Analysis.create({
      userId: req.user.id,
      type: 'recruiter',
      inputContent: `${name} | ${email} | ${company}`,
      trustScore: aiResult.trustScore,
      riskLevel: aiResult.riskLevel,
      redFlags: aiResult.redFlags || [],
      positiveSignals: aiResult.positiveSignals || [],
      recommendations: aiResult.recommendations || [],
      summary: aiResult.summary || '',
      metadata: { recruiterId: recruiter._id, emailAnalysis: aiResult.emailAnalysis }
    });

    res.status(201).json({
      success: true,
      message: 'Recruiter verification complete',
      recruiter: {
        id: recruiter._id,
        name: recruiter.name,
        email: recruiter.email,
        company: recruiter.company,
        trustScore: recruiter.trustScore,
        verificationStatus: recruiter.verificationStatus,
        reportCount: recruiter.reportCount,
        aiAnalysis: aiResult
      },
      fromCache: false
    });
  } catch (error) {
    if (error.message?.includes('API key') || error.message?.includes('quota')) {
      return res.status(503).json({
        success: false,
        message: 'AI service temporarily unavailable. Please try again later.'
      });
    }
    next(error);
  }
};

const getFlaggedRecruiters = async (req, res, next) => {
  try {
    const { page = 1, limit = 10 } = req.query;

    const recruiters = await Recruiter.find({
      verificationStatus: { $in: ['suspicious', 'flagged'] }
    })
      .sort({ reportCount: -1, createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Recruiter.countDocuments({
      verificationStatus: { $in: ['suspicious', 'flagged'] }
    });

    res.json({
      success: true,
      recruiters,
      pagination: { page: parseInt(page), total, pages: Math.ceil(total / limit) }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { checkRecruiter, getFlaggedRecruiters };
