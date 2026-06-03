// Cloud & Brew frontend (SPA) + backend integration

const API_BASE = '';

let products = [];
let cart = [];
let currentUser = null;

const els = {
  app: document.getElementById('app'),
  cartCount: document.getElementById('cartCount'),
  themeToggle: document.getElementById('themeToggle'),
  profileAvatar: document.getElementById('profileAvatar'),
  profileUpload: document.getElementById('profileUpload')
};

// -------------------- Utils --------------------
function safeText(s) {
  return String(s ?? '');
}

function initTheme() {
  const theme = localStorage.getItem('theme');
  if (theme === 'dark') document.body.classList.add('dark');
}

function persistTheme() {
  localStorage.setItem('theme', document.body.classList.contains('dark') ? 'dark' : 'light');
}

function showToast(msg, type = 'amber') {
  const bg = type === 'green' ? '#2c5f2d' : type === 'red' ? '#ef4444' : '#d97706';
  const toast = document.createElement('div');
  toast.className = `fixed bottom-24 left-1/2 transform -translate-x-1/2 text-white px-5 py-2 rounded-full shadow-xl z-50 text-sm font-bold animate-bounce`;
  toast.style.background = bg;
  toast.innerText = msg;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 2000);
}

function updateCartBadge() {
  const count = cart.reduce((s, i) => s + (i.qty || 0), 0);
  if (els.cartCount) els.cartCount.innerText = count;
}

function addToCart(productId) {
  const p = products.find((x) => x.id === productId);
  if (!p) return;
  const existing = cart.find((i) => i.id === p.id);
  if (existing) existing.qty = (existing.qty || 0) + 1;
  else cart.push({ ...p, qty: 1 });
  saveCart();
  updateCartBadge();
  showToast(`${p.name} added to cart!`);
}

function saveCart() {
  localStorage.setItem('cloudbrew_cart', JSON.stringify(cart));
  updateCartBadge();
}

function loadCart() {
  cart = JSON.parse(localStorage.getItem('cloudbrew_cart') || '[]');
  updateCartBadge();
}

function setCurrentUser(user) {
  currentUser = user;
  if (user) localStorage.setItem('cloudbrew_user', JSON.stringify(user));
  else localStorage.removeItem('cloudbrew_user');
}

function loadCurrentUser() {
  currentUser = JSON.parse(localStorage.getItem('cloudbrew_user') || 'null');
}

function navigate(page) {
  window.history.pushState({}, '', '#' + page);
  renderPage(page);
}

function AOSRefresh() {
  if (typeof window.AOS !== 'undefined') window.AOS.refresh();
}

// -------------------- Backend API --------------------
async function apiGetProducts() {
  const res = await fetch(`${API_BASE}/api/products`);
  if (!res.ok) throw new Error('Failed to load products');
  const data = await res.json();
  products = data.products || [];
}

async function apiRegister({ email, name, password }) {
  const res = await fetch(`${API_BASE}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, name, password })
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.error || 'Register failed');
  return data.user;
}

async function apiLogin({ email, password }) {
  const res = await fetch(`${API_BASE}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.error || 'Login failed');
  return data.user;
}

async function apiUploadProfilePic({ userId, dataUrl }) {
  const res = await fetch(`${API_BASE}/api/profile/pic`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId, dataUrl })
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.error || 'Upload failed');
  return data.user;
}

async function apiCheckout({ userId, items }) {
  const res = await fetch(`${API_BASE}/api/cart/checkout`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId, items })
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.error || 'Checkout failed');
  return data.order;
}

async function apiAdminStats() {
  const res = await fetch(`${API_BASE}/api/admin/stats`);
  const data = await res.json();
  return data;
}

async function apiAdminOrders() {
  const res = await fetch(`${API_BASE}/api/admin/orders`);
  const data = await res.json();
  return data.orders || [];
}

