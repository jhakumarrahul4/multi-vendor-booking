const API = 'http://localhost:5000/api';

function getToken() { return localStorage.getItem('token'); }
function getUser()  { const u = localStorage.getItem('user'); return u ? JSON.parse(u) : null; }

const params    = new URLSearchParams(window.location.search);
const vendorId  = params.get('vendor_id');
const serviceId = params.get('service_id');
let selectedSlotId = null;

async function loadInfo() {
  try {
    const res  = await fetch(`${API}/vendors/${vendorId}`);
    const data = await res.json();
    document.getElementById('vendorName').textContent = data.vendor.business_name;
    document.getElementById('vendorCity').textContent = `📍 ${data.vendor.city}`;
    const svc = data.services.find(s => s.id == serviceId);
    if (svc) document.getElementById('serviceInfo').textContent =
      `${svc.name} • ₹${svc.price} • ${svc.duration_minutes} mins`;
  } catch {}
}

async function loadSlots(date) {
  const grid    = document.getElementById('slotsGrid');
  const section = document.getElementById('slotsSection');
  section.style.display = 'block';
  grid.innerHTML = '<p style="color:#6B7280;font-size:13px">Loading slots...</p>';
  selectedSlotId = null;
  document.getElementById('confirmSection')?.classList.remove('show');

  try {
    const res   = await fetch(`${API}/slots?vendor_id=${vendorId}&service_id=${serviceId}&date=${date}`);
    const slots = await res.json();
    if (slots.length === 0) {
      grid.innerHTML = '<p style="color:#6B7280;font-size:13px">No slots available for this date.</p>';
      return;
    }
    grid.innerHTML = slots.map(s => `
      <div class="slot-card ${s.is_booked ? 'booked' : 'available'}" data-id="${s.id}"
           ${!s.is_booked ? `onclick="selectSlot(${s.id},'${s.start_time.slice(0,5)}','${s.end_time.slice(0,5)}')"` : ''}>
        <div>${s.start_time.slice(0,5)}</div>
        <div style="font-size:11px;font-weight:400;margin-top:2px">${s.is_booked ? 'Booked' : 'Available'}</div>
      </div>`).join('');
  } catch {
    grid.innerHTML = '<p style="color:#EF4444;font-size:13px">Failed to load slots.</p>';
  }
}

function selectSlot(id, start, end) {
  selectedSlotId = id;
  document.querySelectorAll('.slot-card.available').forEach(c => c.classList.remove('selected'));
  document.querySelector(`[data-id="${id}"]`)?.classList.add('selected');
  document.getElementById('selectedTime').textContent = `${start} – ${end}`;
  document.getElementById('confirmSection').classList.add('show');
}

document.getElementById('dateInput')?.addEventListener('change', (e) => loadSlots(e.target.value));

document.getElementById('confirmBtn')?.addEventListener('click', async () => {
  const user = getUser();
  if (!user) { alert('Please login to book'); window.location.href = '/login.html'; return; }
  if (user.role_id !== 3) { alert('Only customers can book slots'); return; }
  if (!selectedSlotId)    return;

  try {
    const res  = await fetch(`${API}/bookings`, {
      method: 'POST',
      headers: { 'Content-Type':'application/json', 'Authorization':`Bearer ${getToken()}` },
      body: JSON.stringify({ slot_id: selectedSlotId, vendor_id: parseInt(vendorId), service_id: parseInt(serviceId) }),
    });
    const data = await res.json();
    if (res.ok) {
      alert('Booking successful! 🎉');
      loadSlots(document.getElementById('dateInput').value);
    } else {
      alert(data.message);
    }
  } catch { alert('Booking failed. Try again.'); }
});

loadInfo();