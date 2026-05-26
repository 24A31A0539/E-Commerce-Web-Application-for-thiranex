# NovaMart - Full-Stack E-Commerce Web Application

NovaMart is a complete, production-ready, full-stack E-Commerce platform with user authentication, product catalogs, cart flows with mock payment validation, interactive shipment tracking timelines, and a fully equipped administrative panel.

---

## 🚀 Key Features

*   **Authentication & Authorization:** Complete registration, login, logout, password recovery simulation, JWT storage, persistent session, and role-based routing (Admin/User).
*   **Product Catalog:** Sorting (price, newest, ratings), search keyword querying, sidebar category filtering, price bounds slider, stock status flags, and product details image galleries.
*   **Customer Reviews:** Add/read reviews with dynamic average rating score calculation.
*   **Shopping Cart:** Persistent shopping cart (synchronized with MongoDB for users and cached in LocalStorage for guests).
*   **Stepped Checkout:** Shipping address validator, simulated credit-card mock payments, order summaries, and success screens.
*   **Shipment Tracking:** Interactive vertical tracking progress timeline (Pending, Processing, Shipped, Delivered, Cancelled) with custom status notes.
*   **Administrative Dashboard:** Overview KPI charts (total revenue, clients, products list, orders count), category sales visual progress bars, recent transactions feeds, catalog CRUD (Add/Edit/Delete products via Modals), order processing controls, and user role upgrades.
*   **Visual Excellence:** Premium dark/light themes, smooth transitions, mobile responsiveness, layout grids, loading skeletons, and interactive indicators.

---

## 🛠️ Technology Stack

*   **Frontend:** React.js, Vite, Tailwind CSS, React Router DOM, Axios, Context API, Lucide Icons, React Hot Toast.
*   **Backend:** Node.js, Express.js, JWT, Bcrypt.js, Mongoose.
*   **Database:** MongoDB Atlas / Local MongoDB.

---

## 📁 Project Structure

```text
E-commerce webapplication/
├── client/                 # React Frontend
│   ├── public/             # Static Assets
│   ├── src/
│   │   ├── components/     # Reusable Layout Components
│   │   ├── context/        # Theme, Auth, and Cart State Contexts
│   │   ├── pages/          # Home, Catalog, Checkout, and Admin Views
│   │   ├── services/       # Axios Configured API Client
│   │   ├── App.jsx         # App Routing Setup
│   │   ├── index.css       # Stylesheets (Tailwind Directives)
│   │   └── main.jsx        # App Bootloader
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.js
│
└── server/                 # Express Backend
    ├── config/             # DB Connection Config
    ├── controllers/        # Auth, Product, Cart, and Order Controllers
    ├── middleware/         # JWT Verification & Global Error Handlers
    ├── models/             # Mongoose Schemas (User, Product, Order, Cart)
    ├── routes/             # Express Route Registrations
    ├── utils/              # Token Generator & DB Seed Script
    ├── .env                # App Secret Configurations
    ├── server.js           # Server Core Setup
    └── package.json
```

---

## ⚙️ Setup & Installation Instructions

### Prerequisites
*   Node.js (v16+ recommended)
*   MongoDB local instance running (`mongodb://localhost:27017`) or a MongoDB Atlas connection string.

---

### Step 1: Database Seeding & Server Configuration
1.  Navigate to the backend server directory:
    ```bash
    cd server
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Configure your environmental configurations by copying `.env.example` to `.env`:
    ```bash
    cp .env.example .env
    ```
    *Open the created `.env` file and adjust properties if needed:*
    ```env
    PORT=5000
    MONGO_URI=mongodb://localhost:27017/novamart
    JWT_SECRET=novamartsupersecretkey
    NODE_ENV=development
    ```
4.  Seed sample products and credentials:
    ```bash
    npm run seeder
    ```
    *This populates MongoDB with dummy users (admin and standard customer accounts) and 8 premium mock products.*

---

### Step 2: Client Configuration
1.  Open a new terminal window and navigate to the frontend directory:
    ```bash
    cd client
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Set up environment parameters by copying `.env.example` to `.env`:
    ```bash
    cp .env.example .env
    ```
    *The created `.env` file points to the local backend server port:*
    ```env
    VITE_API_URL=http://localhost:5000/api
    ```

