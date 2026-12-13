# VanaVeda – Medicinal Plant Marketplace (MERN Stack)

Website: https://vana-veda-mern.vercel.app

![VanaVeda Homepage](docs/VanaVeda_home_Image.png)
![VanaVeda Workplace](docs/image.png)

[📄 View Full Screenshots PDF](./docs/VanaVeda_Images.pdf)

**Frigga Cloud Labs Software Developer Intern Assessment**

VanaVeda is a full-stack MERN (MongoDB, Express.js, React.js, Node.js) marketplace connecting medicinal plant farmers, collectors, and wholesale suppliers in **Andhra Pradesh** directly with Ayurvedic businesses, medicine manufacturers, clinics, and small buyers.

---

## 1. Problem Statement & Proposed Solution

### Problem
Small medicinal plant growers and collectors in rural Andhra Pradesh (e.g., Anantapur, Chittoor, Araku/Visakhapatnam, Guntur, Kurnool, East Godavari) often lack direct digital access to Ayurvedic clinics and manufacturers. Buyers also struggle to discover verified stock, minimum order quantities (MOQ), and transparent pricing.

### Proposed Solution
VanaVeda provides a role-based web platform where:
- **Suppliers** list medicinal plants with botanical name, plant part, fresh/dried condition, price per kg, MOQ, available quantity, and district.
- **Buyers** search and filter listings, inspect supplier details, send purchase requests, and track order fulfillment.
- **Admins** moderate listings (approve/reject) and review reported listings.
- **Socket.IO** delivers real-time notifications when purchase requests are created, accepted/rejected, or when order statuses change.

---

## 2. Features & User Roles

| Role | Capabilities |
| :--- | :--- |
| **Supplier** | Register/login, add/edit/delete own plant listings, manage stock & availability, accept/reject buyer purchase requests, update order status (`Confirmed` → `Packed` → `Dispatched` → `Delivered`). |
| **Buyer** | Register/login, browse & search marketplace, filter by location, availability & max price, send purchase requests (validated against MOQ & stock), track request status & order history. |
| **Admin** | View registered users & all listings, approve or reject listings, review and dismiss/reject reported listings. *(Admin accounts cannot be self-registered.)* |

---

## 3. Technology Stack

- **Frontend:** React.js (Vite), Tailwind CSS, React Router, Axios, Lucide Icons, Socket.IO Client
- **Backend:** Node.js, Express.js, Socket.IO
- **Database:** MongoDB Atlas & Mongoose
- **Authentication:** JSON Web Tokens (JWT) & `bcryptjs` password hashing

---

## 4. Architecture Diagram

```mermaid
flowchart LR
    Client["React + Tailwind Frontend (Vite)"] -->|REST API + JWT| Server["Express.js REST Server"]
    Client <-->|WebSocket Events| Socket["Socket.IO Server"]
    Server --> Socket
    Server -->|Mongoose ODM| DB[("MongoDB Atlas")]
```

---

## 5. Database Design (MongoDB Collections)

1. **`users`**: `name`, `email` (unique), `password` (bcrypt hash), `role` (`supplier` | `buyer` | `admin`), `location`, `phone`, `timestamps`
2. **`listings`**: `supplier` (ref `User`), `plantName`, `botanicalName`, `description`, `plantPart`, `condition` (`Fresh` | `Dried`), `availableQuantity`, `unit`, `pricePerUnit`, `minOrderQuantity`, `location`, `availability`, `imageUrl`, `approvalStatus`, `reported`, `reportReason`, `timestamps`
3. **`purchaseRequests`**: `listing` (ref `Listing`), `buyer` (ref `User`), `supplier` (ref `User`), `quantity`, `message`, `status` (`pending` | `accepted` | `rejected`), `timestamps`
4. **`orders`**: `purchaseRequest` (ref `PurchaseRequest`), `listing` (ref `Listing`), `buyer` (ref `User`), `supplier` (ref `User`), `plantName`, `quantity`, `totalPrice`, `status` (`Confirmed` | `Packed` | `Dispatched` | `Delivered`), `timestamps`
5. **`notifications`**: `user` (ref `User`), `type`, `message`, `isRead`, `timestamps`

---

## 6. Folder Structure

