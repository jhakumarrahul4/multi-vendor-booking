const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const isVendor = require('../middleware/isVendor');
const {
  getAllVendors, getVendorById, setupStorefront,
  getMyProfile, getMyBookings, getMyRevenue
} = require('../controllers/vendor.controller');

router.get('/',             getAllVendors);
router.get('/my',           auth, isVendor, getMyProfile);
router.get('/my-bookings',  auth, isVendor, getMyBookings);
router.get('/my-revenue',   auth, isVendor, getMyRevenue);
router.get('/:id',          getVendorById);
router.post('/setup',       auth, isVendor, setupStorefront);

module.exports = router;