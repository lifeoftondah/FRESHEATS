// =============================================
//  USER FEATURES — order history, saved
//  addresses, order tracking, notifications
// =============================================

// =============================================
//  REGISTER — with join date
// =============================================
function handleRegister(event) {
    event.preventDefault();
    const name     = document.getElementById('regName').value.trim();
    const email    = document.getElementById('regEmail').value.trim();
    const phone    = document.getElementById('regPhone').value.trim();
    const password = document.getElementById('regPassword').value;
    const confirm  = document.getElementById('regConfirm').value;
    const errorBox = document.getElementById('registerError');
    errorBox.style.display = 'none';

    if (password !== confirm) { errorBox.textContent = '❌ Passwords do not match.'; errorBox.style.display = 'block'; return; }
    if (password.length < 6)  { errorBox.textContent = '❌ Password must be at least 6 characters.'; errorBox.style.display = 'block'; return; }

    const users = JSON.parse(localStorage.getItem('fresheats_users') || '[]');
    if (users.find(u => u.email === email)) { errorBox.textContent = '❌ Email already exists.'; errorBox.style.display = 'block'; return; }

    users.push({ name, email, phone, password, joinedDate: new Date().toLocaleDateString(), addresses: [] });
    localStorage.setItem('fresheats_users', JSON.stringify(users));
    document.getElementById('registerForm').style.display  = 'none';
    document.getElementById('registerSuccess').style.display = 'block';
}

// =============================================
//  PROFILE PAGE — full featured
// =============================================
function loadProfile() {
    const user = JSON.parse(localStorage.getItem('fresheats_loggedIn') || 'null');
    if (!user) { window.location.href = 'login.html'; return; }

    document.getElementById('profileName').value  = user.name  || '';
    document.getElementById('profileEmail').value = user.email || '';
    document.getElementById('profilePhone').value = user.phone || '';

    loadOrderHistory();
    loadSavedAddresses();
    requestNotificationPermission();
}

function saveProfile(event) {
    event.preventDefault();
    const name  = document.getElementById('profileName').value.trim();
    const email = document.getElementById('profileEmail').value.trim();
    const phone = document.getElementById('profilePhone').value.trim();

    const user  = JSON.parse(localStorage.getItem('fresheats_loggedIn'));
    user.name = name; user.email = email; user.phone = phone;
    localStorage.setItem('fresheats_loggedIn', JSON.stringify(user));

    const users = JSON.parse(localStorage.getItem('fresheats_users') || '[]');
    const idx   = users.findIndex(u => u.email === user.email);
    if (idx !== -1) { users[idx] = { ...users[idx], ...user }; localStorage.setItem('fresheats_users', JSON.stringify(users)); }

    document.getElementById('profileSuccess').style.display = 'block';
    setTimeout(() => document.getElementById('profileSuccess').style.display = 'none', 3000);
    if (typeof updateNavbar === 'function') updateNavbar();
}

// =============================================
//  ORDER HISTORY
// =============================================
function loadOrderHistory() {
    const container = document.getElementById('orderHistoryList');
    if (!container) return;

    const user   = JSON.parse(localStorage.getItem('fresheats_loggedIn') || 'null');
    const orders = JSON.parse(localStorage.getItem('fresheats_orders') || '[]');

    if (!user) return;
    const myOrders = orders.filter(o =>
        o.customerPhone === user.phone || o.customerName === user.name
    );

    if (myOrders.length === 0) {
        container.innerHTML = '<p style="color:var(--gray); text-align:center; padding:2rem;">No orders yet. <a href="order.html">Place your first order!</a></p>';
        return;
    }

    let html = '';
    myOrders.forEach(order => {
        const status  = order.status || 'pending';
        const items   = order.items ? order.items.map(i => `${i.name} ×${i.qty}`).join(', ') : '-';
        html += `<div class="order-history-card">
            <div class="order-history-header">
                <div>
                    <strong>#${order.id}</strong>
                    <span class="status-badge status-${status}" style="margin-left:10px;">${status}</span>
                </div>
                <div style="color:var(--primary); font-weight:700;">GH₵${(order.totalAmount||0).toFixed(2)}</div>
            </div>
            <div class="order-history-body">
                <p><small>📅 ${order.date || 'N/A'} · 🚚 ${order.orderType || '-'}</small></p>
                <p style="margin-top:0.3rem; font-size:0.9rem; color:#555;">${items}</p>
                ${order.deliveryDate ? `<p><small>⏰ Delivery: ${order.deliveryDate} ${order.deliveryTime||''}</small></p>` : ''}
            </div>
            <div style="margin-top:0.8rem;">
                <a href="track.html?id=${order.id}" class="btn-sm btn-confirm" style="text-decoration:none;">📍 Track Order</a>
                <button class="btn-sm btn-done" style="margin-left:8px;" onclick="reorder('${order.id}')">🔄 Reorder</button>
            </div>
        </div>`;
    });
    container.innerHTML = html;
}

function reorder(orderId) {
    const orders = JSON.parse(localStorage.getItem('fresheats_orders') || '[]');
    const order  = orders.find(o => o.id === orderId);
    if (order) {
        localStorage.setItem('fresheats_reorder', JSON.stringify(order.items));
        window.location.href = 'order.html';
    }
}

