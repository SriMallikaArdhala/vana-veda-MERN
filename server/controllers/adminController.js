const User = require('../models/User');
const Listing = require('../models/Listing');

// GET /api/admin/overview — list all users and all listings for moderation
const getAdminOverview = async (req, res) => {
  try {
    const [users, listings] = await Promise.all([
      User.find().select('-password').sort({ createdAt: -1 }),
      Listing.find().populate('supplier', 'name email location').sort({ createdAt: -1 }),
    ]);

    res.status(200).json({
      success: true,
      users,
      listings,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to load admin overview' });
  }
};

// PUT /api/admin/listings/:id/approval — approve or reject a listing
const updateListingApproval = async (req, res) => {
  try {
    const { approvalStatus } = req.body;
    if (!['approved', 'rejected', 'pending'].includes(approvalStatus)) {
      return res.status(400).json({ success: false, message: 'Invalid approval status' });
    }

    const listing = await Listing.findById(req.params.id);
    if (!listing) {
      return res.status(404).json({ success: false, message: 'Listing not found' });
    }

    listing.approvalStatus = approvalStatus;
    if (approvalStatus === 'rejected') {
      listing.reported = false;
    }
    await listing.save();

    res.status(200).json({ success: true, listing });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update listing approval' });
  }
};

// PUT /api/admin/listings/:id/dismiss-report — mark reported listing as reviewed/safe
const dismissReport = async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id);
    if (!listing) {
      return res.status(404).json({ success: false, message: 'Listing not found' });
    }

    listing.reported = false;
    listing.reportReason = '';
    await listing.save();

    res.status(200).json({ success: true, listing });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to dismiss report' });
  }
};

module.exports = { getAdminOverview, updateListingApproval, dismissReport };
