const PurchaseRequest = require('../models/PurchaseRequest');
const Listing = require('../models/Listing');
const Order = require('../models/Order');
const { sendNotification } = require('../sockets/socketHandler');

// POST /api/requests — Buyer sends purchase request
const createPurchaseRequest = async (req, res) => {
  try {
    const { listingId, quantity, message } = req.body;
    const qty = Number(quantity);

    if (!listingId || !qty || qty < 1) {
      return res.status(400).json({ success: false, message: 'Valid listing and quantity are required' });
    }

    const listing = await Listing.findById(listingId);
    if (!listing) {
      return res.status(404).json({ success: false, message: 'Plant listing not found' });
    }

    if (listing.availability === 'Out of Stock' || listing.availableQuantity <= 0) {
      return res.status(400).json({ success: false, message: 'This plant is currently out of stock' });
    }

    if (qty < listing.minOrderQuantity) {
      return res.status(400).json({
        success: false,
        message: `Minimum order quantity is ${listing.minOrderQuantity} ${listing.unit}`,
      });
    }

    if (qty > listing.availableQuantity) {
      return res.status(400).json({
        success: false,
        message: `Only ${listing.availableQuantity} ${listing.unit} available`,
      });
    }

    const purchaseRequest = await PurchaseRequest.create({
      listing: listing._id,
      buyer: req.user._id,
      supplier: listing.supplier,
      quantity: qty,
      message: message || '',
    });

    await sendNotification(req.app.get('io'), {
      userId: listing.supplier,
      type: 'NEW_REQUEST',
      message: `New purchase request from ${req.user.name} for ${qty} ${listing.unit} of ${listing.plantName}`,
    });

    res.status(201).json({ success: true, purchaseRequest });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message || 'Failed to create purchase request' });
  }
};

// GET /api/requests/buyer — Buyer's sent requests
const getBuyerRequests = async (req, res) => {
  try {
    const requests = await PurchaseRequest.find({ buyer: req.user._id })
      .populate('listing', 'plantName pricePerUnit unit location')
      .populate('supplier', 'name location email')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, requests });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch purchase requests' });
  }
};

// GET /api/requests/supplier — Supplier's incoming requests
const getSupplierRequests = async (req, res) => {
  try {
    const requests = await PurchaseRequest.find({ supplier: req.user._id })
      .populate('listing', 'plantName pricePerUnit unit availableQuantity')
      .populate('buyer', 'name location email')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, requests });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch incoming requests' });
  }
};

// PUT /api/requests/:id/respond — Supplier accepts or rejects a request
const respondToRequest = async (req, res) => {
  try {
    const { action } = req.body; // 'accept' or 'reject'
    if (!['accept', 'reject'].includes(action)) {
      return res.status(400).json({ success: false, message: 'Action must be accept or reject' });
    }

    const purchaseRequest = await PurchaseRequest.findById(req.params.id);
    if (!purchaseRequest) {
      return res.status(404).json({ success: false, message: 'Purchase request not found' });
    }

    if (purchaseRequest.supplier.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to respond to this request' });
    }

    if (purchaseRequest.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: `Request has already been ${purchaseRequest.status}`,
      });
    }

    if (action === 'reject') {
      purchaseRequest.status = 'rejected';
      await purchaseRequest.save();
      await sendNotification(req.app.get('io'), {
        userId: purchaseRequest.buyer,
        type: 'REQUEST_REJECTED',
        message: `Your purchase request for ${purchaseRequest.quantity} kg was rejected by the supplier.`,
      });
      return res.status(200).json({ success: true, purchaseRequest });
    }

    // Accept flow: verify stock, deduct quantity, and create Order
    const listing = await Listing.findById(purchaseRequest.listing);
    if (!listing) {
      return res.status(404).json({ success: false, message: 'Associated listing not found' });
    }

    if (listing.availableQuantity < purchaseRequest.quantity) {
      return res.status(400).json({
        success: false,
        message: 'Insufficient stock remaining to accept this request',
      });
    }

    listing.availableQuantity -= purchaseRequest.quantity;
    if (listing.availableQuantity === 0) {
      listing.availability = 'Out of Stock';
    }
    await listing.save();

    purchaseRequest.status = 'accepted';
    await purchaseRequest.save();

    const order = await Order.create({
      purchaseRequest: purchaseRequest._id,
      listing: listing._id,
      buyer: purchaseRequest.buyer,
      supplier: purchaseRequest.supplier,
      plantName: listing.plantName,
      quantity: purchaseRequest.quantity,
      totalPrice: purchaseRequest.quantity * listing.pricePerUnit,
      status: 'Confirmed',
    });

    await sendNotification(req.app.get('io'), {
      userId: purchaseRequest.buyer,
      type: 'REQUEST_ACCEPTED',
      message: `Your purchase request for ${purchaseRequest.quantity} ${listing.unit} of ${listing.plantName} was accepted!`,
    });

    res.status(200).json({ success: true, purchaseRequest, order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message || 'Failed to respond to request' });
  }
};

module.exports = {
  createPurchaseRequest,
  getBuyerRequests,
  getSupplierRequests,
  respondToRequest,
};
