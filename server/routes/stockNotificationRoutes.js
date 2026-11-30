const express = require('express');
const router = express.Router();
const stockNotificationController = require('../controllers/stockNotificationController');

// Public route to submit out-of-stock restock notification request
router.post('/', stockNotificationController.createNotification);

module.exports = router;