// =============================================
//  SAVED ADDRESSES
// =============================================
function loadSavedAddresses() {
    const container = document.getElementById('savedAddresses');
    if (!container) return;

    const user      = JSON.parse(localStorage.getItem('fresheats_loggedIn') || 'null');
    const addresses = user?.addresses || [];

    if (addresses.length === 0) {
        container.innerHTML = '<p style="color:var(--gray);">No saved addresses yet.</p>';
        return;
    }

    let html = '';
    addresses.forEach((addr, i) => {
        html += `<div class="address-card">
            <span>📍 ${addr}</span>
            <button class="btn-sm btn-cancel" onclick="deleteAddress(${i})">Remove</button>
        </div>`;
    });
    container.innerHTML = html;
}

function addAddress() {
    const input = document.getElementById('newAddress');
    if (!input) return;
    const addr = input.value.trim();
    if (!addr) return;

    const user = JSON.parse(localStorage.getItem('fresheats_loggedIn') || 'null');
    if (!user) return;
    user.addresses = user.addresses || [];
    user.addresses.push(addr);
    localStorage.setItem('fresheats_loggedIn', JSON.stringify(user));

    const users = JSON.parse(localStorage.getItem('fresheats_users') || '[]');
    const idx   = users.findIndex(u => u.email === user.email);
    if (idx !== -1) { users[idx].addresses = user.addresses; localStorage.setItem('fresheats_users', JSON.stringify(users)); }

    input.value = '';
    loadSavedAddresses();
}

function deleteAddress(index) {
    const user = JSON.parse(localStorage.getItem('fresheats_loggedIn') || 'null');
    if (!user) return;
    user.addresses.splice(index, 1);
    localStorage.setItem('fresheats_loggedIn', JSON.stringify(user));
    const users = JSON.parse(localStorage.getItem('fresheats_users') || '[]');
    const idx   = users.findIndex(u => u.email === user.email);
    if (idx !== -1) { users[idx].addresses = user.addresses; localStorage.setItem('fresheats_users', JSON.stringify(users)); }
    loadSavedAddresses();
}

// =============================================
//  ORDER TRACKING
// =============================================
function loadTrackOrder() {
    const params  = new URLSearchParams(window.location.search);
    const orderId = params.get('id');
    const container = document.getElementById('trackContainer');
    if (!container) return;

    if (!orderId) { container.innerHTML = '<p>No order ID provided.</p>'; return; }

    const orders = JSON.parse(localStorage.getItem('fresheats_orders') || '[]');
    const order  = orders.find(o => o.id === orderId);

    if (!order) { container.innerHTML = `<p>Order #${orderId} not found.</p>`; return; }

    const steps = [
        { key: 'placed',    label: 'Order Placed',      icon: '📋', statuses: ['pending','confirmed','done'] },
        { key: 'confirmed', label: 'Order Confirmed',   icon: '✅', statuses: ['confirmed','done'] },
        { key: 'preparing', label: 'Being Prepared',    icon: '👨‍🍳', statuses: ['confirmed','done'] },
        { key: 'onway',     label: 'On the Way',        icon: '🚚', statuses: ['done'] },
        { key: 'delivered', label: 'Delivered',         icon: '🏠', statuses: ['done'] },
    ];

    const currentStatus = order.status || 'pending';
    let stepsHtml = steps.map(step => {
        const active = step.statuses.includes(currentStatus);
        return `<div class="track-step ${active ? 'active' : ''}">
            <div class="track-icon">${step.icon}</div>
            <div class="track-label">${step.label}</div>
        </div>`;
    }).join('<div class="track-line"></div>');

    container.innerHTML = `
        <div class="track-order-card">
            <h2>Order #${order.id}</h2>
            <p style="color:var(--gray);">Placed: ${order.date}</p>
            <div style="margin:2rem 0;">
                <span class="status-badge status-${currentStatus}" style="font-size:1rem; padding:8px 20px;">
                    ${currentStatus.toUpperCase()}
                </span>
            </div>
            <div class="track-steps">${stepsHtml}</div>
            <div style="margin-top:2rem; background:#f9f9f9; padding:1rem; border-radius:10px;">
                <h4>Order Details</h4>
                ${order.items ? order.items.map(i => `<p>• ${i.name} ×${i.qty} — GH₵${i.subtotal?.toFixed(2)||'0.00'}</p>`).join('') : ''}
                <p style="margin-top:0.5rem; font-weight:700; color:var(--primary);">Total: GH₵${(order.totalAmount||0).toFixed(2)}</p>
            </div>
            <div style="margin-top:1.5rem; text-align:center;">
                <a href="profile.html" class="btn-secondary">← Back to Profile</a>
            </div>
        </div>`;
}

// =============================================
//  NOTIFICATIONS
// =============================================
function requestNotificationPermission() {
    if ('Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission();
    }
}

function sendNotification(title, body) {
    if ('Notification' in window && Notification.permission === 'granted') {
        new Notification(title, { body, icon: '/icons/icon-192.png' });
    }
}