// -------------------- Pages --------------------
function renderHome() {
  els.app.innerHTML = `
    <div class="hero-gradient text-white relative overflow-hidden">
      <div class="max-w-7xl mx-auto px-6 py-20 md:py-28">
        <div class="flex flex-col md:flex-row justify-between items-center gap-8">
          <div class="md:w-full text-center md:text-left" data-aos="fade-right">
            <h1 class="text-5xl md:text-7xl font-black drop-shadow-lg">Cloud & Brew</h1>
            <p class="text-2xl md:text-3xl mt-3 italic font-light">"Relax, Sip, and Vape in One Place."</p>
            <div class="flex flex-wrap justify-center md:justify-start gap-4 mt-8">
              <button class="px-7 py-3 bg-white text-amber-800 font-bold rounded-full shadow-xl hover:scale-105 transition flex items-center gap-2" data-nav="products"><i class="fas fa-store"></i> Shop Now</button>
              <button class="px-7 py-3 bg-amber-600 text-white font-bold rounded-full shadow-xl hover:bg-amber-500 transition flex items-center gap-2" data-nav="products"><i class="fas fa-mug-hot"></i> Order Coffee</button>
              <button class="px-7 py-3 border-2 border-white font-bold rounded-full hover:bg-white hover:text-amber-800 transition flex items-center gap-2" data-nav="contact"><i class="fas fa-headset"></i> Contact Us</button>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="max-w-6xl mx-auto px-6 py-16 text-center" data-aos="fade-up">
      <div class="bg-white/40 dark:bg-gray-800/40 backdrop-blur-sm p-8 rounded-3xl shadow-lg">
        <h2 class="text-4xl font-bold bg-gradient-to-r from-amber-700 to-amber-500 bg-clip-text text-transparent">A Unique Fusion Experience</h2>
        <p class="text-gray-700 dark:text-gray-200 mt-4 text-lg max-w-2xl mx-auto">At Cloud & Brew, premium specialty coffee meets modern vape culture. Enjoy artisanal espresso while exploring curated vape hardware and e-liquids.</p>
        <div class="flex justify-center gap-6 mt-8 text-amber-700 dark:text-amber-400 text-5xl"><i class="fas fa-mug-hot"></i><i class="fas fa-plus"></i><i class="fas fa-cloud-upload-alt"></i></div>
      </div>
    </div>
  `;
  bindNavButtons();
  AOSRefresh();
}

function renderAbout() {
  els.app.innerHTML = `
    <div class="max-w-6xl mx-auto px-6 py-12" data-aos="fade-up">
      <div class="bg-white dark:bg-gray-800 rounded-3xl shadow-xl p-8">
        <h2 class="text-4xl font-bold text-center text-amber-700">About Us</h2>
        <div class="grid md:grid-cols-2 gap-10 mt-8">
          <div>
            <h3 class="text-2xl font-semibold flex items-center gap-2"><i class="fas fa-seedling text-green-600"></i> Background</h3>
            <p class="mt-2">Founded in 2023, Cloud & Brew redefines social relaxation. We bring together ethically sourced coffee beans and curated vape brands known for safety & innovation.</p>
            <h3 class="text-2xl font-semibold mt-6 flex gap-2"><i class="fas fa-bullseye text-red-500"></i> Mission</h3>
            <p>Delight every guest with exceptional coffee, cutting-edge vape selections, and a cozy environment.</p>
            <h3 class="text-2xl font-semibold mt-6"><i class="fas fa-eye text-blue-500"></i> Vision</h3>
            <p>Lead as the top hybrid lifestyle brand, blending café culture with vape retail.</p>
          </div>
          <div>
            <h3 class="text-2xl font-semibold">Why Choose Us?</h3>
            <ul class="list-disc list-inside space-y-2 mt-2">
              <li class="text-lg">✓ Premium arabica beans, fresh roasted weekly</li>
              <li class="text-lg">✓ 100% authentic vape hardware & liquids</li>
              <li class="text-lg">✓ Knowledgeable staff & baristas</li>
              <li class="text-lg">✓ Lounge seating, free WiFi</li>
              <li class="text-lg">✓ Membership perks with instant rewards</li>
            </ul>
            <div class="mt-6 rounded-xl shadow-lg bg-amber-100 dark:bg-gray-700 h-64 flex items-center justify-center text-amber-700 dark:text-amber-300 font-bold"><i class="fas fa-coffee text-3xl"></i></div>
          </div>
        </div>
      </div>
    </div>
  `;
  AOSRefresh();
}

