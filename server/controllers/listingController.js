const Listing = require('../models/Listing');

// GET /api/listings — public marketplace browse with search and filters
const getListings = async (req, res) => {
  try {
    const { search, location, availability, maxPrice } = req.query;
    const query = { approvalStatus: 'approved' };

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [{ plantName: regex }, { botanicalName: regex }];
    }

    if (location) {
      query.location = location;
    }

    if (availability) {
      query.availability = availability;
    }

    if (maxPrice && !Number.isNaN(Number(maxPrice))) {
      query.pricePerUnit = { $lte: Number(maxPrice) };
    }

    const listings = await Listing.find(query)
      .populate('supplier', 'name email location phone')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: listings.length, listings });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message || 'Failed to fetch listings' });
  }
};

// GET /api/listings/mine — supplier's own listings
const getMyListings = async (req, res) => {
  try {
    const listings = await Listing.find({ supplier: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: listings.length, listings });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message || 'Failed to fetch your listings' });
  }
};

// GET /api/listings/:id — single listing details
const getListingById = async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id).populate(
      'supplier',
      'name email location phone'
    );
    if (!listing) {
      return res.status(404).json({ success: false, message: 'Plant listing not found' });
    }
    res.status(200).json({ success: true, listing });
  } catch (error) {
    res.status(400).json({ success: false, message: 'Invalid listing ID' });
  }
};

// POST /api/listings — supplier creates a new plant listing
const createListing = async (req, res) => {
  try {
    const {
      plantName,
      botanicalName,
      description,
      plantPart,
      condition,
      availableQuantity,
      unit,
      pricePerUnit,
      minOrderQuantity,
      location,
      availability,
      imageUrl,
    } = req.body;

    if (
      !plantName ||
      !description ||
      !plantPart ||
      !condition ||
      availableQuantity === undefined ||
      !pricePerUnit ||
      !minOrderQuantity ||
      !location
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please fill in all required plant listing fields',
      });
    }

    const listing = await Listing.create({
      supplier: req.user._id,
      plantName,
      botanicalName,
      description,
      plantPart,
      condition,
      availableQuantity: Number(availableQuantity),
      unit: unit || 'kg',
      pricePerUnit: Number(pricePerUnit),
      minOrderQuantity: Number(minOrderQuantity),
      location,
      availability: availability || 'In Stock',
      imageUrl: imageUrl || '',
    });

    res.status(201).json({ success: true, listing });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message || 'Failed to create listing' });
  }
};

// PUT /api/listings/:id — supplier updates own listing
const updateListing = async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id);
    if (!listing) {
      return res.status(404).json({ success: false, message: 'Listing not found' });
    }

    if (listing.supplier.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'You can only edit your own listings' });
    }

    const updatableFields = [
      'plantName',
      'botanicalName',
      'description',
      'plantPart',
      'condition',
      'availableQuantity',
      'unit',
      'pricePerUnit',
      'minOrderQuantity',
      'location',
      'availability',
      'imageUrl',
    ];

    updatableFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        listing[field] = req.body[field];
      }
    });

    const updated = await listing.save();
    res.status(200).json({ success: true, listing: updated });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message || 'Failed to update listing' });
  }
};

// DELETE /api/listings/:id — supplier deletes own listing (or admin)
const deleteListing = async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id);
    if (!listing) {
      return res.status(404).json({ success: false, message: 'Listing not found' });
    }

    const isOwner = listing.supplier.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this listing' });
    }

    await listing.deleteOne();
    res.status(200).json({ success: true, message: 'Listing deleted' });
  } catch (error) {
    res.status(400).json({ success: false, message: 'Failed to delete listing' });
  }
};

// POST /api/listings/:id/report — report a listing for admin review
const reportListing = async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id);
    if (!listing) {
      return res.status(404).json({ success: false, message: 'Listing not found' });
    }

    listing.reported = true;
    listing.reportReason = req.body.reason || 'Reported by user';
    await listing.save();

    res.status(200).json({ success: true, message: 'Listing reported to Admin for review' });
  } catch (error) {
    res.status(400).json({ success: false, message: 'Failed to report listing' });
  }
};

module.exports = {
  getListings,
  getMyListings,
  getListingById,
  createListing,
  updateListing,
  deleteListing,
  reportListing,
};
