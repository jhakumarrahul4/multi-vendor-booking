const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const isAdmin = require('../middleware/isAdmin');
const { getAllVendors, approveVendor, getAllBookings, getPlatformRevenue } = require('../controllers/admin.controller');

router.get('/vendors',              auth, isAdmin, getAllVendors);
router.put('/vendors/:id/approve',  auth, isAdmin, approveVendor);
router.get('/bookings',             auth, isAdmin, getAllBookings);
router.get('/revenue',              auth, isAdmin, getPlatformRevenue);

module.exports = router;