function productCard(p) {
  return `
    <div class="product-card bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden border border-amber-100 dark:border-amber-800 flex flex-col">
      <img src="${safeText(p.img)}" class="h-48 w-full object-cover">
      <div class="p-4">
        <h3 class="font-bold text-xl">${safeText(p.name)}</h3>
        <p class="text-gray-500 dark:text-gray-300 text-sm">${safeText(p.desc)}</p>
        <div class="flex justify-between items-center mt-4">
          <span class="text-amber-600 font-extrabold text-xl">$${Number(p.price).toFixed(2)}</span>
          <button class="bg-gradient-to-r from-amber-600 to-amber-500 text-white px-4 py-2 rounded-full shadow-md hover:shadow-lg transition flex gap-2 items-center" data-add="${safeText(p.id)}"><i class="fas fa-cart-plus"></i> Add</button>
        </div>
      </div>
    </div>
  `;
}

function renderProducts() {
  const coffeeItems = products.filter((p) => p.category === 'coffee' || p.category === 'non-coffee' || p.category === 'pastry');
  const vapeItems = products.filter((p) => p.category === 'vape');

  els.app.innerHTML = `
    <div class="max-w-7xl mx-auto px-6 py-10">
      <h2 class="text-4xl font-bold text-center text-transparent bg-clip-text bg-gradient-to-r from-amber-800 to-amber-500">Our Menu & Vape Collection</h2>
      <div class="mt-12">
        <h3 class="text-2xl font-bold border-l-8 border-amber-500 pl-4 mb-5">☕ Coffee & Snacks</h3>
        <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">${coffeeItems.map(productCard).join('')}</div>
      </div>
      <div class="mt-16">
        <h3 class="text-2xl font-bold border-l-8 border-emerald-500 pl-4 mb-5">💨 Vape Shop</h3>
        <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">${vapeItems.map(productCard).join('')}</div>
      </div>
    </div>
  `;

  bindProductAddButtons();
  AOSRefresh();
}

function renderBusinessPlan() {
  els.app.innerHTML = `
    <div class="max-w-5xl mx-auto px-6 py-12 space-y-6 bg-white/50 dark:bg-gray-800/50 rounded-3xl m-6">
      <h2 class="text-3xl font-bold text-amber-700">Business Plan</h2>
      <div class="grid md:grid-cols-2 gap-6">
        <div class="p-4 bg-amber-50 dark:bg-gray-700 rounded-2xl"><h3 class="font-bold">Executive Summary</h3><p>Cloud & Brew is a unique lifestyle destination combining premium coffee with modern vape retail, targeting young professionals and hobbyists.</p></div>
        <div class="p-4 bg-amber-50 dark:bg-gray-700 rounded-2xl"><h3 class="font-bold">Revenue Streams</h3><p>Coffee, vape devices, e-liquids, accessories, online orders, membership programs.</p></div>
        <div class="p-4 bg-amber-50 dark:bg-gray-700 rounded-2xl"><h3 class="font-bold">SWOT</h3><p>Strengths: Unique concept, dual revenue. Weakness: regulations. Opportunities: growing coffee culture, online sales expansion. Threats: competition.</p></div>
        <div class="p-4 bg-amber-50 dark:bg-gray-700 rounded-2xl"><h3 class="font-bold">Marketing Strategy</h3><p>Social media, loyalty program, local events, influencer partnerships.</p></div>
      </div>
    </div>
  `;
  AOSRefresh();
}

function renderGallery() {
  els.app.innerHTML = `
    <div class="max-w-7xl mx-auto px-6 py-12">
      <h2 class="text-4xl font-bold text-center text-amber-700">📸 Gallery</h2>
      <div class="grid grid-cols-2 md:grid-cols-4 gap-5 mt-8">${[1,2,3,4,5,6,7,8].map(i => `<div class="rounded-2xl overflow-hidden shadow-xl hover:scale-105 transition bg-amber-100 dark:bg-gray-700 h-56 flex items-center justify-center text-amber-700 dark:text-amber-300 font-bold"><i class="fas fa-image"></i></div>`).join('')}</div>
    </div>
  `;
  AOSRefresh();
}