---

## 🏃 Running the Application

To run both services in local development mode:

1.  **Start Express Server (backend):**
    ```bash
    cd server
    npm start
    ```
    *Terminal output: `Server running in development mode on port 5000` & `MongoDB Connected: localhost`*

2.  **Start Vite Dev Server (frontend):**
    ```bash
    cd client
    npm run dev
    ```
    *Terminal output: `  ➜  Local:   http://localhost:5173/`*

Open `http://localhost:5173/` in your browser.

---

## 🔑 Seeder Logins (Default Credentials)

For testing purposes, seed files generate these accounts:

*   **Administrator Account:**
    *   **Email:** `admin@novamart.com`
    *   **Password:** `admin123`
    *   *(Accesses product CRUD modals, client lists, and status monitors)*
*   **Standard Customer Account:**
    *   **Email:** `user@novamart.com`
    *   **Password:** `user123`
    *   *(Accesses wishlist, shopping cart, checkouts, review forms, and tracking feeds)*

---

## 📡 REST API Documentation

| Endpoint | Method | Access | Description |
| :--- | :--- | :--- | :--- |
| **Authentication & Profile** | | | |
| `/api/auth/register` | `POST` | Public | Registers a new user and configures a cart. |
| `/api/auth/login` | `POST` | Public | Authenticates credentials and returns a JWT. |
| `/api/auth/forgot-password` | `POST` | Public | Triggers simulated password recovery message. |
| `/api/auth/profile` | `GET` | Private | Fetches profile and wishlist details of logged-in user. |
| `/api/auth/wishlist` | `POST` | Private | Toggles item inclusion in customer's wishlist. |
| **Catalog & Products** | | | |
| `/api/products` | `GET` | Public | Fetches catalog products matching query params. |
| `/api/products/:id` | `GET` | Public | Fetches product details and similar related items. |
| `/api/products` | `POST` | Admin | Inserts a new product into the database. |
| `/api/products/:id` | `PUT` | Admin | Modifies fields of a product item. |
| `/api/products/:id` | `DELETE`| Admin | Deletes product item. |
| `/api/products/:id/reviews` | `POST` | Private | Submits a customer review for a product. |
| **Shopping Cart** | | | |
| `/api/cart` | `GET` | Private | Fetches logged in user's synchronized cart. |
| `/api/cart` | `POST` | Private | Adds or increments product quantity in cart. |
| `/api/cart` | `PUT` | Private | Modifies custom quantity for a product in cart. |
| `/api/cart/:productId` | `DELETE`| Private | Removes specific item from checkout cart. |
| `/api/cart/clear` | `POST` | Private | Empties shopping cart. |
| **Checkout & Orders** | | | |
| `/api/orders` | `POST` | Private | Submits checkout items and decrements stock. |
| `/api/orders/myorders` | `GET` | Private | Lists all past orders of logged-in customer. |
| `/api/orders/:id` | `GET` | Private | Fetches tracking details of specific order. |
| `/api/orders` | `GET` | Admin | Lists all client orders in system. |
| `/api/orders/:id/status`| `PUT` | Admin | Updates status and appends tracking comments. |
| `/api/orders/:id` | `DELETE`| Admin | Removes order record. |
| `/api/orders/stats/dashboard`| `GET`| Admin | Aggregates analytical KPI metrics and metrics charts. |
| **Admin User Management** | | | |
| `/api/admin/users` | `GET` | Admin | Lists all user accounts (excluding passwords). |
| `/api/admin/users/:id/role` | `PUT` | Admin | Changes user role (Admin/User). |
| `/api/admin/users/:id` | `DELETE`| Admin | Terminated user profile and their cart. |

---

## 🚀 Production Deployment Checklist

*   **Database:** Migrate local connections to MongoDB Atlas and provide the Atlas URI under the `MONGO_URI` environmental variable on your hosting provider.
*   **Secrets:** Replace the mock `JWT_SECRET` key with a strong generated hexadecimal key.
*   **Vite API Base URL:** Compile the frontend assets with `VITE_API_URL` environment variables pointing to your hosted Express API domain.
*   **Node Environment:** Switch `NODE_ENV` to `production` to hide detailed server error trace logs.
