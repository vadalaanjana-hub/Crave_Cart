# CraveCart – Food Ordering System

A beginner-friendly food ordering project built with **React + Vite**, **Node.js**, and **Express.js**.

> No MongoDB is used. The backend stores data in local JSON files (`backend/data`). Express REST APIs still perform Create, Read, Update and Delete operations. This is file-based persistence, not a database, and is suitable for learning/local demos.

## Features
- Browse and search food items; filter by category
- Admin-style menu CRUD: add, view, edit and delete food items
- Add/remove items and change quantities in the cart
- Place orders and view order history
- Update order status and delete orders
- Responsive CSS layout

## Requirements
- Node.js 18+ and npm

## Run the backend
```bash
cd backend
npm install
npm run dev
```
Backend: http://localhost:5000

## Run the frontend (new terminal)
```bash
cd frontend
npm install
npm run dev
```
Open the Vite URL shown in the terminal (usually http://localhost:5173).

## Project structure
```text
CraveCart_MERN/
├── backend/
│   ├── data/                 # JSON files act as local file storage
│   │   ├── menu.json
│   │   └── orders.json
│   ├── routes/
│   │   ├── menuRoutes.js
│   │   └── orderRoutes.js
│   ├── utils/
│   │   └── fileStore.js
│   ├── server.js
│   └── package.json
└── frontend/
    ├── src/
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── style.css
    ├── index.html
    ├── package.json
    └── vite.config.js
```

## API endpoints
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/menu` | Read all food items |
| GET | `/api/menu/:id` | Read one item |
| POST | `/api/menu` | Create a food item |
| PUT | `/api/menu/:id` | Update a food item |
| DELETE | `/api/menu/:id` | Delete a food item |
| GET | `/api/orders` | Read all orders |
| GET | `/api/orders/:id` | Read one order |
| POST | `/api/orders` | Create/place an order |
| PATCH | `/api/orders/:id/status` | Update order status |
| DELETE | `/api/orders/:id` | Delete an order |

Menu and order data is saved in JSON files. Keep the backend running while using the frontend.