function renderContact() {
  els.app.innerHTML = `
    <div class="max-w-6xl mx-auto px-6 py-12 grid md:grid-cols-2 gap-12">
      <div class="bg-white dark:bg-gray-800 p-8 rounded-3xl shadow">
        <h2 class="text-3xl font-bold">📞 Contact Us</h2>
        <form id="contactForm" class="mt-6 space-y-4">
          <input type="text" placeholder="Your Name" class="w-full p-3 border rounded-xl" required>
          <input type="email" placeholder="Email" class="w-full p-3 border rounded-xl" required>
          <textarea rows="3" placeholder="Message" class="w-full p-3 border rounded-xl"></textarea>
          <button type="submit" class="bg-amber-600 text-white px-6 py-2 rounded-full w-full font-bold">Send Message <i class="fas fa-paper-plane"></i></button>
        </form>
        <div class="mt-6">
          <p><i class="fas fa-phone text-amber-600"></i> 09953069825</p>
          <p><i class="fas fa-envelope text-amber-600"></i> mardenbarangan0728@gmail.com</p>
          <p><i class="far fa-clock"></i> Mon-Fri 8am-9pm, Sat-Sun 9am-10pm</p>
        </div>
      </div>
      <div><iframe class="w-full h-80 rounded-2xl shadow-xl" src="https://maps.google.com/maps?q=Philippines&t=&z=6&ie=UTF8&iwloc=&output=embed"></iframe></div>
    </div>
  `;
  document.getElementById('contactForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    alert('✨ Message sent! We will get back soon.');
  });
  AOSRefresh();
}

function renderMembership() {
  els.app.innerHTML = `
    <div class="max-w-lg mx-auto bg-gradient-to-br from-amber-50 to-white dark:from-gray-800 dark:to-gray-900 rounded-3xl shadow-2xl p-8 my-12">
      <h2 class="text-3xl font-bold text-center text-amber-700">✨ Loyalty Rewards</h2>
      ${currentUser ? `
        <p class="text-center mt-4">Welcome back <span class="font-bold">${safeText(currentUser.name)}</span>! 🎉 You have <span class="text-amber-600 text-2xl font-black">${safeText(currentUser.points)}</span> points.</p>
        <div class="mt-6 bg-amber-100 p-4 rounded-2xl">Earn 10 points per $1 spent. Redeem 500 points for $5 off.</div>
        <button id="logoutMem" class="mt-4 bg-gray-500 text-white p-2 rounded-full w-full">Logout</button>
      ` : `
        <form id="loginReg">
          <input id="memEmail" placeholder="Email" class="w-full p-3 border rounded-xl my-2">
          <input id="memName" placeholder="Full Name (for register)" class="w-full p-3 border rounded-xl">
          <input id="memPwd" type="password" placeholder="Password" class="w-full p-3 border rounded-xl my-2">
          <button id="loginBtn" type="button" class="bg-amber-600 w-full mt-3 p-3 rounded-xl text-white font-bold">Login / Register</button>
        </form>
        <p class="text-sm mt-3">Register to get 100 bonus points + birthday reward!</p>
      `}
      <div id="loyaltyMsg"></div>
    </div>
  `;

  const logoutBtn = document.getElementById('logoutMem');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      setCurrentUser(null);
      renderMembership();
    });
    return;
  }

  const loginBtn = document.getElementById('loginBtn');
  if (loginBtn) {
    loginBtn.addEventListener('click', async () => {
      const email = document.getElementById('memEmail').value;
      const name = document.getElementById('memName').value;
      const pwd = document.getElementById('memPwd').value;
      if (!email || !pwd) return alert('Email and password are required');

      // Try login first; if fails, register.
      try {
        const user = await apiLogin({ email, password: pwd });
        setCurrentUser(user);
        alert(`Welcome back ${user.name}`);
        renderMembership();
      } catch (e) {
        try {
          const user = await apiRegister({ email, name, password: pwd });
          setCurrentUser(user);
          alert('Registered! +100 points');
          renderMembership();
        } catch (e2) {
          alert(e2?.message || 'Login/Register failed');
        }
      }
    });
  }

  AOSRefresh();
}

