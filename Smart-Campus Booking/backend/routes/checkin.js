const express = require('express');
const { auth } = require('../middleware/auth');
const { checkIn, getQR } = require('../controllers/checkinController');
const router = express.Router();

router.post('/checkin', auth, checkIn);
router.get('/qr/:id', auth, getQR);

module.exports = router;