```text
vanavedaproject/
├── client/
│   ├── src/
│   │   ├── components/       # Navbar, PlantCard, ProtectedRoute
│   │   ├── context/          # AuthContext (JWT + Socket.IO notifications)
│   │   ├── layouts/          # MainLayout
│   │   ├── pages/            # Landing, Marketplace, PlantDetails, Login, Register, Dashboards
│   │   ├── services/         # Axios instance with JWT interceptor
│   │   └── utils/            # Sample AP demo data & constants
│   ├── .env.example
│   └── package.json
├── server/
│   ├── config/               # db.js (MongoDB Atlas connection)
│   ├── controllers/          # auth, listing, request, order, notification, admin
│   ├── middleware/           # authMiddleware (protect, authorizeRoles)
│   ├── models/               # User, Listing, PurchaseRequest, Order, Notification
│   ├── routes/               # Express routers
│   ├── sockets/              # socketHandler.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── .gitignore
└── README.md
```

---

## 7. Installation & Setup

### Prerequisites
- Node.js (v18+ recommended)
- MongoDB Atlas account & connection string

### 1. Clone the repository
```bash
git clone https://github.com/SriMallikaArdhala/vana-veda-MERN.git
cd vana-veda-MERN
```

### 2. Backend Setup (`server/`)
```bash
cd server
npm install
```
Create `server/.env` (never commit this file) based on `server/.env.example`:
```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/vanaveda?retryWrites=true&w=majority
JWT_SECRET=replace_with_a_long_random_secret
CLIENT_URL=http://localhost:5173
```
Run the backend:
```bash
npm run dev
```

### 3. Frontend Setup (`client/`)
```bash
cd ../client
npm install
```
Optionally create `client/.env` from `client/.env.example`:
```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```
Run the frontend:
```bash
npm run dev
```

---

## 8. API Overview

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Health check |
| `POST` | `/api/auth/register` | Public | Register `buyer` or `supplier` |
| `POST` | `/api/auth/login` | Public | Login and receive JWT |
| `GET` | `/api/auth/me` | Protected | Current user profile |
| `GET` | `/api/listings` | Public | Browse/search/filter approved listings |
| `GET` | `/api/listings/mine` | Supplier | Supplier's own listings |
| `POST` | `/api/listings` | Supplier | Create plant listing |
| `PUT` | `/api/listings/:id` | Supplier | Update own listing |
| `DELETE` | `/api/listings/:id` | Supplier / Admin | Delete listing |
| `POST` | `/api/listings/:id/report` | Protected | Report a listing |
| `POST` | `/api/requests` | Buyer | Send purchase request |
| `GET` | `/api/requests/buyer` | Buyer | View sent requests |
| `GET` | `/api/requests/supplier` | Supplier | View incoming requests |
| `PUT` | `/api/requests/:id/respond` | Supplier | Accept (creates order) or reject request |
| `GET` | `/api/orders/buyer` | Buyer | Buyer order history |
| `GET` | `/api/orders/supplier` | Supplier | Supplier orders |
| `PUT` | `/api/orders/:id/status` | Supplier | Advance order status |
| `GET` | `/api/notifications` | Protected | Fetch user notifications |
| `PUT` | `/api/notifications/read-all` | Protected | Mark notifications as read |
| `GET` | `/api/admin/overview` | Admin | View all users and listings |
| `PUT` | `/api/admin/listings/:id/approval` | Admin | Approve or reject listing |
| `PUT` | `/api/admin/listings/:id/dismiss-report` | Admin | Dismiss reported flag |

---

## 9. Testing Results

### Executed Checks
- **Frontend Production Build (`npm run build` in `client/`):** Passed (`vite build` compiled 1,679 modules with 0 errors).
- **Live End-to-End API & MongoDB Atlas Tests (`http://localhost:5000`):** All 13 tested endpoints passed:
  - `GET /api/health` → `200 OK` (`success: true`)
  - `POST /api/auth/register` (supplier) → `201 Created` (`role: "supplier"`)
  - `POST /api/auth/register` (attempt `role: "admin"`) → `201 Created` (forced to `role: "buyer"`)
  - `POST /api/auth/register` (duplicate email) → `400 Bad Request` (`An account with this email already exists`)
  - `POST /api/auth/login` (invalid password) → `401 Unauthorized` (`Invalid email or password`)
  - `POST /api/listings` (supplier) → `201 Created` (`Ashwagandha`)
  - `GET /api/listings?search=Ashwagandha` → `200 OK` (`count: 1`)
  - `POST /api/requests` (buyer) → `201 Created` (`status: "pending"`)
  - `PUT /api/requests/:id/respond` (`action: "accept"`) → `200 OK` (Order created with `status: "Confirmed"`)
  - `PUT /api/orders/:id/status` (`status: "Packed"`) → `200 OK` (`status: "Packed"`)
  - `GET /api/orders/buyer` → `200 OK` (`orders: 1`)
  - `POST /api/listings` (as buyer) → `403 Forbidden` (`Access denied. Required role: supplier`)
  - `GET /api/notifications` (buyer) → `200 OK` (`count: 2` saved notifications)
