const path = require('path');
const dns = require('dns');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const User = require('../models/User');

dns.setServers(['8.8.8.8', '1.1.1.1']);

dotenv.config({ path: path.join(__dirname, '..', '.env') });

/**
 * Securely creates the initial Admin user from environment variables.
 * Usage (PowerShell):
 *   $env:ADMIN_EMAIL="admin@vanaveda.in"; $env:ADMIN_PASSWORD="StrongPassword123"; node utils/seedAdmin.js
 */
const seedAdmin = async () => {
  const uri = process.env.MONGO_URI;
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME || 'VanaVeda Admin';

  if (!uri) {
    console.error('Error: MONGO_URI is required in server/.env');
    process.exit(1);
  }
  if (!email || !password) {
    console.error('Error: Set ADMIN_EMAIL and ADMIN_PASSWORD environment variables before running.');
    process.exit(1);
  }

  await mongoose.connect(uri);

  const existing = await User.findOne({ email: email.toLowerCase().trim() });
  if (existing) {
    console.log(`Admin user already exists: ${existing.email} (role: ${existing.role})`);
    await mongoose.disconnect();
    process.exit(0);
  }

  const admin = await User.create({
    name,
    email: email.toLowerCase().trim(),
    password,
    role: 'admin',
    location: 'Vijayawada, AP',
  });

  console.log(`Initial Admin created: ${admin.email} (role: ${admin.role})`);
  await mongoose.disconnect();
};

seedAdmin().catch((err) => {
  console.error('Seed admin failed:', err.message);
  process.exit(1);
});
