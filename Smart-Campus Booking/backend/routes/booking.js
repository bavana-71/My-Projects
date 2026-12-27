const express = require('express');
const {
  getAvailableSlots,
  getResourceAvailableSlots,
  getSuggestions,
  createBooking,
  getMyBookings,
  cancelBooking,
  expireBooking
} = require('../controllers/bookingController');

const { auth } = require('../middleware/auth');

const router = express.Router();

router.get('/available/:type/:date', auth, getAvailableSlots);

router.get(
  '/available/resource/:resourceId/:date',
  auth,
  getResourceAvailableSlots
);

router.get('/suggestions', auth, getSuggestions);
router.post('/book', auth, createBooking);
router.get('/my', auth, getMyBookings);
router.delete('/:id/cancel', auth, cancelBooking);
router.delete('/:id/expire', auth, expireBooking);

module.exports = router;