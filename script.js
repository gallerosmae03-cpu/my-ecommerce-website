/* =============================================================================
   Almae Figure Studio - script.js
   -----------------------------------------------------------------------------
   HOW THIS FILE IS ORGANIZED (read top to bottom):
    1. Product data          - the list of figures (edit names, prices, stock here)
    2. Saving to the browser - small helper around localStorage
    3. Pictures              - finds each photo and falls back to an emoji
    4. State and helpers     - the variables and tiny functions used everywhere
    5. Shop                  - search, filter, sort and drawing the product cards
    6. Favorites             - heart button, saved per logged-in user
    7. Cart                  - add, remove, quantity, totals (saved in the browser)
    8. Checkout              - form validation, stock check, placing the order
    9. Order history         - "My Orders" window for logged-in users
   10. Log in / Sign up      - accounts, hashed passwords, forgot password
   11. Contact form          - validation for the Contact section
   12. Banner effects        - parallax background and the draggable picture
   13. Navigation and start  - menu, buttons, reset button, first render
   ============================================================================= */
"use strict";

/* ---------- 1. PRODUCT DATA ----------
   Change product names, prices, stock numbers and categories ("version") here.
   Put your photos in the "images" folder and match each product's image name. */
const products = [
  // ---- CHIBI (5) ----
  { id: 1, name: "Nagi Chibi", version: "Chibi", price: 799, stock: 0, emoji: "🐰", image: "images/nagi", description: "A tiny chibi-style collectible.", colors: ["#ffe5c9", "#ffc1cf"] },
  { id: 2, name: "Tomoe Chibi", version: "Chibi", price: 699, stock: 10, emoji: "🍮", image: "images/tomoe", description: "An adorable compact chibi collectible.", colors: ["#fff0c9", "#f7cf91"] },
  { id: 3, name: "Nanami Chibi", version: "Chibi", price: 899, stock: 12, emoji: "🎀", image: "images/nanami", description: "Cute big-head chibi with sweet details.", colors: ["#ffd2e8", "#ff9fca"] },
  { id: 4, name: "Asta Chibi", version: "Chibi", price: 849, stock: 6, emoji: "🍓", image: "images/asta", description: "A fun chibi figure full of energy.", colors: ["#ffe1dc", "#ffb7c9"] },
  { id: 5, name: "Megumin Chibi", version: "Chibi", price: 749, stock: 3, emoji: "🌙", image: "images/megumin", description: "A cute chibi figure for your shelf.", colors: ["#dcd5ff", "#a9a5ed"] },

  // ---- ACTION (5) ----
  { id: 6, name: "Luffy Action Figure", version: "Action", price: 1599, stock: 3, emoji: "🌸", image: "images/luffy", description: "Poseable action figure with a dynamic display pose.", colors: ["#ffd8e4", "#ff9fb6"] },
  { id: 7, name: "Killua Action Figure", version: "Action", price: 1799, stock: 5, emoji: "🎐", image: "images/killua", description: "Fast and fierce action figure with movable joints.", colors: ["#ffe0cb", "#ffb58e"] },
  { id: 8, name: "Zenitsu Action Figure", version: "Action", price: 1699, stock: 8, emoji: "⭐", image: "images/zenitsu", description: "Action figure with a lightning-quick pose.", colors: ["#d6edff", "#a9c9f3"] },
  { id: 9, name: "Gojo Action Figure", version: "Action", price: 2199, stock: 4, emoji: "🛡️", image: "images/gojo", description: "Stylish action figure with extra accessories.", colors: ["#e3e2ff", "#c5c5fa"] },
  { id: 10, name: "Izuku Action Figure", version: "Action", price: 1899, stock: 0, emoji: "🌊", image: "images/izuku", description: "Hero action figure ready for your shelf.", colors: ["#d4f4f5", "#9edee8"] },

  // ---- BLIND BOX (5) ----
  { id: 11, name: "Alien Stage Blind Box", version: "Blind Box", price: 399, stock: 20, emoji: "🍬", image: "images/alienstage", description: "A surprise mini figure from the Alien Stage series.", colors: ["#ffe3ef", "#eaa5d0"] },
  { id: 12, name: "Haikyu Blind Box", version: "Blind Box", price: 449, stock: 15, emoji: "✨", image: "images/haikyu", description: "A surprise volleyball-themed mini figure.", colors: ["#f9d9ff", "#d7b1f3"] },
  { id: 13, name: "Jujutsu Kaisen Blind Box", version: "Blind Box", price: 379, stock: 5, emoji: "☁️", image: "images/jujutsukaisen", description: "A mystery mini figure from the Jujutsu Kaisen series.", colors: ["#e3e2ff", "#c5c5fa"] },
  { id: 14, name: "Sailor Moon Blind Box", version: "Blind Box", price: 429, stock: 2, emoji: "🧙", image: "images/sailormoon", description: "A magical surprise mini figure, rare versions inside.", colors: ["#e8d9ff", "#bfa5f0"] },
  { id: 15, name: "Demon Slayer Blind Box", version: "Blind Box", price: 399, stock: 0, emoji: "🌷", image: "images/demonslayer", description: "A mystery mini figure from the Demon Slayer series.", colors: ["#ffd8e4", "#ffb0c8"] }
];

