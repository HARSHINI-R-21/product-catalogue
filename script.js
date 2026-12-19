// ============================================================================
// ShopEase – Smart Product Catalogue
// Beginner-friendly Vanilla JavaScript (ES6+)
// ============================================================================

const CART_STORAGE_KEY = "shopease_cart_v1";
const FALLBACK_IMAGE =
  "https://via.placeholder.com/600x450/eef2ff/4f46e5?text=ShopEase+Product";

// Application state
let allProducts = [];
let cart = [];

// DOM Elements
const productGrid = document.getElementById("product-grid");
const emptyState = document.getElementById("empty-state");
const resultsCount = document.getElementById("results-count");
const searchInput = document.getElementById("search-input");
const categoryFilter = document.getElementById("category-filter");
const sortSelect = document.getElementById("sort-select");

const cartToggleBtn = document.getElementById("cart-toggle-btn");
const cartCloseBtn = document.getElementById("cart-close-btn");
const cartDrawer = document.getElementById("cart-drawer");
const cartOverlay = document.getElementById("cart-overlay");
const cartBadge = document.getElementById("cart-badge");
const cartItemsContainer = document.getElementById("cart-items");
const cartEmptyState = document.getElementById("cart-empty");
const cartFooter = document.getElementById("cart-footer");
const cartTotalEl = document.getElementById("cart-total");
const clearCartBtn = document.getElementById("clear-cart-btn");
const toastContainer = document.getElementById("toast-container");

// Format price in Indian Rupees (₹)
function formatPrice(amount) {
  return "₹" + Number(amount).toLocaleString("en-IN");
}

// Show a brief toast notification
function showToast(message, type = "success") {
  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  toastContainer.appendChild(toast);

  setTimeout(() => {
    toast.remove();
  }, 2600);
}

// ============================================================================
// Product Loading, Filtering, Searching & Sorting
// ============================================================================

/**
 * Fetch products from products.json and render the catalogue.
 */
async function loadProducts() {
  try {
    const response = await fetch("products.json");
    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }
    const data = await response.json();
    allProducts = Array.isArray(data) ? data : [];
    applyFilters();
  } catch (error) {
    console.error("Failed to load products:", error);
    productGrid.innerHTML = "";
    emptyState.classList.remove("hidden");
    emptyState.querySelector("h3").textContent =
      "Unable to load products. Please run the site using a local server.";
  }
}

/**
 * Render an array of products into the product grid.
 */
function displayProducts(products) {
  productGrid.innerHTML = "";

  if (products.length === 0) {
    emptyState.classList.remove("hidden");
    resultsCount.textContent = "0 products shown";
    return;
  }

  emptyState.classList.add("hidden");
  resultsCount.textContent = `Showing ${products.length} ${
    products.length === 1 ? "product" : "products"
  }`;

  const fragment = document.createDocumentFragment();

  products.forEach((product) => {
    const card = document.createElement("article");
    card.className = "product-card";

    card.innerHTML = `
      <div class="product-image-wrap">
        <img
          src="${product.image}"
          alt="${product.name}"
          class="product-image"
          loading="lazy"
        />
      </div>
      <div class="product-body">
        <span class="product-category">${product.category}</span>
        <h3 class="product-title">${product.name}</h3>
        <div class="product-meta">
          <span class="product-price">${formatPrice(product.price)}</span>
          <span class="product-rating" aria-label="Rated ${product.rating} out of 5">
            <span class="star" aria-hidden="true">★</span>
            ${product.rating.toFixed(1)}
          </span>
        </div>
        <button
          type="button"
          class="btn btn-primary add-to-cart-btn"
          data-id="${product.id}"
        >
          Add to Cart
        </button>
      </div>
    `;

    // Fallback image if external URL fails to load
    const img = card.querySelector(".product-image");
    img.addEventListener("error", () => {
      if (img.src !== FALLBACK_IMAGE) {
        img.src = FALLBACK_IMAGE;
      }
    });

    // Add to Cart button listener
    const addBtn = card.querySelector(".add-to-cart-btn");
    addBtn.addEventListener("click", () => addToCart(product.id));

    fragment.appendChild(card);
  });

  productGrid.appendChild(fragment);
}

/**
 * Filter products by search query (case-insensitive).
 */
function searchProducts(products, query) {
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) return products;
  return products.filter((product) =>
    product.name.toLowerCase().includes(trimmed)
  );
}

/**
 * Filter products by selected category.
 */
function filterProducts(products, category) {
  if (category === "All") return products;
  return products.filter((product) => product.category === category);
}

/**
 * Sort products based on the selected sort option.
 */
function sortProducts(products, sortBy) {
  const copy = [...products];
  if (sortBy === "price-asc") {
    return copy.sort((a, b) => a.price - b.price);
  }
  if (sortBy === "price-desc") {
    return copy.sort((a, b) => b.price - a.price);
  }
  if (sortBy === "rating-desc") {
    return copy.sort((a, b) => b.rating - a.rating);
  }
  return copy;
}

/**
 * Apply search, category filter, and sorting together without interference.
 */
function applyFilters() {
  const query = searchInput.value;
  const category = categoryFilter.value;
  const sortBy = sortSelect.value;

  let result = searchProducts(allProducts, query);
  result = filterProducts(result, category);
  result = sortProducts(result, sortBy);

  displayProducts(result);
}

// ============================================================================
// Shopping Cart & LocalStorage
// ============================================================================

/**
 * Save current cart array to LocalStorage.
 */
function saveCart() {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  } catch (error) {
    console.error("Failed to save cart to LocalStorage:", error);
  }
}

