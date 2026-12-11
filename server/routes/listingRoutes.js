const express = require('express');
const {
  getListings,
  getMyListings,
  getListingById,
  createListing,
  updateListing,
  deleteListing,
  reportListing,
} = require('../controllers/listingController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', getListings);
router.get('/mine', protect, authorizeRoles('supplier'), getMyListings);
router.get('/:id', getListingById);
router.post('/', protect, authorizeRoles('supplier'), createListing);
router.put('/:id', protect, authorizeRoles('supplier'), updateListing);
router.delete('/:id', protect, authorizeRoles('supplier', 'admin'), deleteListing);
router.post('/:id/report', protect, reportListing);

module.exports = router;
