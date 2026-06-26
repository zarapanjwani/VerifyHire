const Analysis = require('../models/Analysis');
const { analyzeJobDescription } = require('../services/geminiService');

const analyzeJob = async (req, res, next) => {
  try {
    const { jobText } = req.body;

    if (!jobText || jobText.trim().length < 30) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a job description with at least 30 characters'
      });
    }

    const aiResult = await analyzeJobDescription(jobText.trim());

    const analysis = await Analysis.create({
      userId: req.user.id,
      type: 'job',
      inputContent: jobText.trim().substring(0, 5000),
      trustScore: aiResult.trustScore,
      riskLevel: aiResult.riskLevel,
      redFlags: aiResult.redFlags || [],
      positiveSignals: aiResult.positiveSignals || [],
      recommendations: aiResult.recommendations || [],
      summary: aiResult.summary || '',
      metadata: aiResult.details || {}
    });

    res.status(201).json({
      success: true,
      message: 'Job analysis complete',
      analysis: {
        id: analysis._id,
        trustScore: analysis.trustScore,
        riskLevel: analysis.riskLevel,
        redFlags: analysis.redFlags,
        positiveSignals: analysis.positiveSignals,
        recommendations: analysis.recommendations,
        summary: analysis.summary,
        details: analysis.metadata,
        createdAt: analysis.createdAt
      }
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

const getMyAnalyses = async (req, res, next) => {
  try {
    const { type, page = 1, limit = 10 } = req.query;
    const query = { userId: req.user.id };
    if (type) query.type = type;

    const analyses = await Analysis.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Analysis.countDocuments(query);

    res.json({
      success: true,
      analyses,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    next(error);
  }
};

const getAnalysisById = async (req, res, next) => {
  try {
    const analysis = await Analysis.findOne({
      _id: req.params.id,
      userId: req.user.id
    });

    if (!analysis) {
      return res.status(404).json({ success: false, message: 'Analysis not found' });
    }

    res.json({ success: true, analysis });
  } catch (error) {
    next(error);
  }
};

module.exports = { analyzeJob, getMyAnalyses, getAnalysisById };
