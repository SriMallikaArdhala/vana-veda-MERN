const path = require('path');
const http = require('http');
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { Server } = require('socket.io');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const listingRoutes = require('./routes/listingRoutes');
const requestRoutes = require('./routes/requestRoutes');
const orderRoutes = require('./routes/orderRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const adminRoutes = require('./routes/adminRoutes');
const { initSocket } = require('./sockets/socketHandler');

// Load environment variables from server/.env regardless of working directory
dotenv.config({ path: path.join(__dirname, '.env') });

// Connect to MongoDB Atlas only when run directly
if (require.main === module) {
  connectDB();
}

const app = express();
const httpServer = http.createServer(app);

const clientOrigin = process.env.CLIENT_URL || 'http://localhost:5173';

// Attach Socket.IO to the HTTP server for real-time notifications
const io = new Server(httpServer, {
  cors: {
    origin: clientOrigin,
    credentials: true,
  },
});

initSocket(io);
app.set('io', io);

// Middleware: allow frontend requests (CORS) and parse JSON request bodies
app.use(
  cors({
    origin: clientOrigin,
    credentials: true,
  })
);
app.use(express.json());

// Health check route to verify backend is running
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'VanaVeda API is running',
    timestamp: new Date().toISOString(),
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/listings', listingRoutes);
app.use('/api/requests', requestRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/admin', adminRoutes);

const PORT = process.env.PORT || 5000;

if (require.main === module) {
  httpServer.listen(PORT, () => {
    console.log(`VanaVeda server running on http://localhost:${PORT}`);
  });
}

module.exports = { app, httpServer, io };