// Remember the stock numbers written above, so "Reset demo data" can restore them.
const DEFAULT_STOCK = Object.fromEntries(products.map(product => [product.id, product.stock]));


/* ---------- 2. SAVING TO THE BROWSER ----------
   localStorage keeps data after the page is refreshed. It only holds text,
   so we turn objects into text with JSON.stringify and back with JSON.parse.
   Every call is wrapped in try/catch because some browsers block storage. */
const KEYS = {
  cart: "almaeCart",
  sold: "almaeSold",            // how many of each product were bought: { productId: quantity }
  orders: "almaeOrders",
  accounts: "almaeAccounts",
  session: "almaeUser",
  messages: "almaeMessages",
  favoritesPrefix: "almaeFavs:" // one list per user: almaeFavs:email@example.com
};

const storage = {
  read(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch (error) { return fallback; }
  },
  write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (error) { /* storage blocked: data stays in memory only */ }
  },
  remove(key) {
    try { localStorage.removeItem(key); } catch (error) { /* ignore */ }
  }
};

// Stock = the number written in the product list minus what customers already bought.
function applySoldStock() {
  const sold = storage.read(KEYS.sold, {});
  products.forEach(product => {
    product.stock = Math.max(0, DEFAULT_STOCK[product.id] - (Number(sold[product.id]) || 0));
  });
}
applySoldStock();


/* ---------- 3. PICTURES ----------
   Write the image path WITHOUT the extension (e.g. "images/luffy").
   The page tries several extensions and folders until one loads.
   If none loads, the product's emoji is shown instead. */
const IMAGE_EXTENSIONS = ["jpg", "jpeg", "png", "webp", "jfif", "avif", "gif", "JPG", "JPEG", "PNG", "WEBP"];
const IMAGE_FOLDERS = ["images/", "images/action/", "images/chibi/", "images/blind-box/", "action/", "chibi/", ""];
const imageCache = {}; // name -> the src that worked, or null when nothing was found

function imageCandidate(name, index) {
  const folder = IMAGE_FOLDERS[Math.floor(index / IMAGE_EXTENSIONS.length)];
  return folder === undefined ? null : folder + name + "." + IMAGE_EXTENSIONS[index % IMAGE_EXTENSIONS.length];
}

// For the single pictures (hero, banner, promo): creates an <img> inside a
// container, tries each possible file name, and removes it if nothing loads.
function loadPicture(container, name, alt, onLoaded) {
  const img = document.createElement("img");
  img.alt = alt;
  img.draggable = false;
  let attempt = 0;
  img.addEventListener("load", () => {
    imageCache[name] = img.src;
    if (onLoaded) onLoaded();
  });
  img.addEventListener("error", () => {
    const next = imageCandidate(name, ++attempt);
    if (next) img.src = next;
    else { imageCache[name] = null; img.remove(); }
  });
  container.appendChild(img);
  img.src = imageCandidate(name, 0);
}


/* ---------- 4. STATE AND HELPERS ---------- */
const $ = id => document.getElementById(id);
const productGrid = $("productGrid");
const cartItems = $("cartItems");
const checkoutModal = $("checkoutModal");
const authModal = $("authModal");
const ordersModal = $("ordersModal");

const peso = amount => "₱" + amount.toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const findProduct = id => products.find(product => product.id === id);
const isEmail = email => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);

let cart = {};                      // { productId: quantity } (loaded from the browser in section 7)
let orders = storage.read(KEYS.orders, []);
let currentUser = null;             // { name, email } or null when logged out
let favorites = [];                 // list of product ids for the current user
let showFavoritesOnly = false;
let toastTimer;

// Stops text typed by a user from being read as HTML (protects against injected tags).
function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
}