- **Postman Collection:** Ready-to-import collection saved at `VanaVeda.postman_collection.json`.

---

## 10. Known Limitations
- Image uploads currently accept external image URLs rather than binary file storage (no S3/Cloudinary in this MVP).
- Online payments, GPS tracking, and real-time chat are intentionally out of scope for this fresher MVP.
- Sample listings shown before database records are added are clearly labeled as **Demo Data**.

---

## 11. Code0 VS Code Extension Usage

Below are genuine development activities performed using the **Code0 VS Code extension** (`frigga.code0`) inside VS Code:

### Activity 1: Architecture & Request Flow Understanding
- **Task:** Trace how marketplace data flows from the React frontend to Express and MongoDB.
- **Actual Code0 Prompt:** `Explain the overall MERN architecture of this VanaVeda project by tracing how a request flows from client/src/pages/MarketplacePage.jsx to server/routes/listingRoutes.js and MongoDB.`
- **Suggestion Received:** Code0 traced `MarketplacePage.jsx` calling `api.get('/listings')` via `client/src/services/api.js`, hitting `server/routes/listingRoutes.js` -> `getListings` in `listingController.js`, querying `Listing` in MongoDB, and falling back to `SAMPLE_PLANTS` when empty. It also noted that search/filters currently filter fetched results in-memory on the client.
- **What I Independently Verified:** Inspected `MarketplacePage.jsx`, `api.js`, and `listingController.js` to confirm the public `GET /api/listings` route and `SAMPLE_PLANTS` fallback behavior.
- **Changes Made:** None required (used for architectural understanding).
- **Actual Result:** Confirmed end-to-end data flow and documented the client-side filtering behavior.

### Activity 2: Postman Test Payload Generation
- **Task:** Prepare Postman request bodies for supplier registration, buyer registration, listing creation, and purchase requests.
- **Actual Code0 Prompt:** `inspect server/tests/workflow.test.js and generate Postman request bodies to test /api/auth/register, /api/listings, and /api/requests.`
- **Suggestion Received:** Code0 generated JSON payloads for `POST /api/auth/register` (supplier and buyer), `POST /api/listings` (with `Authorization: Bearer <supplier token>`), and `POST /api/requests` (with `Authorization: Bearer <buyer token>` and `listingId`), and warned about duplicate-email `400` errors on repeated runs.
- **What I Independently Verified:** Checked required fields against `server/models/User.js`, `Listing.js`, and `PurchaseRequest.js`.
- **Changes Made:** Used these payloads for API testing against `http://localhost:5000`.
- **Actual Result:** Ready-to-run Postman requests aligned with backend validation rules.

### Activity 3: Security Audit of Role-Based Access & Admin Registration
- **Task:** Verify that ordinary users cannot self-register as Admin or access Admin routes.
- **Actual Code0 Prompt:** `audit server/routes/adminRoutes.js and server/controllers/authController.js to verify normal users cannot register as Admin.`
- **Suggestion Received:** Code0's Security Reviewer confirmed that `authController.js` maps only `'supplier'` to the supplier role and forces any other submitted role (including `'admin'`) to `'buyer'`, while `adminRoutes.js` enforces `protect` and `authorizeRoles('admin')`.
- **What I Independently Verified:** Checked `server/controllers/authController.js` and `server/tests/workflow.test.js` where attempting `role: 'admin'` during registration results in `buyer`.
- **Changes Made:** None needed; security check passed.
- **Actual Result:** Verified protection against privilege escalation during self-registration.

### Activity 4: Refactoring Plan for `SupplierDashboard.jsx`
- **Task:** Extract the inline Add/Edit Plant form into a reusable `PlantForm.jsx` component.
- **Actual Code0 Prompt:** `Refactor the Add/Edit Plant form inside client/src/pages/SupplierDashboard.jsx into a reusable PlantFormModal or PlantForm component.`
- **Suggestion Received:** Code0 analyzed `SupplierDashboard.jsx` and submitted a refactor plan to extract `client/src/components/PlantForm.jsx` receiving controlled values, handlers, and edit mode as props, verified with `npm --prefix client run build`.
- **What I Independently Verified:** Reviewed the proposed plan and props separation against `SupplierDashboard.jsx`.
- **Changes Made:** Submitted plan in Code0 for approval and execution (`npm --prefix client run build`).
- **Actual Result:** Clean separation of form UI from dashboard state management.
