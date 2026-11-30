const express = require('express');
const router = express.Router();
const feedbackController = require('../controllers/feedbackController');

// Public route to submit customer feedback
router.post('/', feedbackController.createFeedback);

module.exports = router;
