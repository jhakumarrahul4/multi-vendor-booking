const API = 'http://localhost:5000/api';

function getToken() { return localStorage.getItem('token'); }
function getUser()  { const u = localStorage.getItem('user'); return u ? JSON.parse(u) : null; }
function logout()   { localStorage.clear(); window.location.href = '/login.html'; }

if (!getUser() || getUser().role_id !== 2) window.location.href = '/login.html';

function authHeaders() {
  return { 'Content-Type': 'application/json', 'Authorization': `Bearer ${getToken()}` };
}

function showMsg(id, text, type) {
  const el = document.getElementById(id);
  if (!el) return;
  el.textContent = text;
  el.className = `msg ${type}`;
  el.style.display = 'block';
  setTimeout(() => el.style.display = 'none', 3000);
}

// Sidebar navigation
document.querySelectorAll('.sidebar-item').forEach(item => {
  item.addEventListener('click', () => {
    document.querySelectorAll('.sidebar-item').forEach(i => i.classList.remove('active'));
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    item.classList.add('active');
    const target = item.dataset.target;
    document.getElementById(target)?.classList.add('active');
    if (target === 'servicesSection') loadServices();
    if (target === 'slotsSection')    loadServices();
    if (target === 'bookingsSection') loadBookings();
    if (target === 'revenueSection')  loadRevenue();
  });
});

// Load profile into form
async function loadProfile() {
  try {
    const res = await fetch(`${API}/vendors/my`, { headers: authHeaders() });
    const v   = await res.json();
    if (v.business_name) document.getElementById('f_business_name').value = v.business_name;
    if (v.category)      document.getElementById('f_category').value = v.category;
    if (v.city)          document.getElementById('f_city').value = v.city;
    if (v.description)   document.getElementById('f_description').value = v.description;
    if (v.open_time)     document.getElementById('f_open_time').value = v.open_time.slice(0,5);
    if (v.close_time)    document.getElementById('f_close_time').value = v.close_time.slice(0,5);
  } catch {}
}

// Save storefront
document.getElementById('storefrontForm')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const body = {
    business_name: document.getElementById('f_business_name').value,
    category:      document.getElementById('f_category').value,
    city:          document.getElementById('f_city').value,
    description:   document.getElementById('f_description').value,
    open_time:     document.getElementById('f_open_time').value,
    close_time:    document.getElementById('f_close_time').value,
  };
  try {
    const res  = await fetch(`${API}/vendors/setup`, { method:'POST', headers: authHeaders(), body: JSON.stringify(body) });
    const data = await res.json();
    showMsg('storefrontMsg', data.message, res.ok ? 'success' : 'error');
  } catch { showMsg('storefrontMsg', 'Error saving', 'error'); }
});

// Load services list + fill dropdown
async function loadServices() {
  try {
    const res      = await fetch(`${API}/services/my`, { headers: authHeaders() });
    const services = await res.json();
    const list     = document.getElementById('servicesList');

    list.innerHTML = services.length === 0
      ? '<p style="color:#6B7280;font-size:13px">No services yet. Add one above.</p>'
      : services.map(s => `
          <div class="service-item">
            <div class="info">
              <div class="name">${s.name}</div>
              <div class="meta">${s.duration_minutes} min &bull; ₹${s.price}</div>
            </div>
            <button class="btn btn-danger btn-sm" onclick="deleteService(${s.id})">Delete</button>
          </div>`).join('');

    // Populate slot generation dropdown
    const select = document.getElementById('slot_service_id');
    if (select) {
      select.innerHTML = '<option value="">Select a service</option>' +
        services.map(s => `<option value="${s.id}">${s.name} (${s.duration_minutes} min)</option>`).join('');
    }
  } catch {}
}

// Add service
document.getElementById('serviceForm')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const body = {
    name:             document.getElementById('s_name').value,
    duration_minutes: parseInt(document.getElementById('s_duration').value),
    price:            parseFloat(document.getElementById('s_price').value),
  };
  try {
    const res = await fetch(`${API}/services`, { method:'POST', headers: authHeaders(), body: JSON.stringify(body) });
    if (res.ok) { e.target.reset(); loadServices(); showMsg('serviceMsg', 'Service added!', 'success'); }
    else { const d = await res.json(); showMsg('serviceMsg', d.message, 'error'); }
  } catch { showMsg('serviceMsg', 'Error adding service', 'error'); }
});

async function deleteService(id) {
  if (!confirm('Delete this service?')) return;
  try {
    await fetch(`${API}/services/${id}`, { method:'DELETE', headers: authHeaders() });
    loadServices();
  } catch {}
}

// Generate slots
document.getElementById('slotForm')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const body = {
    service_id: parseInt(document.getElementById('slot_service_id').value),
    slot_date:  document.getElementById('slot_date').value,
  };
  try {
    const res  = await fetch(`${API}/slots/generate`, { method:'POST', headers: authHeaders(), body: JSON.stringify(body) });
    const data = await res.json();
    showMsg('slotMsg', data.message, res.ok ? 'success' : 'error');
  } catch { showMsg('slotMsg', 'Error generating slots', 'error'); }
});

// Load bookings table
async function loadBookings() {
  try {
    const res      = await fetch(`${API}/vendors/my-bookings`, { headers: authHeaders() });
    const bookings = await res.json();
    const tbody    = document.getElementById('bookingsTable');
    tbody.innerHTML = bookings.length === 0
      ? '<tr><td colspan="5" style="text-align:center;color:#6B7280;padding:20px">No bookings yet</td></tr>'
      : bookings.map(b => `
          <tr>
            <td>${b.customer_name}</td>
            <td>${b.service_name}</td>
            <td>${b.slot_date}</td>
            <td>${b.start_time?.slice(0,5)} – ${b.end_time?.slice(0,5)}</td>
            <td><span class="badge badge-green">Confirmed</span></td>
          </tr>`).join('');
  } catch {}
}

// Load revenue
async function loadRevenue() {
  try {
    const res  = await fetch(`${API}/vendors/my-revenue`, { headers: authHeaders() });
    const data = await res.json();
    document.getElementById('totalRevenue').textContent = `₹${parseFloat(data.total).toFixed(2)}`;
    document.getElementById('totalBookings').textContent = data.count || 0;
  } catch {}
}

// Init
const user = getUser();
document.getElementById('vendorWelcome').textContent = `Hello, ${user?.name}`;
loadProfile();