const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const isCustomer = require('../middleware/isCustomer');
const { createBooking, getMyBookings, cancelBooking } = require('../controllers/booking.controller');

router.get('/mine',   auth, isCustomer, getMyBookings);
router.post('/',      auth, isCustomer, createBooking);
router.delete('/:id', auth, isCustomer, cancelBooking);

module.exports = router;