# AuraCart — Simple E-commerce Store (`CodeAlpha_EcommerceStore`)

Full-stack e-commerce web application built by **Debjani Pal** ([@Paldebjani542](https://github.com/Paldebjani542)) as **Task 1** for the **CodeAlpha Full Stack Development Internship**.

## Features
- **Product Listings & Filtering:** Category filter pills, real-time keyword search, and sorting (price & rating).
- **Product Details Page:** Dedicated product view with specifications, discount percentage, stock count, quantity selector, and related products.
- **Shopping Cart:** Add/remove items, update quantities with stock checks, free-shipping threshold calculation, and persistent cart state.
- **User Registration & Login:** Secure authentication powered by `bcryptjs` password hashing and `JWT` sessions.
- **Order Processing & Order History:** Authenticated checkout flow that validates stock, decrements inventory, persists orders & order items in SQLite, and displays order history.

## Tech Stack
- **Frontend:** HTML5, CSS3, Vanilla JavaScript
- **Backend:** Node.js, Express.js
- **Database:** SQLite (`sql.js` with persistent `db/ecommerce.sqlite` file)
- **Authentication:** JSON Web Tokens (`jsonwebtoken`) & `bcryptjs`

## Project Structure
```text
CodeAlpha_EcommerceStore/
├── db/
│   └── database.js          # SQLite schema initialization & seed data
├── middleware/
│   └── auth.js              # JWT authentication middleware
├── routes/
│   ├── auth.js              # Register, Login, Current User APIs
│   ├── products.js          # Product listing, filtering & details APIs
│   └── orders.js            # Order creation & order history APIs
├── public/
│   ├── css/style.css        # Responsive UI styles
│   ├── images/              # Product illustrations (SVG)
│   ├── js/                  # Modular frontend scripts
│   ├── index.html           # Storefront & product grid
│   ├── product.html         # Product details page
│   ├── cart.html            # Cart & checkout page
│   ├── auth.html            # Login & registration page
│   └── orders.html          # Order history page
├── package.json
└── server.js                # Express server entry point
```

## API Endpoints
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Register a new user |
| `POST` | `/api/auth/login` | Authenticate user and return JWT |
| `GET` | `/api/auth/me` | Fetch logged-in user profile |
| `GET` | `/api/products` | List products (`?category=&search=&sort=`) |
| `GET` | `/api/products/:id` | Get single product and related items |
| `POST` | `/api/orders` | Place a new order (Protected) |
| `GET` | `/api/orders/my` | Get authenticated user's order history (Protected) |

## Getting Started
1. Clone the repository:
   ```bash
   git clone https://github.com/Paldebjani542/CodeAlpha_EcommerceStore.git
   cd CodeAlpha_EcommerceStore
   ```
2. Install dependencies (Node.js v18+ recommended):
   ```bash
   npm install
   ```
3. Start the server:
   ```bash
   npm start
   ```
4. Open `http://localhost:3000` in your browser.
5. **Demo Credentials:** `debjani@example.com` / `password123` (or create a new account).

## Author
**Debjani Pal** — Full Stack Development Intern at **CodeAlpha**  
GitHub: [@Paldebjani542](https://github.com/Paldebjani542)
