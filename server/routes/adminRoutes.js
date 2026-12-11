const express = require('express');
const {
  getAdminOverview,
  updateListingApproval,
  dismissReport,
} = require('../controllers/adminController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect, authorizeRoles('admin'));

router.get('/overview', getAdminOverview);
router.put('/listings/:id/approval', updateListingApproval);
router.put('/listings/:id/dismiss-report', dismissReport);

module.exports = router;
