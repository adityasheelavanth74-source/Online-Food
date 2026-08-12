/* ==========================================================================
   Foodie Hub - Main JavaScript
   ========================================================================== */

// --- 1. Food Menu Data ---
const foodItems = [
  {
    id: 1,
    name: "Margherita Pizza",
    category: "Pizza",
    price: 299,
    rating: 4.8,
    description: "Classic delight with 100% real mozzarella cheese and fresh basil leaves.",
    image: "https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 2,
    name: "Cheese Burger",
    category: "Burgers",
    price: 199,
    rating: 4.5,
    description: "Juicy veg patty layered with cheddar cheese, lettuce, tomato & special sauce.",
    image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 3,
    name: "Masala Dosa",
    category: "Indian",
    price: 149,
    rating: 4.7,
    description: "Crisp rice crepe stuffed with spiced potato mash, served with sambar and chutney.",
    image: "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 4,
    name: "Paneer Tikka",
    category: "Indian",
    price: 249,
    rating: 4.6,
    description: "Marinated cottage cheese cubes grilled to perfection in a clay oven.",
    image: "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 5,
    name: "Schezwan Fried Rice",
    category: "Chinese",
    price: 219,
    rating: 4.5,
    description: "Spicy and aromatic rice tossed with fresh garden vegetables and Schezwan sauce.",
    image: "https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 6,
    name: "Chicken Biryani",
    category: "Indian",
    price: 329,
    rating: 4.9,
    description: "Fragrant basmati rice slow-cooked with tender chicken and aromatic spices.",
    image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 7,
    name: "Chocolate Lava Cake",
    category: "Desserts",
    price: 159,
    rating: 4.8,
    description: "Decadent warm chocolate cake filled with molten chocolate center.",
    image: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 8,
    name: "Fresh Mango Juice",
    category: "Beverages",
    price: 99,
    rating: 4.6,
    description: "Pure, refreshing tropical mango juice prepared without preservatives.",
    image: "https://images.unsplash.com/photo-1613478223719-2ab802602423?auto=format&fit=crop&w=600&q=80"
  }
];

// --- 2. Application State ---
let cart = [];
let activeCategory = "All";
let searchQuery = "";

// --- 3. DOM Elements ---
const foodGrid = document.getElementById("food-grid");
const categoryBtns = document.querySelectorAll(".category-btn");
const searchInput = document.getElementById("food-search");

const cartToggleBtn = document.getElementById("cart-toggle-btn");
const cartCloseBtn = document.getElementById("cart-close-btn");
const cartDrawer = document.getElementById("cart-drawer");
const cartOverlay = document.getElementById("cart-overlay");
const cartBadge = document.getElementById("cart-badge");
const cartItemsContainer = document.getElementById("cart-items-container");
const cartTotalPrice = document.getElementById("cart-total-price");
const checkoutBtn = document.getElementById("checkout-btn");

const hamburgerBtn = document.getElementById("hamburger-btn");
const navLinks = document.getElementById("nav-links");
const contactForm = document.getElementById("contact-form");

