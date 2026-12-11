const Order = require('../models/Order');
const { sendNotification } = require('../sockets/socketHandler');

const ALLOWED_TRANSITIONS = {
  Confirmed: ['Packed'],
  Packed: ['Dispatched'],
  Dispatched: ['Delivered'],
  Delivered: [],
};

// GET /api/orders/buyer — Buyer's order history
const getBuyerOrders = async (req, res) => {
  try {
    const orders = await Order.find({ buyer: req.user._id })
      .populate('supplier', 'name location email')
      .sort({ createdAt: -1 });
    res.status(200).json({ success: true, orders });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch orders' });
  }
};

// GET /api/orders/supplier — Supplier's orders
const getSupplierOrders = async (req, res) => {
  try {
    const orders = await Order.find({ supplier: req.user._id })
      .populate('buyer', 'name location email')
      .sort({ createdAt: -1 });
    res.status(200).json({ success: true, orders });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch orders' });
  }
};

// PUT /api/orders/:id/status — Supplier updates order status
const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    if (order.supplier.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to update this order' });
    }

    const allowedNext = ALLOWED_TRANSITIONS[order.status] || [];
    if (!allowedNext.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot change status from ${order.status} to ${status}`,
      });
    }

    order.status = status;
    await order.save();

    await sendNotification(req.app.get('io'), {
      userId: order.buyer,
      type: 'ORDER_STATUS',
      message: `Your order for ${order.plantName} (${order.quantity} kg) is now ${status}.`,
    });

    res.status(200).json({ success: true, order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message || 'Failed to update order status' });
  }
};

module.exports = { getBuyerOrders, getSupplierOrders, updateOrderStatus };
