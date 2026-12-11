const express = require('express');
const {
  createPurchaseRequest,
  getBuyerRequests,
  getSupplierRequests,
  respondToRequest,
} = require('../controllers/requestController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/', protect, authorizeRoles('buyer'), createPurchaseRequest);
router.get('/buyer', protect, authorizeRoles('buyer'), getBuyerRequests);
router.get('/supplier', protect, authorizeRoles('supplier'), getSupplierRequests);
router.put('/:id/respond', protect, authorizeRoles('supplier'), respondToRequest);

module.exports = router;