function showToast(message) {
  const toast = $("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2400);
}

// Modal helpers: show/hide a popup, lock page scrolling, and return focus afterwards.
function openModal(modal) {
  modal.returnFocusTo = document.activeElement;
  modal.classList.remove("hidden");
  document.body.style.overflow = "hidden";
}
function closeModal(modal) {
  if (modal.classList.contains("hidden")) return;
  modal.classList.add("hidden");
  if (!document.querySelector(".modal:not(.hidden)")) document.body.style.overflow = "";
  if (modal.returnFocusTo && modal.returnFocusTo.focus) modal.returnFocusTo.focus();
}


/* ---------- 5. SHOP: search, filter, sort, product cards ---------- */
const SORTERS = {
  featured: null, // keep the order of the product list
  "price-asc": (a, b) => a.price - b.price,
  "price-desc": (a, b) => b.price - a.price,
  "name-asc": (a, b) => a.name.localeCompare(b.name)
};

function stockInfo(stock) {
  if (stock <= 0) return { text: "Out of Stock", className: "unavailable" };
  if (stock <= 5) return { text: "Low Stock", className: "low" };
  return { text: "In Stock", className: "available" };
}

function getVisibleProducts() {
  const search = $("searchInput").value.trim().toLowerCase();
  const category = $("versionFilter").value;
  const sorter = SORTERS[$("sortSelect").value];

  const list = products.filter(product =>
    (category === "all" || product.version === category) &&
    (!showFavoritesOnly || favorites.includes(product.id)) &&
    [product.name, product.version, product.description].some(text => text.toLowerCase().includes(search))
  );
  if (sorter) list.sort(sorter);
  return list;
}

function productImageHtml(product) {
  const name = product.image.split("/").pop();
  const known = imageCache[name]; // undefined = not tried yet, null = no photo exists
  if (known === null) return "";
  const src = known || imageCandidate(name, 0);
  return `<img class="product-img" src="${src}" data-name="${name}" data-try="0" alt="${escapeHtml(product.name)}" loading="lazy">`;
}

function renderProducts() {
  const list = getVisibleProducts();

  productGrid.innerHTML = list.map(product => {
    const status = stockInfo(product.stock);
    const remaining = product.stock - (cart[product.id] || 0);
    let buttonText = "♡ Add to Cart";
    if (product.stock <= 0) buttonText = "Unavailable";
    else if (remaining <= 0) buttonText = "Maximum in Cart";
    const isFavorite = favorites.includes(product.id);
    const hasPhoto = imageCache[product.image.split("/").pop()] !== null;

    return `
      <article class="product-card">
        <div class="product-art" style="--art1:${product.colors[0]};--art2:${product.colors[1]}">
          <span class="product-emoji" aria-hidden="true"${hasPhoto ? ' style="display:none"' : ""}>${product.emoji}</span>
          ${productImageHtml(product)}
          <span class="art-label">${product.version}</span>
          <button class="fav-button${isFavorite ? " active" : ""}" data-fav="${product.id}" aria-pressed="${isFavorite}" aria-label="${isFavorite ? "Remove" : "Add"} ${escapeHtml(product.name)} ${isFavorite ? "from" : "to"} favorites">${isFavorite ? "♥" : "♡"}</button>
        </div>
        <div class="product-info">
          <span class="product-type">${product.version}</span>
          <h3>${escapeHtml(product.name)}</h3>
          <p class="product-description">${escapeHtml(product.description)}</p>
          <div class="price-row">
            <span class="price">${peso(product.price)}</span>
            <span class="stock-badge ${status.className}">${status.text}</span>
          </div>
          <p class="stock-count">${product.stock} piece(s) available</p>
          <button class="add-button" data-add="${product.id}" ${remaining <= 0 ? "disabled" : ""}>${buttonText}</button>
        </div>
      </article>`;
  }).join("");

  const noResults = $("noResults");
  noResults.textContent = showFavoritesOnly && favorites.length === 0
    ? "No favorites yet. Tap the ♡ on a figure to save it. ♡"
    : "No figures found. Try another search. ♡";
  noResults.classList.toggle("hidden", list.length !== 0);
}

// Photos inside the product grid are created by renderProducts(), so we listen
// for their load/error events on the grid itself (these events do not bubble,
// so we use the "capture" option: the "true" at the end).
productGrid.addEventListener("error", event => {
  const img = event.target;
  if (!img.classList || !img.classList.contains("product-img")) return;
  const name = img.dataset.name;
  const attempt = Number(img.dataset.try) + 1;
  const next = imageCandidate(name, attempt);
  if (next) {
    img.dataset.try = attempt;
    img.src = next;
  } else {
    imageCache[name] = null;                       // remember: this product has no photo
    const emoji = img.parentElement.querySelector(".product-emoji");
    if (emoji) emoji.style.display = "";
    img.remove();
  }
}, true);
productGrid.addEventListener("load", event => {
  const img = event.target;
  if (img.classList && img.classList.contains("product-img")) imageCache[img.dataset.name] = img.src;
}, true);

// One click listener on the grid handles every "Add to Cart" and heart button.
productGrid.addEventListener("click", event => {
  const addButton = event.target.closest("[data-add]");
  const favButton = event.target.closest("[data-fav]");
  if (addButton) addToCart(Number(addButton.dataset.add));
  if (favButton) toggleFavorite(Number(favButton.dataset.fav));
});

$("searchInput").addEventListener("input", renderProducts);
$("sortSelect").addEventListener("change", renderProducts);
$("versionFilter").addEventListener("change", () => {
  syncCategoryPills();
  renderProducts();
});

function syncCategoryPills() {
  const category = $("versionFilter").value;
  document.querySelectorAll(".version-pill[data-version]").forEach(pill => pill.classList.toggle("active", pill.dataset.version === category));
}
document.querySelectorAll(".version-pill[data-version]").forEach(pill => {
  pill.addEventListener("click", () => {
    $("versionFilter").value = pill.dataset.version;
    if (pill.dataset.version === "all") showFavoritesOnly = false; // "All Figures" shows everything
    syncCategoryPills();
    updateFavoritesUI();
    renderProducts();
  });
});


/* ---------- 6. FAVORITES (needs a logged-in user) ---------- */
const favoritesKey = () => KEYS.favoritesPrefix + currentUser.email;

function loadFavorites() {
  favorites = currentUser ? storage.read(favoritesKey(), []) : [];
  updateFavoritesUI();
}

function updateFavoritesUI() {
  $("favCount").textContent = favorites.length;
  $("favPill").classList.toggle("active", showFavoritesOnly);
  $("favPill").setAttribute("aria-pressed", showFavoritesOnly);
}

function toggleFavorite(id) {
  if (!currentUser) {
    showToast("Log in to save your favorite figures. ♡");
    openAuth("login");
    return;
  }
  const product = findProduct(id);
  if (favorites.includes(id)) {
    favorites = favorites.filter(favoriteId => favoriteId !== id);
    showToast(`${product.name} removed from favorites.`);
  } else {
    favorites.push(id);
    showToast(`${product.name} saved to favorites! ♡`);
  }
  storage.write(favoritesKey(), favorites);
  updateFavoritesUI();
  renderProducts();
}

function toggleFavoritesFilter(scrollToShop) {
  if (!currentUser) {
    showToast("Log in to see your favorites. ♡");
    openAuth("login");
    return;
  }
  showFavoritesOnly = !showFavoritesOnly;
  updateFavoritesUI();
  renderProducts();
  if (scrollToShop) $("shop").scrollIntoView({ behavior: "smooth" });
}
$("favPill").addEventListener("click", () => toggleFavoritesFilter(false));
$("favJump").addEventListener("click", () => toggleFavoritesFilter(true));


/* ---------- 7. CART ---------- */
// Reads the saved cart and removes anything that is no longer in stock.
function loadCart() {
  const saved = storage.read(KEYS.cart, {});
  const result = {};
  Object.entries(saved).forEach(([id, quantity]) => {
    const product = findProduct(Number(id));
    const allowed = product ? Math.min(Number(quantity) || 0, product.stock) : 0;
    if (allowed > 0) result[product.id] = allowed;
  });
  return result;
}
cart = loadCart();

// Turns the cart object into a handy list: [{ product, quantity }, ...]
function cartEntries() {
  return Object.entries(cart)
    .map(([id, quantity]) => ({ product: findProduct(Number(id)), quantity }))
    .filter(entry => entry.product && entry.quantity > 0);
}

function cartTotal() {
  return cartEntries().reduce((sum, entry) => sum + entry.product.price * entry.quantity, 0);
}

function renderCart() {
  const entries = cartEntries();

  if (entries.length === 0) {
    cartItems.innerHTML = '<p class="empty-cart">Your cart is waiting for some cuteness! ♡</p>';
  } else {
    cartItems.innerHTML = entries.map(({ product, quantity }) => `
      <div class="cart-row">
        <div class="cart-product">${escapeHtml(product.name)}<small>${peso(product.price)} each</small></div>
        <strong>${peso(product.price * quantity)}</strong>
        <div class="quantity-control">
          <button data-quantity="-1" data-id="${product.id}" aria-label="Decrease quantity">−</button>
          <span>${quantity}</span>
          <button data-quantity="1" data-id="${product.id}" aria-label="Increase quantity">+</button>
        </div>
        <button class="remove-button" data-remove="${product.id}" aria-label="Remove ${escapeHtml(product.name)}">✕</button>
      </div>`).join("");
  }

  $("cartCount").textContent = entries.reduce((sum, entry) => sum + entry.quantity, 0);
  $("cartTotal").textContent = peso(cartTotal());
  storage.write(KEYS.cart, cart);   // keep the cart after a refresh
  renderProducts();                 // refresh the "Add to Cart" buttons
}

function addToCart(id) {
  const product = findProduct(id);
  const currentQuantity = cart[id] || 0;
  if (!product || currentQuantity >= product.stock) {
    showToast("Sorry! This figure is unavailable in that quantity.");
    return;
  }
  cart[id] = currentQuantity + 1;
  renderCart();
  showToast(`${product.name} added to your cart! ♡`);
}

cartItems.addEventListener("click", event => {
  const quantityButton = event.target.closest("[data-quantity]");
  const removeButton = event.target.closest("[data-remove]");

  if (quantityButton) {
    const id = Number(quantityButton.dataset.id);
    const nextQuantity = (cart[id] || 0) + Number(quantityButton.dataset.quantity);
    if (nextQuantity > findProduct(id).stock) {
      showToast("There are no more pieces available.");
      return;
    }
    if (nextQuantity <= 0) delete cart[id];
    else cart[id] = nextQuantity;
    renderCart();
  }
  if (removeButton) {
    delete cart[Number(removeButton.dataset.remove)];
    renderCart();
    showToast("Item removed from your cart.");
  }
});

$("clearCart").addEventListener("click", () => {
  cart = {};
  renderCart();
  showToast("Your cart has been cleared.");
});


/* ---------- 8. CHECKOUT (demo only: nothing is sent anywhere) ---------- */
const checkoutStep = $("checkoutStep");
const checkoutDone = $("checkoutDone");
const checkoutError = $("checkoutError");

const selectedMethod = () => document.querySelector('input[name="payMethod"]:checked').value;
const PAYMENT_LABELS = { GCash: "GCash", Maya: "Maya", Card: "Credit / Debit Card", COD: "Cash on Delivery" };

function updatePaymentFields() {
  const method = selectedMethod();
  document.querySelectorAll(".pay-fields").forEach(box => {
    box.classList.toggle("hidden", !box.dataset.for.split(" ").includes(method));
  });
  document.querySelectorAll(".pay-option").forEach(option => {
    option.classList.toggle("selected", option.querySelector("input").checked);
  });
  checkoutError.textContent = "";
}

function clearCheckoutFields() {
  document.querySelectorAll("#checkoutModal input:not([type=radio]), #checkoutModal textarea").forEach(field => field.value = "");
}

function openCheckout() {
  const entries = cartEntries();
  if (entries.length === 0) {
    showToast("Your cart is empty. Add a figure first! ♡");
    return;
  }
  $("orderSummary").innerHTML = entries.map(({ product, quantity }) =>
    `<div class="summary-row"><span>${escapeHtml(product.name)} × ${quantity}</span><span>${peso(product.price * quantity)}</span></div>`
  ).join("") + `<div class="summary-row summary-total"><span>Total</span><span>${peso(cartTotal())}</span></div>`;

  checkoutStep.classList.remove("hidden");
  checkoutDone.classList.add("hidden");
  updatePaymentFields();

  // Faster checkout for logged-in users: fill in the name and the last address used.
  if (currentUser) {
    $("buyerName").value = currentUser.name;
    const lastOrder = orders.find(order => order.email === currentUser.email);
    if (lastOrder) $("buyerAddress").value = lastOrder.address;
  }
  openModal(checkoutModal);
  (currentUser ? $("buyerAddress") : $("buyerName")).focus();
}

function closeCheckout() {
  clearCheckoutFields();
  closeModal(checkoutModal);
}

// Returns a message describing the first problem, or "" when everything is valid.
function validateCheckout() {
  const method = selectedMethod();
  if ($("buyerName").value.trim().length < 2) return "Enter your full name.";
  if ($("buyerAddress").value.trim().length < 10) return "Enter your complete delivery address (house no., street, barangay, city).";
  if (method === "GCash" || method === "Maya") {
    if (!/^09\d{9}$/.test($("walletNumber").value.replace(/\s|-/g, ""))) return `Enter your ${method} mobile number (11 digits, starts with 09).`;
  }
  if (method === "Card") {
    if (!$("cardName").value.trim()) return "Enter the name on the card.";
    if (!/^\d{16}$/.test($("cardNumber").value.replace(/\s/g, ""))) return "Enter a 16-digit card number.";
  }
  return "";
}

function placeOrder() {
  const problem = validateCheckout();
  if (problem) {
    checkoutError.textContent = problem;
    return;
  }

  // Check stock again, in case another tab bought the same figure.
  const entries = cartEntries();
  const short = entries.find(({ product, quantity }) => quantity > product.stock);
  if (short) {
    checkoutError.textContent = `Sorry, only ${short.product.stock} piece(s) of ${short.product.name} left. Please update your cart.`;
    return;
  }

  const method = selectedMethod();
  const buyer = $("buyerName").value.trim();
  const address = $("buyerAddress").value.trim();
  const total = cartTotal();
  const reference = "ALM-" + Math.floor(100000 + Math.random() * 900000);

  // Lower the stock and remember it so a refresh does not bring it back.
  const sold = storage.read(KEYS.sold, {});
  entries.forEach(({ product, quantity }) => {
    product.stock -= quantity;
    sold[product.id] = (sold[product.id] || 0) + quantity;
  });
  storage.write(KEYS.sold, sold);

  // Logged-in shoppers get the order saved in "My Orders".
  if (currentUser) {
    orders.unshift({
      reference, email: currentUser.email, buyer, address, method, total,
      date: new Date().toISOString(),
      items: entries.map(({ product, quantity }) => ({ name: product.name, price: product.price, quantity }))
    });
    storage.write(KEYS.orders, orders);
  }

  cart = {};
  renderCart();
  clearCheckoutFields();

  document.getElementById("doneMessage").innerHTML =
    `Thank you, <b>${escapeHtml(buyer)}</b>! Your demo order is confirmed.<br>` +
    `Payment method: <b>${PAYMENT_LABELS[method]}</b><br>Total: <b>${peso(total)}</b><br>Reference: <b>${reference}</b><br>` +
    (currentUser ? "You can see it any time in <b>My Orders</b>." : "Log in next time to keep track of your orders.");
  checkoutStep.classList.add("hidden");
  checkoutDone.classList.remove("hidden");
}

$("checkoutButton").addEventListener("click", openCheckout);
$("closeCheckout").addEventListener("click", closeCheckout);
$("cancelCheckout").addEventListener("click", closeCheckout);
$("doneButton").addEventListener("click", closeCheckout);
$("confirmPayment").addEventListener("click", placeOrder);
checkoutModal.addEventListener("click", event => { if (event.target === checkoutModal) closeCheckout(); });
document.querySelectorAll('input[name="payMethod"]').forEach(radio => radio.addEventListener("change", updatePaymentFields));
// Adds a space after every 4 digits while typing a card number.
$("cardNumber").addEventListener("input", event => {
  event.target.value = event.target.value.replace(/\D/g, "").slice(0, 16).replace(/(.{4})/g, "$1 ").trim();
});


/* ---------- 9. ORDER HISTORY ("My Orders") ---------- */
function renderOrders() {
  const myOrders = currentUser ? orders.filter(order => order.email === currentUser.email) : [];
  if (myOrders.length === 0) {
    $("ordersList").innerHTML = '<p class="empty-cart">No orders yet. Your future orders will show up here. ♡</p>';
    return;
  }
  $("ordersList").innerHTML = myOrders.map(order => `
    <article class="order-card">
      <div class="order-head">
        <b>${escapeHtml(order.reference)}</b>
        <span>${new Date(order.date).toLocaleString("en-PH", { dateStyle: "medium", timeStyle: "short" })}</span>
      </div>
      <ul class="order-items">
        ${order.items.map(item => `<li><span>${escapeHtml(item.name)} × ${item.quantity}</span><span>${peso(item.price * item.quantity)}</span></li>`).join("")}
      </ul>
      <div class="order-foot">
        <span>Paid with ${escapeHtml(PAYMENT_LABELS[order.method] || order.method)}</span>
        <strong>${peso(order.total)}</strong>
      </div>
      <p class="order-address">Deliver to: ${escapeHtml(order.address)}</p>
    </article>`).join("");
}

function openOrders() {
  renderOrders();
  openModal(ordersModal);
}
function closeOrders() { closeModal(ordersModal); }

$("closeOrders").addEventListener("click", closeOrders);
ordersModal.addEventListener("click", event => { if (event.target === ordersModal) closeOrders(); });


/* ---------- 10. LOG IN / SIGN UP / FORGOT PASSWORD ----------
   Demo only: accounts stay in this browser. Passwords are never saved as
   plain text: only a salted hash is kept. */
const authForm = $("authForm");
const authError = $("authError");
const authSubmit = $("authSubmit");
const hasSubtle = Boolean(window.crypto && window.crypto.subtle);
let authMode = "login";
let accountsCache = null;

const AUTH_TEXT = {
  login:  { title: "Log In", intro: "Welcome back! Log in to your account.", button: "Log In",
            switchHtml: 'New to Almae Figure Studio? <button type="button" data-mode="signup">Sign Up</button>' },
  signup: { title: "Sign Up", intro: "Create your account and start collecting.", button: "Sign Up",
            switchHtml: 'Already have an account? <button type="button" data-mode="login">Log In</button>' },
  forgot: { title: "Reset Password", intro: "Enter your email and choose a new password. (Demo: no email is sent.)", button: "Reset Password",
            switchHtml: '<button type="button" data-mode="login">← Back to Log In</button>' }
};

function loadAccounts() {
  if (!accountsCache) accountsCache = storage.read(KEYS.accounts, []);
  return accountsCache;
}
function saveAccounts() { storage.write(KEYS.accounts, accountsCache); }

const toHex = bytes => Array.from(bytes).map(byte => byte.toString(16).padStart(2, "0")).join("");

function newSalt() {
  try { return toHex(crypto.getRandomValues(new Uint8Array(8))); }
  catch (error) { return Math.random().toString(16).slice(2, 10) + Date.now().toString(16); }
}
async function hashPassword(password, salt, alg) {
  if (alg === "pbkdf2") {
    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"]);
    const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt: encoder.encode(salt), iterations: 100000, hash: "SHA-256" }, key, 256);
    return toHex(new Uint8Array(bits));
  }
  let hash = 5381; // simple fallback for browsers without crypto.subtle (demo only)
  for (const ch of salt + ":" + password) hash = ((hash * 33) ^ ch.charCodeAt(0)) >>> 0;
  return hash.toString(16);
}
async function makeCredentials(password) {
  const salt = newSalt();
  const alg = hasSubtle ? "pbkdf2" : "simple";
  return { salt, alg, hash: await hashPassword(password, salt, alg) };
}