function renderCart() {
  if (cart.length === 0) {
    els.app.innerHTML = `<div class="text-center py-32"><i class="fas fa-shopping-cart text-7xl text-gray-400"></i><p class="mt-4">Your cart feels light, grab a coffee or vape!</p></div>`;
    return;
  }

  const total = cart.reduce((s, i) => s + (Number(i.price) || 0) * (Number(i.qty) || 0), 0);

  els.app.innerHTML = `
    <div class="max-w-4xl mx-auto px-6 py-10">
      <div class="bg-white dark:bg-gray-800 rounded-3xl shadow-xl p-6">
        <h2 class="text-3xl font-bold">🛒 Your Order</h2>
        <div class="mt-6 space-y-4" id="cartItems">${cart.map(i => `
          <div class="flex justify-between items-center border-b pb-3">
            <div>
              <p class="font-bold">${safeText(i.name)}</p>
              <p>$${Number(i.price).toFixed(2)} x ${Number(i.qty)}</p>
            </div>
            <div>
              <button class="bg-gray-300 dark:bg-gray-600 px-3 py-1 rounded-full" data-cart-delta="${safeText(i.id)}:-1">-</button>
              <span class="mx-3">${Number(i.qty)}</span>
              <button class="bg-gray-300 dark:bg-gray-600 px-3 py-1 rounded-full" data-cart-delta="${safeText(i.id)}:1">+</button>
              <button class="ml-4 text-red-500" data-cart-remove="${safeText(i.id)}"><i class="fas fa-trash"></i></button>
            </div>
          </div>
        `).join('')}</div>
        <div class="text-right text-2xl font-extrabold mt-6">Total: $${total.toFixed(2)}</div>
        <button id="checkoutBtn" class="bg-green-600 w-full py-3 rounded-xl text-white font-bold mt-4 shadow-lg"><i class="fas fa-lock"></i> Secure Checkout</button>
      </div>
    </div>
  `;

  document.querySelectorAll('[data-cart-delta]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const [id, deltaStr] = btn.getAttribute('data-cart-delta').split(':');
      const delta = Number(deltaStr);
      cart = cart.map((x) => (x.id === id ? { ...x, qty: (x.qty || 0) + delta } : x)).filter((x) => (x.qty || 0) > 0);
      saveCart();
      renderCart();
    });
  });

  document.querySelectorAll('[data-cart-remove]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-cart-remove');
      cart = cart.filter((x) => x.id !== id);
      saveCart();
      renderCart();
    });
  });

  document.getElementById('checkoutBtn')?.addEventListener('click', async () => {
    if (cart.length === 0) return;
    const userId = currentUser?.id || null;
    try {
      const order = await apiCheckout({ userId, items: cart });
      cart = [];
      saveCart();
      if (currentUser && order?.order?.id) {
        // no-op (kept simple)
      }
      alert(`✅ Order placed! ${order?.id || ''}.`);
      // refresh user points by re-login is not implemented; we can reload from localStorage only.
      renderCart();
    } catch (e) {
      alert(e?.message || 'Checkout failed');
    }
  });

  AOSRefresh();
}

