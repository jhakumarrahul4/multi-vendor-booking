const API = 'http://localhost:5000/api';

function getUser() { const u = localStorage.getItem('user'); return u ? JSON.parse(u) : null; }

function logout() { localStorage.clear(); window.location.href = '/login.html'; }

function renderNav() {
  const nav  = document.getElementById('navLinks');
  if (!nav) return;
  const user = getUser();
  if (!user) {
    nav.innerHTML = `<a href="/login.html">Login</a><a href="/signup.html" class="btn btn-primary btn-sm">Sign Up</a>`;
  } else if (user.role_id === 1) {
    nav.innerHTML = `<a href="/admin.html">Admin Panel</a><button class="btn btn-outline btn-sm" onclick="logout()">Logout</button>`;
  } else if (user.role_id === 2) {
    nav.innerHTML = `<a href="/vendor-dashboard.html">Dashboard</a><button class="btn btn-outline btn-sm" onclick="logout()">Logout</button>`;
  } else {
    nav.innerHTML = `<a href="/my-bookings.html">My Bookings</a><button class="btn btn-outline btn-sm" onclick="logout()">Logout</button>`;
  }
}

async function loadVendors(city = '', category = '') {
  const grid = document.getElementById('vendorGrid');
  if (!grid) return;
  grid.innerHTML = '<p style="color:#6B7280">Loading vendors...</p>';

  let url = `${API}/vendors?`;
  if (city)     url += `city=${encodeURIComponent(city)}&`;
  if (category) url += `category=${encodeURIComponent(category)}`;

  try {
    const res     = await fetch(url);
    const vendors = await res.json();
    if (vendors.length === 0) {
      grid.innerHTML = '<div class="empty-state"><p>No vendors found.</p></div>';
      return;
    }
    grid.innerHTML = vendors.map(v => `
      <div class="vendor-card" onclick="window.location.href='/vendor-profile.html?id=${v.id}'">
        <span class="category-badge">${v.category || 'General'}</span>
        <h3>${v.business_name || 'Unnamed Business'}</h3>
        <p class="city">📍 ${v.city || 'Location not set'}</p>
        <p class="desc">${v.description || 'No description available.'}</p>
        <p class="hours">🕐 ${v.open_time?.slice(0,5) || '--'} – ${v.close_time?.slice(0,5) || '--'}</p>
        <button class="btn btn-primary btn-sm">View Services →</button>
      </div>
    `).join('');
  } catch {
    grid.innerHTML = '<div class="empty-state"><p>Failed to load vendors.</p></div>';
  }
}

renderNav();
loadVendors();

document.getElementById('cityFilter')?.addEventListener('input', (e) => {
  loadVendors(e.target.value, document.getElementById('categoryFilter')?.value);
});
document.getElementById('categoryFilter')?.addEventListener('change', (e) => {
  loadVendors(document.getElementById('cityFilter')?.value, e.target.value);
});