function passwordProblem(password) {
  if (password.length < 8) return "Password must be at least 8 characters.";
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) return "Use both letters and numbers in your password.";
  return "";
}
function updateStrength() {
  const pw = $("authPassword").value;
  let score = 0;
  if (pw.length >= 8) score++;
  if (pw.length >= 12) score++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  const bar = $("strengthBar");
  bar.style.width = pw ? Math.max(12, score * 20) + "%" : "0";
  bar.className = score >= 4 ? "strong" : score === 3 ? "ok" : "";
  $("strengthText").textContent = !pw ? "Use 8+ characters with letters and numbers."
    : score >= 4 ? "Strong password" : score === 3 ? "Okay password" : "Weak password";
}

// Sets (or clears) the logged-in user and updates everything that depends on it.
function setUser(user, remember = true) {
  currentUser = user;
  showFavoritesOnly = false;
  document.body.classList.toggle("logged-in", Boolean(user));
  $("userAvatar").textContent = user ? user.name.charAt(0).toUpperCase() : "";
  $("userName").textContent = user ? user.name : "";
  $("navUser").textContent = user ? "Hi, " + user.name : "";
  try {
    localStorage.removeItem(KEYS.session);
    sessionStorage.removeItem(KEYS.session);
    if (user) (remember ? localStorage : sessionStorage).setItem(KEYS.session, JSON.stringify(user));
  } catch (error) { /* storage blocked */ }
  loadFavorites();
  renderProducts();
}

