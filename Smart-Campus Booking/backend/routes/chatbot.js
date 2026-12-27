const express = require('express');
const { suggestHalls } = require('../controllers/chatbotController');
const router = express.Router();

router.get('/suggest-halls', suggestHalls);

module.exports = router;