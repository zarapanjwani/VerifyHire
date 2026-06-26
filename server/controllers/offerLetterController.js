const OfferLetter = require('../models/OfferLetter');
const Analysis = require('../models/Analysis');
const { analyzeOfferLetter } = require('../services/geminiService');
const path = require('path');
const fs = require('fs');

const analyzeOffer = async (req, res, next) => {
  try {
    const { extractedText } = req.body;
    let fileUrl = null;
    let fileName = 'text-input';
    let fileType = 'image';

    if (req.file) {
      fileUrl = `/uploads/${req.file.filename}`;
      fileName = req.file.originalname;
      fileType = req.file.mimetype === 'application/pdf' ? 'pdf' : 'image';
    }

    const textToAnalyze = extractedText || req.body.manualText || '';

    if (!textToAnalyze || textToAnalyze.trim().length < 30) {
      return res.status(400).json({
        success: false,
        message: 'Please provide offer letter text (at least 30 characters)'
      });
    }

    const aiResult = await analyzeOfferLetter(textToAnalyze.trim());

    const offerLetter = await OfferLetter.create({
      userId: req.user.id,
      fileName,
      fileUrl: fileUrl || 'text-input',
      fileType,
      extractedText: textToAnalyze.substring(0, 10000),
      trustScore: aiResult.trustScore,
      riskLevel: aiResult.riskLevel,
      analysis: {
        hasSalary: aiResult.documentChecks?.hasSalary || false,
        hasJoiningDate: aiResult.documentChecks?.hasJoiningDate || false,
        hasCompanyAddress: aiResult.documentChecks?.hasCompanyAddress || false,
        hasSignature: aiResult.documentChecks?.hasSignature || false,
        hasRegistrationNumber: aiResult.documentChecks?.hasRegistrationNumber || false,
        redFlags: aiResult.redFlags || [],
        suspiciousClauses: aiResult.suspiciousClauses || [],
        positiveSignals: aiResult.positiveSignals || [],
        recommendations: aiResult.recommendations || [],
        summary: aiResult.summary || '',
        warnings: aiResult.warnings || []
      }
    });

    await Analysis.create({
      userId: req.user.id,
      type: 'offer_letter',
      inputContent: textToAnalyze.substring(0, 1000),
      trustScore: aiResult.trustScore,
      riskLevel: aiResult.riskLevel,
      redFlags: aiResult.redFlags || [],
      positiveSignals: aiResult.positiveSignals || [],
      recommendations: aiResult.recommendations || [],
      summary: aiResult.summary || '',
      metadata: { offerLetterId: offerLetter._id }
    });

    res.status(201).json({
      success: true,
      message: 'Offer letter analysis complete',
      result: {
        id: offerLetter._id,
        trustScore: offerLetter.trustScore,
        riskLevel: offerLetter.riskLevel,
        analysis: offerLetter.analysis,
        createdAt: offerLetter.createdAt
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

const getMyOfferLetters = async (req, res, next) => {
  try {
    const { page = 1, limit = 10 } = req.query;

    const letters = await OfferLetter.find({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await OfferLetter.countDocuments({ userId: req.user.id });

    res.json({
      success: true,
      letters,
      pagination: { page: parseInt(page), total, pages: Math.ceil(total / limit) }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { analyzeOffer, getMyOfferLetters };