// --- 4. Render Menu Items ---
function renderMenu() {
  // Filter by Category and Search Query
  const filtered = foodItems.filter(item => {
    const matchesCategory = activeCategory === "All" || item.category === activeCategory;
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  if (filtered.length === 0) {
    foodGrid.innerHTML = `<p class="no-results">No food items found. Try searching for something else!</p>`;
    return;
  }

  foodGrid.innerHTML = filtered.map(item => `
    <div class="food-card">
      <div class="food-img-wrapper">
        <img src="${item.image}" alt="${item.name}" class="food-img" loading="lazy" />
        <div class="food-rating"><i class="fa-solid fa-star"></i> ${item.rating}</div>
      </div>
      <div class="food-info">
        <h3 class="food-title">${item.name}</h3>
        <p class="food-desc">${item.description}</p>
        <div class="food-bottom">
          <span class="food-price">₹${item.price}</span>
          <button class="add-cart-btn" onclick="addToCart(${item.id})">
            <i class="fa-solid fa-plus"></i> Add
          </button>
        </div>
      </div>
    </div>
  `).join("");
}

// --- 5. Category Filtering & Search Listener ---
categoryBtns.forEach(btn => {
  btn.addEventListener("click", () => {
    categoryBtns.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    activeCategory = btn.getAttribute("data-category");
    renderMenu();
  });
});

searchInput.addEventListener("input", (e) => {
  searchQuery = e.target.value.trim();
  renderMenu();
});

// --- 6. Shopping Cart Management ---
function addToCart(id) {
  const existingItem = cart.find(item => item.id === id);
  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    const food = foodItems.find(item => item.id === id);
    cart.push({ ...food, quantity: 1 });
  }
  updateCartUI();
  openCart();
}

function changeQuantity(id, delta) {
  const item = cart.find(i => i.id === id);
  if (item) {
    item.quantity += delta;
    if (item.quantity <= 0) {
      removeFromCart(id);
      return;
    }
  }
  updateCartUI();
}

function removeFromCart(id) {
  cart = cart.filter(item => item.id !== id);
  updateCartUI();
}

function updateCartUI() {
  // 1. Update Cart Badge Count
  const totalItems = cart.reduce((acc, item) => acc + item.quantity, 0);
  cartBadge.textContent = totalItems;

  // 2. Render Cart Drawer Items
  if (cart.length === 0) {
    cartItemsContainer.innerHTML = `<p class="empty-cart-msg">Your shopping cart is empty.</p>`;
  } else {
    cartItemsContainer.innerHTML = cart.map(item => `
      <div class="cart-item">
        <img src="${item.image}" alt="${item.name}" class="cart-item-img" />
        <div class="cart-item-details">
          <div class="cart-item-title">${item.name}</div>
          <div class="cart-item-price">₹${item.price * item.quantity}</div>
          <div class="cart-item-controls">
            <button class="qty-btn" onclick="changeQuantity(${item.id}, -1)">-</button>
            <span>${item.quantity}</span>
            <button class="qty-btn" onclick="changeQuantity(${item.id}, 1)">+</button>
          </div>
        </div>
        <button class="remove-item-btn" onclick="removeFromCart(${item.id})">
          <i class="fa-solid fa-trash-can"></i>
        </button>
      </div>
    `).join("");
  }

  // 3. Calculate Total Price
  const totalAmount = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  cartTotalPrice.textContent = `₹${totalAmount}`;
}

// --- 7. Cart Drawer Toggle Controls ---
function openCart() {
  cartDrawer.classList.add("active");
  cartOverlay.classList.add("active");
}

function closeCart() {
  cartDrawer.classList.remove("active");
  cartOverlay.classList.remove("active");
}

cartToggleBtn.addEventListener("click", openCart);
cartCloseBtn.addEventListener("click", closeCart);
cartOverlay.addEventListener("click", closeCart);

// --- 8. Checkout Process ---
checkoutBtn.addEventListener("click", () => {
  if (cart.length === 0) {
    alert("Your cart is empty! Add items before checking out.");
    return;
  }
  const total = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  alert(`🎉 Thank you for your order! Total amount: ₹${total}.\nYour fresh meal will arrive shortly.`);
  cart = [];
  updateCartUI();
  closeCart();
});

// --- 9. Mobile Responsive Navigation ---
hamburgerBtn.addEventListener("click", () => {
  navLinks.classList.toggle("active");
  const icon = hamburgerBtn.querySelector("i");
  if (navLinks.classList.contains("active")) {
    icon.classList.remove("fa-bars");
    icon.classList.add("fa-xmark");
  } else {
    icon.classList.remove("fa-xmark");
    icon.classList.add("fa-bars");
  }
});

// Close mobile navbar on link click
document.querySelectorAll(".nav-link").forEach(link => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("active");
    const icon = hamburgerBtn.querySelector("i");
    icon.classList.remove("fa-xmark");
    icon.classList.add("fa-bars");
  });
});

// --- 10. Contact Form Validation ---
contactForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const nameInput = document.getElementById("contact-name");
  const emailInput = document.getElementById("contact-email");
  const phoneInput = document.getElementById("contact-phone");
  const messageInput = document.getElementById("contact-message");

  let isValid = true;

  // Helper error printer
  function setError(id, text) {
    document.getElementById(id).textContent = text;
  }

  // Reset errors
  setError("name-error", "");
  setError("email-error", "");
  setError("phone-error", "");
  setError("message-error", "");

  // Name check
  if (nameInput.value.trim() === "") {
    setError("name-error", "Please enter your name.");
    isValid = false;
  }

  // Email check
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(emailInput.value.trim())) {
    setError("email-error", "Please enter a valid email address.");
    isValid = false;
  }

  // Phone check
  const phoneRegex = /^[0-9]{10}$/;
  if (!phoneRegex.test(phoneInput.value.trim())) {
    setError("phone-error", "Please enter a valid 10-digit phone number.");
    isValid = false;
  }

  // Message check
  if (messageInput.value.trim() === "") {
    setError("message-error", "Please enter your message.");
    isValid = false;
  }

  if (isValid) {
    alert("✨ Thank you! Your message has been sent successfully. We will get back to you soon.");
    contactForm.reset();
  }
});

// --- 11. Initial Load Initialization ---
document.addEventListener("DOMContentLoaded", () => {
  renderMenu();
  updateCartUI();
});