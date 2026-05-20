const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const isVendor = require('../middleware/isVendor');
const { getMyServices, addService, deleteService } = require('../controllers/service.controller');

router.get('/my',   auth, isVendor, getMyServices);
router.post('/',    auth, isVendor, addService);
router.delete('/:id', auth, isVendor, deleteService);

module.exports = router;