/**
 * Load cart safely from LocalStorage.
 */
function loadCart() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) {
      cart = [];
      return;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      cart = parsed.filter(
        (item) =>
          item &&
          typeof item.id === "number" &&
          typeof item.quantity === "number" &&
          item.quantity > 0
      );
    } else {
      cart = [];
    }
  } catch (error) {
    console.warn("Invalid cart data in LocalStorage, resetting cart.");
    cart = [];
  }
}

/**
 * Add a product to the cart or increment its quantity if already present.
 */
function addToCart(productId) {
  const product = allProducts.find((p) => p.id === productId);
  if (!product) return;

  const existingItem = cart.find((item) => item.id === productId);
  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      quantity: 1,
    });
  }

  saveCart();
  updateCartUI();
  showToast(`Added "${product.name}" to cart`, "success");
}

/**
 * Update the quantity of a cart item by a delta (+1 or -1).
 */
function updateQuantity(productId, delta) {
  const item = cart.find((entry) => entry.id === productId);
  if (!item) return;

  item.quantity += delta;

  if (item.quantity <= 0) {
    removeFromCart(productId);
    return;
  }

  saveCart();
  updateCartUI();
}

/**
 * Remove a product completely from the cart.
 */
function removeFromCart(productId) {
  const removed = cart.find((item) => item.id === productId);
  cart = cart.filter((item) => item.id !== productId);
  saveCart();
  updateCartUI();

  if (removed) {
    showToast(`Removed "${removed.name}" from cart`, "info");
  }
}

/**
 * Clear all items from the cart.
 */
function clearCart() {
  if (cart.length === 0) return;
  cart = [];
  saveCart();
  updateCartUI();
  showToast("Cart cleared", "info");
}

/**
 * Calculate the grand total price of all items in the cart.
 */
function calculateTotal() {
  return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

/**
 * Update the cart badge, cart items list, empty state, and grand total.
 */
function updateCartUI() {
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  cartBadge.textContent = totalItems;

  cartItemsContainer.innerHTML = "";

  if (cart.length === 0) {
    cartEmptyState.classList.remove("hidden");
    cartFooter.classList.add("hidden");
    cartTotalEl.textContent = formatPrice(0);
    return;
  }

  cartEmptyState.classList.add("hidden");
  cartFooter.classList.remove("hidden");

  const fragment = document.createDocumentFragment();

  cart.forEach((item) => {
    const subtotal = item.price * item.quantity;
    const itemEl = document.createElement("div");
    itemEl.className = "cart-item";

    itemEl.innerHTML = `
      <img
        src="${item.image}"
        alt="${item.name}"
        class="cart-item-img"
      />
      <div class="cart-item-info">
        <div class="cart-item-top">
          <span class="cart-item-title">${item.name}</span>
          <button
            type="button"
            class="remove-item-btn"
            aria-label="Remove ${item.name} from cart"
          >
            Remove
          </button>
        </div>
        <span class="cart-item-price">${formatPrice(item.price)} each</span>
        <div class="cart-item-bottom">
          <div class="qty-controls">
            <button
              type="button"
              class="qty-btn qty-minus"
              aria-label="Decrease quantity of ${item.name}"
            >
              -
            </button>
            <span class="qty-value">${item.quantity}</span>
            <button
              type="button"
              class="qty-btn qty-plus"
              aria-label="Increase quantity of ${item.name}"
            >
              +
            </button>
          </div>
          <span class="cart-item-subtotal">${formatPrice(subtotal)}</span>
        </div>
      </div>
    `;

    const img = itemEl.querySelector(".cart-item-img");
    img.addEventListener("error", () => {
      if (img.src !== FALLBACK_IMAGE) {
        img.src = FALLBACK_IMAGE;
      }
    });

    itemEl
      .querySelector(".qty-minus")
      .addEventListener("click", () => updateQuantity(item.id, -1));
    itemEl
      .querySelector(".qty-plus")
      .addEventListener("click", () => updateQuantity(item.id, 1));
    itemEl
      .querySelector(".remove-item-btn")
      .addEventListener("click", () => removeFromCart(item.id));

    fragment.appendChild(itemEl);
  });

  cartItemsContainer.appendChild(fragment);
  cartTotalEl.textContent = formatPrice(calculateTotal());
}

// ============================================================================
// Cart Drawer Controls
// ============================================================================

function openCart() {
  cartDrawer.classList.add("open");
  cartOverlay.classList.remove("hidden");
  cartDrawer.setAttribute("aria-hidden", "false");
  cartToggleBtn.setAttribute("aria-expanded", "true");
}

function closeCart() {
  cartDrawer.classList.remove("open");
  cartOverlay.classList.add("hidden");
  cartDrawer.setAttribute("aria-hidden", "true");
  cartToggleBtn.setAttribute("aria-expanded", "false");
}

// ============================================================================
// Event Listeners & Initialization
// ============================================================================

searchInput.addEventListener("input", applyFilters);
categoryFilter.addEventListener("change", applyFilters);
sortSelect.addEventListener("change", applyFilters);

cartToggleBtn.addEventListener("click", openCart);
cartCloseBtn.addEventListener("click", closeCart);
cartOverlay.addEventListener("click", closeCart);
clearCartBtn.addEventListener("click", clearCart);

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && cartDrawer.classList.contains("open")) {
    closeCart();
  }
});

// Initialize app on page load
document.addEventListener("DOMContentLoaded", () => {
  loadCart();
  updateCartUI();
  loadProducts();
});
