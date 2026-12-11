const Notification = require('../models/Notification');

// Register Socket.IO connection events
const initSocket = (io) => {
  io.on('connection', (socket) => {
    // Each logged-in user joins a private room named after their MongoDB user ID
    socket.on('join', (userId) => {
      if (userId) {
        socket.join(userId.toString());
      }
    });
  });
};

// Save notification to MongoDB and emit in real time via Socket.IO
const sendNotification = async (io, { userId, type, message }) => {
  try {
    const notification = await Notification.create({
      user: userId,
      type,
      message,
    });

    if (io) {
      io.to(userId.toString()).emit('notification', notification);
    }

    return notification;
  } catch (error) {
    console.error('Notification error:', error.message);
    return null;
  }
};

module.exports = { initSocket, sendNotification };
