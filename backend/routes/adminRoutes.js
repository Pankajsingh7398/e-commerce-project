const express = require('express');
const router = express.Router();
const { getAdminDashboard, getSellers, updateSellerStatus, getRevenueDetails } = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/dashboard', protect, authorize('admin'), getAdminDashboard);
router.get('/sellers', protect, authorize('admin'), getSellers);
router.put('/sellers/:id', protect, authorize('admin'), updateSellerStatus);
router.get('/revenue', protect, authorize('admin'), getRevenueDetails);

module.exports = router;
