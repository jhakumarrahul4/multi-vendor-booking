const API = 'http://localhost:5000/api';

function saveUser(token, user) {
  localStorage.setItem('token', token);
  localStorage.setItem('user', JSON.stringify(user));
}
function getToken() { return localStorage.getItem('token'); }
function getUser()  { const u = localStorage.getItem('user'); return u ? JSON.parse(u) : null; }

function showMsg(id, text, type) {
  const el = document.getElementById(id);
  el.textContent = text;
  el.className = `msg ${type}`;
  el.style.display = 'block';
}

// Login
document.getElementById('loginForm')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const email    = document.getElementById('email').value;
  const password = document.getElementById('password').value;
  try {
    const res  = await fetch(`${API}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) { showMsg('msg', data.message, 'error'); return; }
    saveUser(data.token, data.user);
    if (data.user.role_id === 1) window.location.href = '/admin.html';
    else if (data.user.role_id === 2) window.location.href = '/vendor-dashboard.html';
    else window.location.href = '/index.html';
  } catch { showMsg('msg', 'Connection error', 'error'); }
});

// Signup
document.getElementById('signupForm')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const body = {
    name:     document.getElementById('name').value,
    email:    document.getElementById('email').value,
    password: document.getElementById('password').value,
    role:     document.getElementById('role').value,
  };
  try {
    const res  = await fetch(`${API}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok) { showMsg('msg', data.message, 'error'); return; }
    showMsg('msg', 'Registered! Redirecting to login...', 'success');
    setTimeout(() => window.location.href = '/login.html', 1500);
  } catch { showMsg('msg', 'Connection error', 'error'); }
});