const express = require('express');
const router = express.Router();
const { createReport, getReports, upvoteReport, getReportStats } = require('../controllers/reportController');
const { protect } = require('../middleware/auth');

router.post('/', protect, createReport);
router.get('/', protect, getReports);
router.get('/stats', protect, getReportStats);
router.post('/:id/upvote', protect, upvoteReport);

module.exports = router;
