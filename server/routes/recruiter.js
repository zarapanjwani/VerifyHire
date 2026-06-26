const express = require('express');
const router = express.Router();
const { checkRecruiter, getFlaggedRecruiters } = require('../controllers/recruiterController');
const { protect } = require('../middleware/auth');

router.post('/check', protect, checkRecruiter);
router.get('/flagged', protect, getFlaggedRecruiters);

module.exports = router;
