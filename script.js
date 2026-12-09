// ShopNest demo store — product display and local cart
// This is front-end demo code. Real stores must validate prices and orders on a server.

const products = [
  {
    id: 1,
    name: "Wireless Headphones",
    description: "Comfortable over-ear audio for everyday listening.",
    price: 1999,
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600"
  },
  {
    id: 2,
    name: "Smart Watch",
    description: "A versatile wearable for your daily routine.",
    price: 2499,
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600"
  },
  {
    id: 3,
    name: "Running Shoes",
    description: "Everyday athletic footwear with a sporty look.",
    price: 1799,
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600"
  },
  {
    id: 4,
    name: "Backpack",
    description: "A practical bag for commuting and everyday carry.",
    price: 1299,
    image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600"
  }
];

const CART_STORAGE_KEY = "shopnest-cart";
let cart = loadCart();

const productGrid = document.getElementById("product-grid");
const cartButton = document.getElementById("cart-button");
const cartCount = document.getElementById("cart-count");
const cartPanel = document.getElementById("cart-panel");
const cartBackdrop = document.getElementById("cart-backdrop");
const closeCartButton = document.getElementById("close-cart");
const cartItems = document.getElementById("cart-items");
const cartTotal = document.getElementById("cart-total");
const checkoutButton = document.getElementById("checkout-button");
const mobileMenuButton = document.getElementById("mobile-menu-button");
const primaryNavigation = document.getElementById("primary-navigation");

function formatPrice(amount) {
  return new Intl.NumberFormat("en-IN").format(amount);
}

function loadCart() {
  try {
    const savedCart = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) || "[]");
    if (!Array.isArray(savedCart)) return [];
    return savedCart
      .filter(item => products.some(product => product.id === Number(item.id)))
      .map(item => ({
        id: Number(item.id),
        quantity: Math.max(1, Math.floor(Number(item.quantity) || 1))
      }));
  } catch (error) {
    console.warn("Could not read saved cart:", error);
    return [];
  }
}

function saveCart() {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  } catch (error) {
    console.warn("Could not save cart:", error);
  }
}

function displayProducts() {
  productGrid.innerHTML = products.map(product => `
    <article class="product-card">
      <div class="product-image">
        <img src="${product.image}" alt="${product.name}" loading="lazy" width="600" height="600">
      </div>
      <div class="product-info">
        <h3>${product.name}</h3>
        <p>${product.description}</p>
        <span class="product-price">₹${formatPrice(product.price)}</span>
        <button class="add-to-cart" type="button" data-product-id="${product.id}">
          Add to Cart
        </button>
      </div>
    </article>
  `).join("");
}


function addToCart(productId) {
  const product = products.find(item => item.id === productId);
  if (!product) return;

  const existingItem = cart.find(item => item.id === productId);

  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({ id: productId, quantity: 1 });
  }

  // Save and update cart
  saveCart();
  displayCart();

  // Send ecommerce event to Google Tag Manager
  window.dataLayer = window.dataLayer || [];

  window.dataLayer.push({
    event: "add_to_cart",
    ecommerce: {
      currency: "INR",
      value: product.price,
      items: [{
        item_id: String(product.id),
        item_name: product.name,
        price: product.price,
        quantity: 1
      }]
    }
  });
}



function removeFromCart(productId) {
  // Find the product and its cart quantity before removal
  const product = products.find(item => item.id === productId);
  const cartItem = cart.find(item => item.id === productId);

  // Send removal event to GTM
  if (product && cartItem) {
    window.dataLayer = window.dataLayer || [];

    window.dataLayer.push({
      event: "remove_from_cart",
      ecommerce: {
        currency: "INR",
        value: product.price * cartItem.quantity,
        items: [{
          item_id: String(product.id),
          item_name: product.name,
          price: product.price,
          quantity: cartItem.quantity
        }]
      }
    });
  }

  // Remove product from cart
  cart = cart.filter(item => item.id !== productId);

  saveCart();
  displayCart();
}


function displayCart() {
  const totalQuantity = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = cart.reduce((sum, item) => {
    const product = products.find(product => product.id === item.id);
    return sum + (product ? product.price * item.quantity : 0);
  }, 0);

  cartCount.textContent = totalQuantity;
  cartTotal.textContent = formatPrice(totalPrice);

  if (cart.length === 0) {
    cartItems.innerHTML = '<p class="empty-cart">Your cart is empty. Explore our collection to add something.</p>';
    return;
  }

  cartItems.innerHTML = cart.map(item => {
    const product = products.find(product => product.id === item.id);
    if (!product) return "";
    return `
      <div class="cart-item">
        <img src="${product.image}" alt="${product.name}" width="82" height="82">
        <div>
          <h3>${product.name}</h3>
          <p>₹${formatPrice(product.price)} × ${item.quantity}</p>
        </div>
        <button class="remove-item" type="button" data-remove-id="${product.id}"
          aria-label="Remove ${product.name} from cart">Remove</button>
      </div>
    `;
  }).join("");
}

function openCart() {
  cartPanel.classList.add("open");
  cartPanel.setAttribute("aria-hidden", "false");
  cartPanel.inert = false;
  cartBackdrop.hidden = false;
  document.body.classList.add("cart-open");
  closeCartButton.focus();
}

function closeCart() {
  cartPanel.classList.remove("open");
  cartPanel.setAttribute("aria-hidden", "true");
  cartPanel.inert = true;
  cartBackdrop.hidden = true;
  document.body.classList.remove("cart-open");
  cartButton.focus();
}

productGrid.addEventListener("click", event => {
  const button = event.target.closest("[data-product-id]");
  if (!button) return;
  addToCart(Number(button.dataset.productId));
});

cartItems.addEventListener("click", event => {
  const button = event.target.closest("[data-remove-id]");
  if (!button) return;
  removeFromCart(Number(button.dataset.removeId));
});

cartButton.addEventListener("click", openCart);
closeCartButton.addEventListener("click", closeCart);
cartBackdrop.addEventListener("click", closeCart);

document.addEventListener("keydown", event => {
  if (event.key === "Escape" && cartPanel.classList.contains("open")) {
    closeCart();
  }
});

checkoutButton.addEventListener("click", () => {
  if (cart.length === 0) {
    alert("Your cart is empty. Add a product before checkout.");
    return;
  }
  alert("This is a demo checkout. No order or payment has been placed.");
});

mobileMenuButton.addEventListener("click", () => {
  const isOpen = primaryNavigation.classList.toggle("open");
  mobileMenuButton.setAttribute("aria-expanded", String(isOpen));
});

primaryNavigation.addEventListener("click", event => {
  if (event.target.closest("a")) {
    primaryNavigation.classList.remove("open");
    mobileMenuButton.setAttribute("aria-expanded", "false");
  }
});

document.getElementById("current-year").textContent = new Date().getFullYear();

displayProducts();
displayCart();
