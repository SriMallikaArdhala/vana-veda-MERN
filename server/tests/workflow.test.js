const assert = require('assert');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const { io: ClientSocket } = require('socket.io-client');

process.env.JWT_SECRET = 'test_jwt_secret_for_integration_tests';

const { httpServer } = require('../server');
const User = require('../models/User');

let mongoServer;
let baseUrl;

const apiCall = async (path, { method = 'GET', token, body } = {}) => {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  return { status: res.status, data };
};

const runTests = async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());

  await new Promise((resolve) => {
    httpServer.listen(0, () => {
      const { port } = httpServer.address();
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });

  console.log(`Test server started on ${baseUrl}`);

  // 1. Supplier registration & login
  const supReg = await apiCall('/api/auth/register', {
    method: 'POST',
    body: {
      name: 'Ramesh Farms',
      email: 'ramesh@vanaveda.test',
      password: 'password123',
      role: 'supplier',
      location: 'Anantapur, AP',
    },
  });
  assert.strictEqual(supReg.status, 201, 'Supplier should register');
  assert.strictEqual(supReg.data.user.role, 'supplier');
  const supplierToken = supReg.data.token;
  const supplierId = supReg.data.user._id;
  console.log('PASS [1a] Supplier registration');

  const supLogin = await apiCall('/api/auth/login', {
    method: 'POST',
    body: { email: 'ramesh@vanaveda.test', password: 'password123' },
  });
  assert.strictEqual(supLogin.status, 200, 'Supplier should login');
  console.log('PASS [1b] Supplier login');

  // 2. Buyer registration & login (also verify self-registering as admin is blocked)
  const buyReg = await apiCall('/api/auth/register', {
    method: 'POST',
    body: {
      name: 'Ayur Clinic',
      email: 'clinic@vanaveda.test',
      password: 'password123',
      role: 'admin', // Attempt privilege escalation — must be forced to 'buyer'
      location: 'Guntur, AP',
    },
  });
  assert.strictEqual(buyReg.status, 201);
  assert.strictEqual(buyReg.data.user.role, 'buyer', 'Self-registration must never grant admin');
  const buyerToken = buyReg.data.token;
  const buyerId = buyReg.data.user._id;
  console.log('PASS [2] Buyer registration & admin self-registration blocked');

  // 3. Invalid login
  const badLogin = await apiCall('/api/auth/login', {
    method: 'POST',
    body: { email: 'clinic@vanaveda.test', password: 'wrongpassword' },
  });
  assert.strictEqual(badLogin.status, 401);
  console.log('PASS [3] Invalid login returns 401');

  // 4. Duplicate email registration
  const dupReg = await apiCall('/api/auth/register', {
    method: 'POST',
    body: { name: 'Dup', email: 'clinic@vanaveda.test', password: 'password123', role: 'buyer' },
  });
  assert.strictEqual(dupReg.status, 400);
  console.log('PASS [4] Duplicate email registration returns 400');

  // Connect Socket.IO clients for Supplier and Buyer
  const supplierSocket = ClientSocket(baseUrl);
  const buyerSocket = ClientSocket(baseUrl);
  const supplierNotifs = [];
  const buyerNotifs = [];

  await Promise.all([
    new Promise((res) => supplierSocket.on('connect', res)),
    new Promise((res) => buyerSocket.on('connect', res)),
  ]);
  supplierSocket.emit('join', supplierId);
  buyerSocket.emit('join', buyerId);
  supplierSocket.on('notification', (n) => supplierNotifs.push(n));
  buyerSocket.on('notification', (n) => buyerNotifs.push(n));

  // 5. Supplier adds a plant
  const addPlant = await apiCall('/api/listings', {
    method: 'POST',
    token: supplierToken,
    body: {
      plantName: 'Ashwagandha',
      botanicalName: 'Withania somnifera',
      description: 'Sun-dried roots from Anantapur.',
      plantPart: 'Root',
      condition: 'Dried',
      availableQuantity: 100,
      pricePerUnit: 320,
      minOrderQuantity: 10,
      location: 'Anantapur, AP',
      availability: 'In Stock',
    },
  });
  assert.strictEqual(addPlant.status, 201);
  const listingId = addPlant.data.listing._id;
  console.log('PASS [5] Supplier adding a plant');

  // 6. Buyer searches for the plant
  const searchRes = await apiCall('/api/listings?search=Ashwagandha&location=Anantapur,%20AP');
  assert.strictEqual(searchRes.status, 200);
  assert.strictEqual(searchRes.data.listings.length, 1);
  console.log('PASS [6] Buyer searching for the plant');

  // 7. Buyer sends purchase requests (and validate MOQ/stock)
  const lowMoq = await apiCall('/api/requests', {
    method: 'POST',
    token: buyerToken,
    body: { listingId, quantity: 2, message: 'Too small' },
  });
  assert.strictEqual(lowMoq.status, 400, 'Below MOQ must be rejected');

  const req1 = await apiCall('/api/requests', {
    method: 'POST',
    token: buyerToken,
    body: { listingId, quantity: 25, message: 'Need 25 kg for clinic' },
  });
  assert.strictEqual(req1.status, 201);
  const request1Id = req1.data.purchaseRequest._id;

  const req2 = await apiCall('/api/requests', {
    method: 'POST',
    token: buyerToken,
    body: { listingId, quantity: 15, message: 'Second batch' },
  });
  assert.strictEqual(req2.status, 201);
  const request2Id = req2.data.purchaseRequest._id;
  console.log('PASS [7] Buyer sending purchase requests & MOQ validation');

  // 8. Supplier accepts request 1 -> creates order & deducts stock (100 - 25 = 75)
  const acceptRes = await apiCall(`/api/requests/${request1Id}/respond`, {
    method: 'PUT',
    token: supplierToken,
    body: { action: 'accept' },
  });
  assert.strictEqual(acceptRes.status, 200);
  assert.strictEqual(acceptRes.data.order.status, 'Confirmed');
  const orderId = acceptRes.data.order._id;

  const updatedPlant = await apiCall(`/api/listings/${listingId}`);
  assert.strictEqual(updatedPlant.data.listing.availableQuantity, 75);
  console.log('PASS [8] Supplier accepting request & stock deducted');

  // 9. Supplier rejects request 2
  const rejectRes = await apiCall(`/api/requests/${request2Id}/respond`, {
    method: 'PUT',
    token: supplierToken,
    body: { action: 'reject' },
  });
  assert.strictEqual(rejectRes.status, 200);
  assert.strictEqual(rejectRes.data.purchaseRequest.status, 'rejected');
  console.log('PASS [9] Supplier rejecting another request');

  // 10. Supplier updates order status & Buyer tracks order
  const packRes = await apiCall(`/api/orders/${orderId}/status`, {
    method: 'PUT',
    token: supplierToken,
    body: { status: 'Packed' },
  });
  assert.strictEqual(packRes.status, 200);

  const buyerOrders = await apiCall('/api/orders/buyer', { token: buyerToken });
  assert.strictEqual(buyerOrders.status, 200);
  assert.strictEqual(buyerOrders.data.orders[0].status, 'Packed');
  console.log('PASS [10] Buyer tracking updated order status');

  // 11. Unauthorized access attempts
  const buyerCreateListing = await apiCall('/api/listings', {
    method: 'POST',
    token: buyerToken,
    body: { plantName: 'Hack' },
  });
  assert.strictEqual(buyerCreateListing.status, 403, 'Buyer must not create listings');

  const buyerUpdateOrder = await apiCall(`/api/orders/${orderId}/status`, {
    method: 'PUT',
    token: buyerToken,
    body: { status: 'Dispatched' },
  });
  assert.strictEqual(buyerUpdateOrder.status, 403, 'Buyer must not update order status');

  const noToken = await apiCall('/api/auth/me');
  assert.strictEqual(noToken.status, 401, 'Missing token must return 401');
  console.log('PASS [11] Unauthorized access attempts blocked (401/403)');

  // 12. Data persistence & notifications saved in MongoDB
  await new Promise((r) => setTimeout(r, 200));
  const savedBuyerNotifs = await apiCall('/api/notifications', { token: buyerToken });
  assert.strictEqual(savedBuyerNotifs.status, 200);
  assert.ok(savedBuyerNotifs.data.notifications.length >= 3, 'Buyer notifications persisted in MongoDB');
  assert.ok(supplierNotifs.length >= 1, 'Supplier received real-time Socket.IO notification');
  assert.ok(buyerNotifs.length >= 3, 'Buyer received real-time Socket.IO notifications');

  // Bonus: Admin moderation test
  await User.create({
    name: 'Admin',
    email: 'admin@vanaveda.test',
    password: 'password123',
    role: 'admin',
  });
  const adminLogin = await apiCall('/api/auth/login', {
    method: 'POST',
    body: { email: 'admin@vanaveda.test', password: 'password123' },
  });
  const adminOverview = await apiCall('/api/admin/overview', {
    token: adminLogin.data.token,
  });
  assert.strictEqual(adminOverview.status, 200);
  assert.strictEqual(adminOverview.data.users.length, 3);
  console.log('PASS [12] Data persistence, Socket.IO notifications, & Admin overview');

  supplierSocket.disconnect();
  buyerSocket.disconnect();
  await mongoose.disconnect();
  await mongoServer.stop();
  httpServer.close();
  console.log('\nALL 12 WORKFLOW TESTS PASSED!');
};

runTests().catch(async (err) => {
  console.error('TEST FAILED:', err);
  if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
  if (mongoServer) await mongoServer.stop();
  httpServer.close();
  process.exit(1);
});