function setAuthMode(mode) {
  authMode = mode;
  const text = AUTH_TEXT[mode];
  authModal.querySelectorAll("[data-show]").forEach(el => el.classList.toggle("hidden", !el.dataset.show.split(" ").includes(mode)));
  $("authTitle").textContent = text.title;
  $("authIntro").textContent = text.intro;
  authSubmit.textContent = text.button;
  $("authSwitch").innerHTML = text.switchHtml;
  $("authPasswordLabel").textContent = mode === "forgot" ? "New password" : "Password";
  $("authPassword").autocomplete = mode === "login" ? "current-password" : "new-password";
  ["authPassword", "authConfirm"].forEach(id => {
    const input = $(id);
    input.value = "";
    input.type = "password";
    const eye = authModal.querySelector(`[data-eye="${id}"]`);
    if (eye) eye.textContent = "Show";
  });
  authError.textContent = "";
  updateStrength();
}
function openAuth(mode) {
  authForm.reset();
  setAuthMode(mode);
  openModal(authModal);
  $(mode === "signup" ? "authName" : "authEmail").focus();
}
function closeAuth() {
  authForm.reset();
  closeModal(authModal);
}
function logout() {
  closeModal(ordersModal);
  setUser(null);
  showToast("You have been logged out. See you soon! ♡");
}

