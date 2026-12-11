const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

// Load environment variables from .env file
dotenv.config();

const app = express();

// Middleware: allow frontend requests (CORS) and parse JSON request bodies
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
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

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`VanaVeda server running on http://localhost:${PORT}`);
});
