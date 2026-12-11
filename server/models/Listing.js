const mongoose = require('mongoose');

const listingSchema = new mongoose.Schema(
  {
    supplier: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    plantName: {
      type: String,
      required: [true, 'Plant name is required'],
      trim: true,
    },
    botanicalName: {
      type: String,
      trim: true,
      default: '',
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
    },
    plantPart: {
      type: String,
      enum: ['Root', 'Leaf', 'Bark', 'Seed', 'Fruit', 'Whole Plant'],
      required: [true, 'Plant part is required'],
    },
    condition: {
      type: String,
      enum: ['Fresh', 'Dried'],
      required: [true, 'Fresh or dried condition is required'],
    },
    availableQuantity: {
      type: Number,
      required: [true, 'Available quantity is required'],
      min: [0, 'Available quantity cannot be negative'],
    },
    unit: {
      type: String,
      default: 'kg',
      trim: true,
    },
    pricePerUnit: {
      type: Number,
      required: [true, 'Price per unit is required'],
      min: [1, 'Price per unit must be at least 1'],
    },
    minOrderQuantity: {
      type: Number,
      required: [true, 'Minimum order quantity is required'],
      min: [1, 'Minimum order quantity must be at least 1'],
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
    },
    availability: {
      type: String,
      enum: ['In Stock', 'Limited', 'Out of Stock'],
      default: 'In Stock',
    },
    imageUrl: {
      type: String,
      default: '',
      trim: true,
    },
    approvalStatus: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'approved',
    },
    reported: {
      type: Boolean,
      default: false,
    },
    reportReason: {
      type: String,
      default: '',
      trim: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Listing', listingSchema);