authForm.addEventListener("submit", async event => {
  event.preventDefault();
  const name = $("authName").value.trim().replace(/\s+/g, " ");
  const email = $("authEmail").value.trim().toLowerCase();
  const password = $("authPassword").value;
  const confirm = $("authConfirm").value;
  authError.textContent = "";

  // 1) Check the form fields first.
  if (authMode === "signup" && name.length < 2) { authError.textContent = "Please enter your full name."; return; }
  if (!isEmail(email)) { authError.textContent = "Please enter a valid email address."; return; }
  if (authMode === "login" && !password) { authError.textContent = "Please enter your password."; return; }
  if (authMode !== "login") {
    const problem = passwordProblem(password);
    if (problem) { authError.textContent = problem; return; }
    if (password !== confirm) { authError.textContent = "Passwords do not match."; return; }
  }
  if (authMode === "signup" && !$("agreeTerms").checked) { authError.textContent = "Please agree to the Terms of Service and Privacy Policy."; return; }

  // 2) Then look for the account and act on the chosen mode.
  const accounts = loadAccounts();
  const existing = accounts.find(account => account.email === email);
  authSubmit.disabled = true;
  try {
    if (authMode === "signup") {
      if (existing) { authError.textContent = "That email already has an account. Try logging in."; return; }
      accounts.push({ name, email, ...(await makeCredentials(password)) });
      saveAccounts();
      setUser({ name, email });
      closeAuth();
      showToast(`Welcome, ${name}! Your account is ready. ♡`);
    } else if (authMode === "login") {
      if (!existing) { authError.textContent = "No account found for that email. Please sign up first."; return; }
      if (!existing.hash) { authError.textContent = "This account has no password yet. Use “Forgot password?” to set one."; return; }
      if (existing.alg === "pbkdf2" && !hasSubtle) { authError.textContent = "This browser can't check that password. Try another browser."; return; }
      if (await hashPassword(password, existing.salt, existing.alg) !== existing.hash) { authError.textContent = "Incorrect email or password."; return; }
      setUser({ name: existing.name, email }, $("rememberMe").checked);
      closeAuth();
      showToast(`Welcome back, ${existing.name}! ♡`);
    } else {
      if (!existing) { authError.textContent = "No account found for that email."; return; }
      Object.assign(existing, await makeCredentials(password));
      saveAccounts();
      setAuthMode("login");
      $("authEmail").value = email;
      showToast("Password updated. Log in with your new password. ♡");
    }
  } finally {
    authSubmit.disabled = false;
  }
});

