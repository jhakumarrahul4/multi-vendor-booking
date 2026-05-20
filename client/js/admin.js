const API = 'http://localhost:5000/api';

function getToken() { return localStorage.getItem('token'); }
function getUser()  { const u = localStorage.getItem('user'); return u ? JSON.parse(u) : null; }
function logout()   { localStorage.clear(); window.location.href = '/login.html'; }

if (!getUser() || getUser().role_id !== 1) window.location.href = '/login.html';

function authHeaders() {
  return { 'Content-Type':'application/json', 'Authorization':`Bearer ${getToken()}` };
}

document.querySelectorAll('.sidebar-item').forEach(item => {
  item.addEventListener('click', () => {
    document.querySelectorAll('.sidebar-item').forEach(i => i.classList.remove('active'));
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    item.classList.add('active');
    const target = item.dataset.target;
    document.getElementById(target)?.classList.add('active');
    if (target === 'vendorsSection')  loadVendors();
    if (target === 'bookingsSection') loadBookings();
    if (target === 'revenueSection')  loadRevenue();
  });
});

async function loadRevenue() {
  try {
    const res  = await fetch(`${API}/admin/revenue`, { headers: authHeaders() });
    const data = await res.json();
    document.getElementById('totalRevenue').textContent  = `₹${parseFloat(data.total_revenue).toFixed(2)}`;
    document.getElementById('totalBookings').textContent = data.total_bookings;
    document.getElementById('activeVendors').textContent = data.active_vendors;
  } catch {}
}

async function loadVendors() {
  try {
    const res     = await fetch(`${API}/admin/vendors`, { headers: authHeaders() });
    const vendors = await res.json();
    document.getElementById('vendorTable').innerHTML = vendors.length === 0
      ? '<tr><td colspan="6" style="text-align:center;color:#6B7280;padding:20px">No vendors yet</td></tr>'
      : vendors.map(v => `
          <tr>
            <td>${v.owner_name}</td>
            <td>${v.business_name || '—'}</td>
            <td>${v.category || '—'}</td>
            <td>${v.city || '—'}</td>
            <td><span class="badge ${v.is_approved ? 'badge-green' : 'badge-yellow'}">${v.is_approved ? 'Approved' : 'Pending'}</span></td>
            <td>${!v.is_approved
              ? `<button class="btn btn-primary btn-sm" onclick="approveVendor(${v.id},true)">Approve</button>`
              : `<button class="btn btn-danger btn-sm"  onclick="approveVendor(${v.id},false)">Revoke</button>`
            }</td>
          </tr>`).join('');
  } catch {}
}

async function approveVendor(id, approve) {
  try {
    await fetch(`${API}/admin/vendors/${id}/approve`, {
      method:'PUT', headers: authHeaders(), body: JSON.stringify({ approve })
    });
    loadVendors();
  } catch {}
}

async function loadBookings() {
  try {
    const res      = await fetch(`${API}/admin/bookings`, { headers: authHeaders() });
    const bookings = await res.json();
    document.getElementById('bookingsTable').innerHTML = bookings.length === 0
      ? '<tr><td colspan="5" style="text-align:center;color:#6B7280;padding:20px">No bookings yet</td></tr>'
      : bookings.map(b => `
          <tr>
            <td>${b.customer_name}</td>
            <td>${b.vendor_name}</td>
            <td>${b.service_name}</td>
            <td>${b.slot_date}</td>
            <td>₹${b.price}</td>
          </tr>`).join('');
  } catch {}
}

loadRevenue();