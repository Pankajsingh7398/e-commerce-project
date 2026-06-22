const express = require('express');
const router = express.Router();
const { createOrder, getOrders, updateOrderStatus } = require('../controllers/orderController');
const { protect, authorize } = require('../middleware/authMiddleware');

// Optional protect wrapper for order placement: check if token exists, if so parse user
const optionalProtect = (req, res, next) => {
  const { protect } = require('../middleware/authMiddleware');
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    return protect(req, res, next);
  }
  next();
};

router.post('/', optionalProtect, createOrder);
router.get('/', protect, getOrders);
router.put('/:id', protect, authorize('seller', 'admin'), updateOrderStatus);

module.exports = router;
