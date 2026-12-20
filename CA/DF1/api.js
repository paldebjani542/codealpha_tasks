const API_BASE = '/api';

function getToken() {
  return localStorage.getItem('auracart_token');
}

function getUser() {
  try {
    return JSON.parse(localStorage.getItem('auracart_user') || 'null');
  } catch {
    return null;
  }
}

function setSession(token, user) {
  localStorage.setItem('auracart_token', token);
  localStorage.setItem('auracart_user', JSON.stringify(user));
}

function clearSession() {
  localStorage.removeItem('auracart_token');
  localStorage.removeItem('auracart_user');
}

function getCart() {
  try {
    return JSON.parse(localStorage.getItem('auracart_cart') || '[]');
  } catch {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem('auracart_cart', JSON.stringify(cart));
  updateNavbar();
}

function addToCart(product, quantity = 1) {
  const cart = getCart();
  const existing = cart.find((item) => item.id === product.id);
  if (existing) {
    existing.quantity = Math.min(product.stock, existing.quantity + quantity);
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      stock: product.stock,
      quantity: Math.min(product.stock, quantity)
    });
  }
  saveCart(cart);
  showToast(`Added "${product.name}" to cart`);
}

function formatINR(amount) {
  return '₹' + Number(amount).toLocaleString('en-IN');
}

function showToast(message) {
  let toast = document.getElementById('toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2500);
}

async function apiRequest(endpoint, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  const token = getToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(`${API_BASE}${endpoint}`, { ...options, headers });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Something went wrong');
  return data;
}

function updateNavbar() {
  const cart = getCart();
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  const badge = document.getElementById('cart-count');
  if (badge) badge.textContent = count;

  const authSlot = document.getElementById('auth-slot');
  if (!authSlot) return;

  const user = getUser();
  if (user) {
    authSlot.innerHTML = `
      <a href="/orders.html">My Orders</a>
      <span style="font-size:0.9rem;color:#0f172a;font-weight:700;">Hi, ${user.name.split(' ')[0]}</span>
      <button class="nav-btn" id="logout-btn">Logout</button>
    `;
    document.getElementById('logout-btn').addEventListener('click', () => {
      clearSession();
      showToast('Logged out successfully');
      setTimeout(() => (window.location.href = '/'), 500);
    });
  } else {
    authSlot.innerHTML = `<a href="/auth.html">Login / Register</a>`;
  }
}

document.addEventListener('DOMContentLoaded', updateNavbar);