authModal.addEventListener("click", event => {
  if (event.target === authModal) { closeAuth(); return; }
  const modeButton = event.target.closest("[data-mode]");
  if (modeButton) { setAuthMode(modeButton.dataset.mode); return; }
  const eye = event.target.closest("[data-eye]");
  if (eye) {
    const input = $(eye.dataset.eye);
    const show = input.type === "password";
    input.type = show ? "text" : "password";
    eye.textContent = show ? "Hide" : "Show";
    eye.setAttribute("aria-label", show ? "Hide password" : "Show password");
    return;
  }
  const social = event.target.closest("[data-social]");
  if (social) showToast(`Demo only: ${social.dataset.social} sign-in isn't connected.`);
});
$("authPassword").addEventListener("input", updateStrength);
$("closeAuth").addEventListener("click", closeAuth);

// Header and menu buttons that carry data-auth="login | signup | orders | logout".
document.addEventListener("click", event => {
  const button = event.target.closest("[data-auth]");
  if (!button || button.closest("#authModal")) return;
  $("mainNav").classList.remove("open");
  const action = button.dataset.auth;
  if (action === "logout") logout();
  else if (action === "orders") openOrders();
  else openAuth(action);
});


/* ---------- 11. CONTACT FORM ---------- */
$("contactForm").addEventListener("submit", event => {
  event.preventDefault();
  const name = $("contactName").value.trim();
  const email = $("contactEmail").value.trim();
  const message = $("contactMessage").value.trim();
  const error = $("contactError");

  if (name.length < 2) { error.textContent = "Please enter your name."; return; }
  if (!isEmail(email)) { error.textContent = "Please enter a valid email address."; return; }
  if (message.length < 10) { error.textContent = "Your message should be at least 10 characters."; return; }

  const saved = storage.read(KEYS.messages, []);
  saved.push({ name, email, message, date: new Date().toISOString() });
  storage.write(KEYS.messages, saved);

  error.textContent = "";
  event.target.reset();
  showToast("Message sent! (Demo: it stays in this browser.) ♡");
});


