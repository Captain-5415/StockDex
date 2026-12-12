# StockDex – MERN Inventory Management System

**Every Product. Every Detail. One Dex.**

StockDex is a full-stack inventory management application built using the MERN stack (MongoDB, Express.js, React.js, and Node.js). It helps businesses manage products, categories, inventory levels, stock movements, vendors, procurement, sales orders, and dispatch operations through a centralized dashboard.

The application provides role-based access, inventory tracking, stock validation, and operational visibility through a modern web interface.


---

## Table of Contents

1. [Project Features](#1-project-features)
2. [Technologies Used](#2-technologies-used)
3. [Application Architecture](#3-application-architecture)
4. [Project Structure](#4-project-structure)
5. [Setup and Installation](#5-setup-and-installation)
6. [Running the Application](#6-running-the-application)
7. [Screenshots and Demonstration](#7-screenshots-and-demonstration)
8. [AI Development Experience – Code0](#8-ai-development-experience--code0)
9. [Key Learning Outcomes](#9-key-learning-outcomes)
10. [Future Enhancements](#10-future-enhancements)

---

## 1. Project Features

### Authentication & User Management
- User registration and login.
- JWT-based authentication.
- Protected application routes.
- Role-based access control (Admin, Manager, Staff).
- User approval and account status management.
- Profile page displaying authenticated user information.

### Dashboard
- Total products and categories.
- Total inventory quantity.
- Low-stock and out-of-stock indicators.
- Vendor and sales order statistics.
- Pending purchase orders and dispatches.
- Recent stock movement activity.

### Product & Category Management
- Create, view, update, and manage products.
- Organize products into categories.
- Maintain product SKU and unit information.
- Manage product availability.

### Inventory Management
- Centralized inventory tracking.
- Stock quantity monitoring.
- Low-stock and out-of-stock identification.
- Inventory adjustments.

### Stock Movement Management
- Stock-in operations.
- Stock-out operations.
- Stock adjustments.
- Product returns.
- Damaged stock recording.
- Quantity validation based on product units.

### Vendor Management
- Create and manage vendors.
- Maintain vendor information.
- View vendor details.

### Procurement Management
- Create purchase orders.
- Update purchase order status.
- Receive purchased products.
- Automatically update inventory when items are received.

### Sales Order Management
- Create and manage sales orders.
- Confirm sales orders.
- Validate available inventory.
- Support order fulfilment workflows.

### Dispatch Management
- Manage dispatch operations.
- Dispatch full or partial quantities.
- Validate available stock.
- Track dispatch status.

---

## 2. Technologies Used

| Category | Technologies |
|---|---|
| Frontend | React.js, Vite |
| Styling | Tailwind CSS |
| Routing | React Router DOM |
| HTTP Client | Axios |
| Icons | Lucide React |
| Charts | Recharts |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas |
| ODM | Mongoose |
| Authentication | JSON Web Token (JWT) |
| Password Security | bcryptjs |
| API Testing | Postman |
| Version Control | Git, GitHub |
| AI Development Assistance | Code0 VS Code Extension |

---

## 3. Application Architecture

StockDex follows a client-server architecture using the MERN stack.

```text
                 STOCKDEX APPLICATION
                         |
             +-----------+-----------+
             |                       |
        React Frontend          Express Backend
             |                       |
        React Router             REST APIs
             |                       |
        Components               Controllers
             |                       |
        Services                 Models
             |                       |
           Axios                 Mongoose
             |                       |
             +---------- API --------+
                         |
                   MongoDB Atlas
```

### Frontend
The React application provides the user interface, navigation, authentication context, dashboards, and inventory management modules.

### Backend
The Express.js application exposes REST APIs and handles authentication, authorization, validation, and inventory business logic.

### Database
MongoDB Atlas stores application data using Mongoose schemas and models.

### Authentication Flow
1. Users log in with their credentials.
2. The backend validates the credentials.
3. A JWT token is generated.
4. The frontend stores the token in session storage.
5. Protected API requests include the authentication token.
6. Backend middleware validates the token and user permissions.

---

## 4. Project Structure

```text
StockDex/
│
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── categories/
│   │   │   ├── common/
│   │   │   ├── dashboard/
│   │   │   ├── dispatch/
│   │   │   ├── inventory/
│   │   │   ├── layout/
│   │   │   ├── procurement/
│   │   │   ├── products/
│   │   │   ├── salesOrders/
│   │   │   ├── stockMovements/
│   │   │   ├── users/
│   │   │   └── vendors/
│   │   │
│   │   ├── context/
│   │   ├── pages/
│   │   ├── routes/
│   │   ├── services/
│   │   └── App.jsx
│   │
│   └── package.json
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   ├── server.js
│   └── package.json
│
├── docs/
├── screenshots/
└── README.md
```

---

## 5. Setup and Installation

### Prerequisites

Install the following before running the application:

- Node.js
- npm
- MongoDB Atlas account
- Git
- Visual Studio Code (recommended)

### Step 1: Clone the Repository

```bash
git clone https://github.com/Captain-5415/StockDex.git
```

```bash
cd StockDex
```

### Step 2: Configure the Backend

```bash
cd server
npm install
```

Create a `.env` file inside the `server` directory.

Configure the environment variables using the names expected by the backend:

```env
PORT=5000
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_secure_jwt_secret
```

Replace the example values with your own credentials. Never commit your `.env` file or expose database credentials.

### Step 3: Configure the Frontend

Open another terminal:

```bash
cd StockDex/client
npm install
```

Configure the frontend API base URL if required by your `client/src/services/api.js` configuration.

---

## 6. Running the Application

Start the backend:

```bash
cd server
npm run dev
```

The backend runs on:

```text
http://localhost:5000
```

Start the frontend in a separate terminal:

```bash
cd client
npm run dev
```

Vite displays the frontend URL in the terminal, typically:

```text
http://localhost:5173
```

Open the displayed frontend URL in your browser.

### Frontend Quality Checks

Run ESLint:

```bash
cd client
npm run lint
```

Create a production build:

```bash
npm run build
```

---

## 7. Screenshots and Demonstration

Application screenshots are maintained in the `screenshots/` directory.

Add your actual application screenshots using the following suggested filenames:

| Screenshot | Description |
|---|---|
| `dashboard.png` | Main dashboard |
| `login.png` | Login page |
| `register.png` | Register page |
| `products.png` | Product management |
| `categories.png` | Category management |
| `inventory.png` | Inventory overview |
| `stock-movements.png` | Stock movement operations |
| `vendors.png` | Vendor management |
| `procurement.png` | Procurement management |
| `sales-orders.png` | Sales order management |
| `dispatch.png` | Dispatch management |
| `profile.png` | User profile |
| `user-management.png` | User management |


### Dashboard Preview

![StockDex Dashboard](screenshots/dashboard.png)


### User Management Preview

![StockDex User Management](screenshots/user-management.png)


### Project Demonstration

- GitHub Repository: https://github.com/Captain-5415/StockDex
- Live Application: Not deployed yet.
<!-- - Demo Video: Add your demonstration video link here after uploading it. -->

---

## 8. AI Development Experience – Code0

Code0, a VS Code extension, was used as an AI development assistant during the StockDex development process.

It helped with code analysis, identifying potential issues, reviewing implementation quality, and understanding areas that required improvement.

AI assistance was used as a development aid, while implementation decisions and verification remained part of the development workflow.

### Specific Development Activities Using Code0

**1. Backend Code Review and Architecture Analysis**

- Used Code0 to review backend modules and identify potential implementation issues.
- Examined controller logic, models, and API workflows.
- Reviewed the overall backend structure.

**2. Admin Account Protection**

- Used Code0's code review findings to identify a potential race condition in concurrent admin account deactivation or deletion.
- Reviewed the proposed transaction-based protection.
- Verified the updated backend code.

**3. Product Creation and Inventory Consistency**

- Reviewed the product creation workflow.
- Identified a potential consistency issue when product creation succeeded but inventory initialization failed.
- Implemented a transaction-based approach to keep both operations consistent.

**4. Inventory Quantity Validation**

- Reviewed quantity validation across stock movements, sales orders, dispatches, and inventory adjustments.
- Identified inconsistent handling of whole-number and fractional quantities.
- Improved validation based on product measurement units.

**5. Procurement Workflow Review**

- Reviewed the purchase order details and receiving workflow.
- Identified a stale-data issue when purchase order details failed to load.
- Updated the frontend workflow to prevent opening the receiving modal with outdated order information.

### Independent Verification

AI-generated suggestions were not treated as automatically correct.

The implementation was independently checked through:

- Reviewing modified source code.
- Running Node.js syntax checks on updated backend files.
- Running ESLint on frontend components.
- Running the Vite production build.
- Starting the backend and verifying its MongoDB Atlas connection.
- Testing application workflows through the browser and Postman.

**Outcome:** Code0 helped identify potential bugs and improve code quality. The development process combined AI-assisted analysis with manual code review, implementation, and verification.

---

## 9. Key Learning Outcomes

Through this project, I gained practical experience in:

- Developing a full-stack MERN application.
- Designing RESTful APIs.
- Implementing JWT authentication and role-based authorization.
- Integrating MongoDB Atlas with Mongoose.
- Building reusable React components.
- Managing frontend application state.
- Implementing inventory and procurement business workflows.
- Handling stock validation and database transactions.
- Testing APIs using Postman.
- Using AI development tools responsibly.

---

## 10. Future Enhancements

- Advanced inventory analytics.
- Exportable inventory and sales reports.
- Barcode and QR code integration.
- Email notifications.
- Multi-warehouse inventory management.
- Automated report generation.

---

## 11. Author

**Goriparthi Gangadhar Gowtham**

- GitHub: https://github.com/Captain-5415
- LinkedIn: https://www.linkedin.com/in/gangadhar-gowtham-goriparthi/

---

## License

This project was developed as part of a software development assessment.

