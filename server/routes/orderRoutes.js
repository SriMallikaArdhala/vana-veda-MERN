const express = require('express');
const {
  getBuyerOrders,
  getSupplierOrders,
  updateOrderStatus,
} = require('../controllers/orderController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/buyer', protect, authorizeRoles('buyer'), getBuyerOrders);
router.get('/supplier', protect, authorizeRoles('supplier'), getSupplierOrders);
router.put('/:id/status', protect, authorizeRoles('supplier'), updateOrderStatus);

module.exports = router;
