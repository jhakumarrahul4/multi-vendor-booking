const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const isVendor = require('../middleware/isVendor');
const { generateSlots, getSlots } = require('../controllers/slot.controller');

router.get('/',           getSlots);
router.post('/generate',  auth, isVendor, generateSlots);

module.exports = router;