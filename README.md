# QuantumTech | E-Commerce Catalog (Vanilla JS Single Page App)

A high-performance, zero-dependency, modular Single Page Application (SPA) showcasing a premium hardware catalog with advanced client-side search, filtering, pagination, routing, a persistent shopping cart, and custom light/dark styling.

## 🚀 Features

- **104 Unique Products:** Deterministically generated on the fly across 8 categories (Laptops, Smartphones, Tablets, Accessories, Peripherals, Monitors, Headphones, Cameras).
- **Advanced Filtering & Search:** Real-time search, price range filtering ($0 - $2000), rating filters (stars), category tabs, and sorting options (price, rating, alphabetical).
- **Client-Side Routing:** Custom hash router (`#/`, `#/product/:id`, `#/cart`) enabling page routing and bookmarkable links without server reloads.
- **Persistent Shopping Cart:** Fully functional cart supporting item addition, quantity adjustments (capped at stock limits), and removals. All state is persisted using browser `localStorage`.
- **Premium UX Design:** Dark mode support, skeleton loader screens, responsive design (desktop to smartphone screens), glassmorphic elements, and smooth transition animations.

---

## 📂 Project Architecture

```
├── index.html                    # Main HTML shell (injected views and modals)
├── css/
│   └── style.css                 # Custom design system stylesheet (~1,000 lines)
├── js/
│   ├── app.js                   # Main application bootstrap entry point
│   └── modules/
│       ├── products.js          # Product data generator and querying engine
│       ├── cart.js              # Shopping cart storage manager and actions
│       ├── filters.js           # Filtering state coordinator
│       ├── router.js            # Hash-based client-side router
│       └── ui.js                # DOM renderer, layout templates, and event bindings
├── netlify.toml                  # Redirects for Netlify deployments
├── vercel.json                   # Rewrite configurations for Vercel deployments
└── package.json                  # Node metadata and start script
```

### Module Communication Pattern
The codebase utilizes a decoupled, event-driven pattern using native **Custom Events**. Instead of components directly referencing and calling each other's rendering logic, modules broadcast events when their state modifies, allowing the UI module to react:
- `cart:updated`: Dispatched when items are added, quantities change, or items are removed.
- `filters:changed`: Dispatched when the search, category, rating, or price ranges are updated.
- `route:changed`: Dispatched when the browser URL hash changes.

---

## 🛠️ Getting Started

### Prerequisites
You need a way to serve static files. If you have Node.js installed, you can use the built-in start script. Alternatively, you can use any static server (like Python's `http.server`, Live Server extension in VS Code, etc.).

### Option 1: Running with Node.js
Initialize dependencies (none required) and run the local server:
```bash
npm install
npm start
```
This runs a local development server at `http://localhost:3000` (or similar).

### Option 2: Running with Python
Run the server in the root of the project:
```bash
python3 -m http.server 8000
```
Then visit `http://localhost:8000` in your web browser.

---

## ⚡ Deployment

The repository is pre-configured for instant deployment on Netlify or Vercel:
- **Netlify:** Ready-to-go with rewrite configurations in `netlify.toml`.
- **Vercel:** Works out-of-the-box with configurations defined in `vercel.json`.
