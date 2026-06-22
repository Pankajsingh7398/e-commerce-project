const express = require('express');
const router = express.Router();
const { registerSeller, getSellerDashboard, updateSellerProfile } = require('../controllers/sellerController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.post('/register', protect, registerSeller);
router.get('/dashboard', protect, authorize('seller'), getSellerDashboard);
router.put('/profile', protect, authorize('seller'), updateSellerProfile);

module.exports = router;
