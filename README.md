# ShopEase – Smart Product Catalogue

A clean, modern, and responsive e-commerce product catalogue built with **HTML5**, **CSS3**, and **Vanilla JavaScript (ES6+)**. Users can browse products loaded dynamically from JSON, search in real time, filter by category, sort by price or rating, and manage a persistent shopping cart backed by `localStorage`.

---

## Features

- **Dynamic Product Catalogue**: Loads 13 products from `products.json` using `fetch()`, with automatic image fallbacks.
- **Live Search**: Case-insensitive, instant filtering by product name as you type.
- **Category Filtering**: Filter products across *All Categories*, *Electronics*, *Fashion*, *Home & Living*, and *Accessories*.
- **Sorting**: Sort by *Default*, *Price: Low to High*, *Price: High to Low*, and *Highest Rated*.
- **Combined Controls**: Search, category filter, and sorting work together seamlessly without interfering with each other.
- **Interactive Shopping Cart**:
  - Slide-over cart drawer with live item-count badge in the navbar.
  - Prevents duplicate entries by incrementing quantity.
  - Plus (`+`) and minus (`-`) quantity controls, item removal, and **Clear Cart**.
  - Dynamic per-item subtotals and grand total in Indian Rupees (`₹`).
  - Toast notifications for cart actions and clear empty-state messages.
- **LocalStorage Persistence**: Automatically saves and restores the cart across page refreshes.
- **Responsive & Accessible**: 4-column desktop grid, 2-column tablet grid, 1-column mobile grid, semantic HTML, and keyboard-friendly controls.

---

## Technologies Used

- **HTML5** (Semantic markup)
- **CSS3** (CSS Grid, Flexbox, Custom Properties, Responsive Media Queries)
- **Vanilla JavaScript (ES6+)** (`fetch()`, `localStorage`, DOM manipulation)
- **JSON** (`products.json` data store)

---

## Folder Structure

```text
ShopEase/
│
├── index.html      # Main HTML structure and cart drawer
├── style.css       # Responsive styling and animations
├── script.js       # Catalogue, search/filter/sort, and cart logic
├── products.json   # Product catalogue data (13 items)
└── README.md       # Project documentation
```

---

## Running Locally

Because `script.js` uses `fetch("products.json")`, you should serve the project over a local HTTP server (opening `index.html` directly via `file://` may be blocked by browser CORS policies).

### Option 1: VS Code Live Server
1. Open the `ShopEase/` folder in VS Code.
2. Install the **Live Server** extension.
3. Right-click `index.html` and select **Open with Live Server**.

### Option 2: Python HTTP Server
```bash
cd ShopEase
python -m http.server 8000
```
Then open `http://localhost:8000` in your browser.

---

## How to Use

- **Search**: Type any product name in the search bar to filter results immediately.
- **Filter**: Choose a category from the category dropdown to narrow down products.
- **Sort**: Use the sort dropdown to order products by price or rating.
- **Cart**: Click **Add to Cart** on any product card. Click the **Cart** button in the top-right navbar to open the cart drawer, adjust quantities (`+` / `-`), remove items, or clear the cart.

---

## Screenshots

- *Desktop Catalogue View*: `![Desktop View](assets/screenshot-desktop.png)` *(placeholder)*
- *Shopping Cart Drawer*: `![Cart Drawer](assets/screenshot-cart.png)` *(placeholder)*
- *Mobile Responsive View*: `![Mobile View](assets/screenshot-mobile.png)` *(placeholder)*

---

## Links

- **GitHub Repository**: `https://github.com/<your-username>/shopease-product-catalogue` *(placeholder)*
- **Live Website**: `https://<your-username>.github.io/shopease-product-catalogue/` *(placeholder)*

---

## Deploying to GitHub Pages

1. Push the contents of the `ShopEase/` folder to a GitHub repository.
2. Go to your repository on GitHub and open **Settings** → **Pages**.
3. Under **Build and deployment**, select **Deploy from a branch**.
4. Choose the `main` branch and `/ (root)` folder, then click **Save**.
5. Wait a minute for GitHub Pages to build, then visit your live URL.
