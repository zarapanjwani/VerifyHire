const express = require('express');
const router = express.Router();
const { analyzeJob, getMyAnalyses, getAnalysisById } = require('../controllers/analysisController');
const { protect } = require('../middleware/auth');

router.post('/job', protect, analyzeJob);
router.get('/my', protect, getMyAnalyses);
router.get('/:id', protect, getAnalysisById);

module.exports = router;