function renderAdminDashboard() {
  els.app.innerHTML = `<div class="max-w-7xl mx-auto px-6 py-8"><h2 class="text-3xl font-bold text-amber-700">Admin Dashboard</h2><div class="grid md:grid-cols-4 gap-6 mt-6"><div class="bg-white dark:bg-gray-800 p-5 rounded-2xl shadow"><h3>📊 Sales Reports</h3><p id="stRevenue">Revenue: ...</p><p id="stOrders">Orders: ...</p></div><div class="bg-white dark:bg-gray-800 p-5 rounded-2xl shadow"><h3>📦 Orders</h3><p>Total: <span id="stTotalOrders">...</span></p><button id="viewOrdersBtn" class="text-amber-600">View Orders</button></div><div class="bg-white dark:bg-gray-800 p-5 rounded-2xl shadow"><h3>👥 Customers</h3><p>Registered: <span id="stUsersCount">...</span></p></div><div class="bg-white dark:bg-gray-800 p-5 rounded-2xl shadow"><h3>📦 Inventory</h3><p>Products: <span id="stProductsCount">...</span></p></div></div><div id="adminDetailPanel" class="mt-8"></div></div>`;

  (async () => {
    try {
      const stats = await apiAdminStats();
      document.getElementById('stRevenue').innerText = `Revenue: $${Number(stats.totalSales || 0).toFixed(2)}`;
      document.getElementById('stOrders').innerText = `Orders: ${safeText(stats.ordersCount)}`;
      document.getElementById('stTotalOrders').innerText = safeText(stats.ordersCount);
      document.getElementById('stUsersCount').innerText = safeText(stats.usersCount);
      document.getElementById('stProductsCount').innerText = safeText(stats.productsCount);

      document.getElementById('viewOrdersBtn')?.addEventListener('click', async () => {
        const orders = await apiAdminOrders();
        document.getElementById('adminDetailPanel').innerHTML = `<pre class="bg-gray-100 p-4 rounded">${JSON.stringify(orders, null, 2)}</pre>`;
      });
    } catch (e) {
      document.getElementById('adminDetailPanel').innerHTML = `<p class="text-red-600">Failed to load admin data</p>`;
    }
  })();

  AOSRefresh();
}

function bindNavButtons() {
  document.querySelectorAll('[data-nav]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      navigate(btn.getAttribute('data-nav'));
    });
  });
}

function bindProductAddButtons() {
  document.querySelectorAll('[data-add]').forEach((btn) => {
    btn.addEventListener('click', () => addToCart(btn.getAttribute('data-add')));
  });
}

function renderPage(page) {
  if (page === 'home') return renderHome();
  if (page === 'about') return renderAbout();
  if (page === 'products') return renderProducts();
  if (page === 'business-plan') return renderBusinessPlan();
  if (page === 'gallery') return renderGallery();
  if (page === 'contact') return renderContact();
  if (page === 'admin') return renderAdminDashboard();
  if (page === 'cart') return renderCart();
  if (page === 'membership') return renderMembership();
  return renderHome();
}

function initNavigationGlobal() {
  document.querySelectorAll('.nav-link').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      navigate(link.dataset.page);
    });
  });
}

function initEventHandlers() {
  els.themeToggle?.addEventListener('click', () => {
    document.body.classList.toggle('dark');
    persistTheme();
  });

  els.profileUpload?.addEventListener('change', async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    if (!currentUser) {
      alert('Login/Register first to save profile picture');
      return;
    }

    const reader = new FileReader();
    reader.onload = async (ev) => {
      const dataUrl = ev.target.result;
      try {
        const user = await apiUploadProfilePic({ userId: currentUser.id, dataUrl });
        setCurrentUser(user);
        els.profileAvatar.src = user.profilePic;
        showToast('Profile picture updated! 🎉', 'green');
      } catch (err) {
        alert(err?.message || 'Upload failed');
      }
    };
    reader.readAsDataURL(file);
  });
}

async function initApp() {
  initTheme();
  initNavigationGlobal();
  initEventHandlers();

  loadCart();
  loadCurrentUser();
  if (currentUser?.profilePic) els.profileAvatar.src = currentUser.profilePic;

  // fetch products from backend
  try {
    await apiGetProducts();
  } catch (e) {
    els.app.innerHTML = `<div class="max-w-3xl mx-auto px-6 py-12"><p class="text-red-600 font-bold">Failed to load products. Is the backend running?</p></div>`;
    return;
  }

  window.addEventListener('popstate', () => renderPage(window.location.hash.slice(1) || 'home'));

  // initial
  renderPage(window.location.hash.slice(1) || 'home');
  // Also set global handlers for hero buttons
  bindNavButtons();
}

initApp();
