const API = 'http://localhost:5000/api';

function getToken() { return localStorage.getItem('token'); }
function getUser()  { const u = localStorage.getItem('user'); return u ? JSON.parse(u) : null; }
function logout()   { localStorage.clear(); window.location.href = '/login.html'; }

if (!getUser() || getUser().role_id !== 3) window.location.href = '/login.html';

async function loadBookings() {
  const list = document.getElementById('bookingsList');
  list.innerHTML = '<p style="color:#6B7280">Loading...</p>';
  try {
    const res      = await fetch(`${API}/bookings/mine`, { headers: { 'Authorization':`Bearer ${getToken()}` } });
    const bookings = await res.json();
    if (bookings.length === 0) {
      list.innerHTML = '<div class="empty-state"><p>No bookings yet. <a href="/index.html">Browse vendors →</a></p></div>';
      return;
    }
    list.innerHTML = bookings.map(b => `
      <div class="booking-card">
        <div class="booking-info">
          <div class="biz-name">${b.vendor_name}</div>
          <div class="service">${b.service_name}</div>
          <div class="meta">📅 ${b.slot_date} &nbsp; 🕐 ${b.start_time?.slice(0,5)} – ${b.end_time?.slice(0,5)}</div>
          <div class="price">₹${b.price}</div>
        </div>
        <button class="btn btn-danger btn-sm" onclick="cancelBooking(${b.id})">Cancel</button>
      </div>`).join('');
  } catch { list.innerHTML = '<p style="color:#EF4444">Failed to load bookings.</p>'; }
}

async function cancelBooking(id) {
  if (!confirm('Cancel this booking? The slot will be freed.')) return;
  try {
    const res = await fetch(`${API}/bookings/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization':`Bearer ${getToken()}` },
    });
    if (res.ok) loadBookings();
    else { const d = await res.json(); alert(d.message); }
  } catch { alert('Error cancelling booking'); }
}

loadBookings();