/* ---------- 12. BANNER EFFECTS ---------- */
function initBanner() {
  // Hero background picture ("cute"), the moving picture ("pretty") and the promo picture ("pink").
  loadPicture($("heroBgMove"), "cute", "", () => $("heroBg").classList.add("loaded"));
  loadPicture($("heroPhotoFloat"), "pretty", "Featured figure", () => $("heroArt").classList.add("has-photo"));
  loadPicture($("promoBg"), "pink", "", () => $("promoBg").classList.add("loaded"));

  const heroSection = $("home");
  const heroMove = $("heroBgMove");
  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    // The background follows the mouse a little (parallax).
    heroSection.addEventListener("mousemove", event => {
      const box = heroSection.getBoundingClientRect();
      const x = (event.clientX - box.left) / box.width - 0.5;
      const y = (event.clientY - box.top) / box.height - 0.5;
      heroMove.style.transform = `translate(${(-x * 36).toFixed(1)}px, ${(-y * 24).toFixed(1)}px)`;
    });
    heroSection.addEventListener("mouseleave", () => { heroMove.style.transform = ""; });
  }

  // Draggable picture: drag with mouse/finger, use arrow keys, double-click to reset.
  const heroPhoto = $("heroPhoto");
  let photoPos = { x: 0, y: 0 };
  let photoDrag = null;

  const placePhoto = () => { heroPhoto.style.transform = `translate(${photoPos.x}px, ${photoPos.y}px)`; };
  function limitPhoto() {
    const area = heroPhoto.parentElement.getBoundingClientRect();
    const maxX = Math.max((area.width - heroPhoto.offsetWidth) / 2, 0) + 60;
    const maxY = Math.max((area.height - heroPhoto.offsetHeight) / 2, 0) + 40;
    photoPos.x = Math.min(maxX, Math.max(-maxX, photoPos.x));
    photoPos.y = Math.min(maxY, Math.max(-maxY, photoPos.y));
  }
  heroPhoto.addEventListener("pointerdown", event => {
    photoDrag = { x: event.clientX - photoPos.x, y: event.clientY - photoPos.y };
    heroPhoto.setPointerCapture(event.pointerId);
    heroPhoto.classList.add("dragging");
    event.preventDefault();
  });
  heroPhoto.addEventListener("pointermove", event => {
    if (!photoDrag) return;
    photoPos = { x: event.clientX - photoDrag.x, y: event.clientY - photoDrag.y };
    limitPhoto();
    placePhoto();
  });
  ["pointerup", "pointercancel"].forEach(name => heroPhoto.addEventListener(name, () => {
    photoDrag = null;
    heroPhoto.classList.remove("dragging");
  }));
  heroPhoto.addEventListener("dblclick", () => { photoPos = { x: 0, y: 0 }; placePhoto(); });
  heroPhoto.addEventListener("keydown", event => {
    const step = { ArrowLeft: [-16, 0], ArrowRight: [16, 0], ArrowUp: [0, -16], ArrowDown: [0, 16] }[event.key];
    if (!step) return;
    event.preventDefault();
    photoPos = { x: photoPos.x + step[0], y: photoPos.y + step[1] };
    limitPhoto();
    placePhoto();
  });
}


/* ---------- 13. NAVIGATION AND START ---------- */
$("searchFocus").addEventListener("click", () => {
  $("shop").scrollIntoView({ behavior: "smooth" });
  $("searchInput").focus();
});
$("cartJump").addEventListener("click", () => $("cart").scrollIntoView({ behavior: "smooth" }));
$("menuToggle").addEventListener("click", () => $("mainNav").classList.toggle("open"));
document.querySelectorAll("#mainNav a").forEach(link => link.addEventListener("click", () => $("mainNav").classList.remove("open")));

// Escape closes the popup that is on top.
document.addEventListener("keydown", event => {
  if (event.key !== "Escape") return;
  if (!authModal.classList.contains("hidden")) closeAuth();
  else if (!checkoutModal.classList.contains("hidden")) closeCheckout();
  else if (!ordersModal.classList.contains("hidden")) closeOrders();
});

// "Reset demo data": clears the cart, orders, favorites and messages, and restores stock.
// Accounts are kept so you can still log in.
$("resetDemo").addEventListener("click", () => {
  if (!confirm("Reset demo data? This clears your cart, orders, favorites and saved messages, and restores the stock. Accounts are kept.")) return;
  [KEYS.cart, KEYS.sold, KEYS.orders, KEYS.messages].forEach(key => storage.remove(key));
  try {
    Object.keys(localStorage).filter(key => key.startsWith(KEYS.favoritesPrefix)).forEach(key => storage.remove(key));
  } catch (error) { /* storage blocked */ }
  products.forEach(product => { product.stock = DEFAULT_STOCK[product.id]; });
  cart = {};
  orders = [];
  favorites = [];
  showFavoritesOnly = false;
  updateFavoritesUI();
  renderCart();
  showToast("Demo data has been reset. ♡");
});

// First run: restore the saved login (if any), then draw everything.
let storedUser = null;
try { storedUser = JSON.parse(localStorage.getItem(KEYS.session) || sessionStorage.getItem(KEYS.session) || "null"); } catch (error) { storedUser = null; }
setUser(storedUser && storedUser.name && storedUser.email ? storedUser : null);
renderCart();
initBanner();
