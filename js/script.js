import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getFirestore, collection, getDocs } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyBAzYZkAe38VND1nhqnjdVvVFCXwHVwpns",
  authDomain: "chill-organic.firebaseapp.com",
  projectId: "chill-organic",
  storageBucket: "chill-organic.firebasestorage.app",
  messagingSenderId: "849163230766",
  appId: "1:849163230766:web:d2fb80a34b36320a5209bf",
  measurementId: "G-GWV6FWXYNG"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

function escapeHTML(str) {
  if (!str) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

const defaultProducts = [
  {
    name: "হলুদের গুঁড়া (২৫০ গ্রাম)",
    price: 150,
    desc: "১০০% খাঁটি ও প্রাকৃতিক পাহাড়ি হলুদ থেকে তৈরি। কোনো কৃত্রিম রং বা কেমিক্যাল ছাড়া সম্পূর্ণ স্বাস্থ্যসম্মত।",
    image: "images/GoldenTurmeric.png"
  },
  {
    name: "মরিচের গুঁড়া (২৫০ গ্রাম)",
    price: 150,
    desc: "বাছাইকৃত শুকনা লাল মরিচ থেকে তৈরি খাঁটি ও ঝাঁঝালো গুঁড়া। আপনার রান্নায় আনবে আসল স্বাদ ও সুন্দর রং।",
    image: "images/RedChiliPowder.png"
  }
];

let allProducts = [];

async function loadProductsFromDB() {
  const productListEl = document.getElementById('product-list');
  if (!productListEl) return;

  productListEl.innerHTML = "<p style='text-align:center;'>প্রোডাক্ট লোড হচ্ছে...</p>";
  try {
    const snap = await getDocs(collection(db, "products"));
    if (snap.empty) {
      allProducts = defaultProducts;
    } else {
      allProducts = [];
      snap.forEach(doc => allProducts.push(doc.data()));
    }
  } catch (err) {
    allProducts = defaultProducts;
  }
  renderProducts('');
}

function renderProducts(filterText = "") {
  const productListEl = document.getElementById('product-list');
  if (!productListEl) return;

  const products = allProducts.filter(p =>
    (p.name || "").toLowerCase().includes(filterText.toLowerCase())
  );

  productListEl.innerHTML = "";
  if (products.length === 0) {
    productListEl.innerHTML = "<p style='text-align:center;'>কোনো প্রোডাক্ট পাওয়া যায়নি।</p>";
    return;
  }

  products.forEach(p => {
    const safeName = escapeHTML(p.name);
    const safeDesc = escapeHTML(p.desc || '');
    const safeImage = escapeHTML(p.image);
    const safePrice = Number(p.price) || 0;

    productListEl.innerHTML += `
      <div class="horizontal-card">
        <span class="badge-best">In Stock</span>
        <img src="${safeImage}" alt="${safeName}">
        <div class="card-info">
          <h3>${safeName}</h3>
          <p class="prod-desc">${safeDesc}</p>
          <p class="price">${safePrice}৳</p>
          <div class="btn-group">
            <button class="btn-buy" onclick="buyNow('${safeName}', ${safePrice})">BUY NOW</button>
            <button class="btn-cart" onclick="addToCart('${safeName}', ${safePrice})">
              <i class="fa-solid fa-cart-shopping"></i> Add to cart
            </button>
          </div>
        </div>
      </div>
    `;
  });
}

function searchProducts() {
  const input = document.getElementById('search-input');
  if (input) renderProducts(input.value);
}

let cart = [];
try {
  const savedCart = localStorage.getItem('chill_cart');
  if (savedCart) cart = JSON.parse(savedCart);
} catch (e) {
  cart = [];
}

function saveCart() {
  localStorage.setItem('chill_cart', JSON.stringify(cart));
}

function toggleCart() {
  const drawer = document.getElementById('cart-drawer');
  if (drawer) drawer.classList.toggle('open');
}

function addToCart(name, price) {
  const existing = cart.find(item => item.name === name);
  if (existing) existing.qty += 1;
  else cart.push({ name, price: Number(price) || 0, qty: 1 });
  saveCart();
  updateCartUI();
  const drawer = document.getElementById('cart-drawer');
  if (drawer) drawer.classList.add('open');
}

function buyNow(name, price) {
  const existing = cart.find(item => item.name === name);
  if (!existing) cart.push({ name, price: Number(price) || 0, qty: 1 });
  saveCart();
  window.location.href = "checkout.html";
}

function changeQty(index, delta) {
  if (!cart[index]) return;
  cart[index].qty += delta;
  if (cart[index].qty <= 0) {
    cart.splice(index, 1);
  }
  saveCart();
  updateCartUI();
}

function removeFromCart(index) {
  cart.splice(index, 1);
  saveCart();
  updateCartUI();
}

function updateCartUI() {
  const cartItemsEl = document.getElementById('cart-items');
  const countEl = document.getElementById('cart-count');
  const subtotalEl = document.getElementById('cart-subtotal');

  let totalQty = 0;
  let totalPrice = 0;

  if (cartItemsEl) {
    if (cart.length === 0) {
      cartItemsEl.innerHTML = '<p class="empty-msg">আপনার কার্ট বর্তমানে খালি।</p>';
    } else {
      cartItemsEl.innerHTML = '';
      cart.forEach((item, index) => {
        totalQty += item.qty;
        totalPrice += item.price * item.qty;
        cartItemsEl.innerHTML += `
          <div class="cart-item-row" style="align-items:center;">
            <div>
              <strong>${escapeHTML(item.name)}</strong><br>
              <span>${item.price}৳</span>
            </div>
            <div style="display:flex; align-items:center; gap:6px;">
              <button onclick="changeQty(${index}, -1)" style="width:24px;height:24px;border:1px solid #d1d5db;background:#f3f4f6;cursor:pointer;border-radius:4px;">-</button>
              <span style="min-width:18px;text-align:center;font-weight:600;">${item.qty}</span>
              <button onclick="changeQty(${index}, 1)" style="width:24px;height:24px;border:1px solid #d1d5db;background:#f3f4f6;cursor:pointer;border-radius:4px;">+</button>
              <button onclick="removeFromCart(${index})" style="border:none;background:none;color:red;cursor:pointer;margin-left:4px;">✕</button>
            </div>
          </div>
        `;
      });
    }
  } else {
    cart.forEach(item => {
      totalQty += item.qty;
      totalPrice += item.price * item.qty;
    });
  }

  if (countEl) countEl.innerText = totalQty;
  if (subtotalEl) subtotalEl.innerText = totalPrice.toLocaleString() + '৳';
}

window.renderProducts = renderProducts;
window.searchProducts = searchProducts;
window.toggleCart = toggleCart;
window.addToCart = addToCart;
window.buyNow = buyNow;
window.changeQty = changeQty;
window.removeFromCart = removeFromCart;
window.escapeHTML = escapeHTML;

loadProductsFromDB();
updateCartUI();
