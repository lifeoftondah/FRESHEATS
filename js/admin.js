// =============================================
//  ADMIN DASHBOARD — FreshEats
// =============================================
const ADMIN_EMAIL    = 'lifeoftondah567@gmail.com';
const ADMIN_PASSWORD = 'fresheats2024';

const adminMenuItems = [
    { id: 'garden-salad',        name: 'Garden Salad',        price: 45,  stock: 50, category: 'starters' },
    { id: 'tomato-soup',         name: 'Tomato Soup',          price: 38,  stock: 40, category: 'starters' },
    { id: 'chicken-wings',       name: 'Chicken Wings',        price: 65,  stock: 30, category: 'starters' },
    { id: 'classic-burger',      name: 'Classic Burger',       price: 55,  stock: 25, category: 'mains' },
    { id: 'margherita-pizza',    name: 'Margherita Pizza',     price: 85,  stock: 20, category: 'mains' },
    { id: 'pasta-carbonara',     name: 'Pasta Carbonara',      price: 70,  stock: 20, category: 'mains' },
    { id: 'grilled-steak',       name: 'Grilled Steak',        price: 150, stock: 15, category: 'mains' },
    { id: 'grilled-salmon',      name: 'Grilled Salmon',       price: 120, stock: 12, category: 'mains' },
    { id: 'cheesecake',          name: 'Cheesecake',           price: 45,  stock: 30, category: 'desserts' },
    { id: 'chocolate-lava-cake', name: 'Chocolate Lava Cake',  price: 50,  stock: 25, category: 'desserts' },
    { id: 'fresh-lemonade',      name: 'Fresh Lemonade',       price: 25,  stock: 100, category: 'drinks' },
    { id: 'cappuccino',          name: 'Cappuccino',           price: 28,  stock: 80, category: 'drinks' },
    { id: 'fresh-juice',         name: 'Fresh Juice',          price: 22,  stock: 90, category: 'drinks' },
];

// =============================================
//  LOGIN
// =============================================
function adminLogin(event) {
    event.preventDefault();
    const email    = document.getElementById('adminEmail').value.trim();
    const password = document.getElementById('adminPassword').value;
    if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
        sessionStorage.setItem('fresheats_admin', 'true');
        showDashboard(email);
    } else {
        document.getElementById('adminLoginError').style.display = 'block';
    }
}

function showDashboard(email) {
    document.getElementById('adminLogin').style.display     = 'none';
    document.getElementById('adminDashboard').style.display = 'block';
    document.getElementById('adminUserName').textContent    = '👤 ' + email;
    loadOrdersLocal();
    loadMenuAdmin();
    loadMessagesLocal();
    loadCustomers();
    renderCharts();
    checkLowStock();
}

function adminLogout() {
    sessionStorage.removeItem('fresheats_admin');
    document.getElementById('adminLogin').style.display     = 'flex';
    document.getElementById('adminDashboard').style.display = 'none';
}

window.addEventListener('DOMContentLoaded', () => {
    if (sessionStorage.getItem('fresheats_admin') === 'true') {
        showDashboard(ADMIN_EMAIL);
    }
});

// =============================================
//  SECTION NAVIGATION
// =============================================
function showSection(name, el) {
    const sections = ['orders','menu','messages','analytics','customers','inventory'];
    sections.forEach(s => {
        const sec = document.getElementById('section-' + s);
        if (sec) sec.style.display = s === name ? 'block' : 'none';
    });
    const titles = {
        orders:    '📋 Orders',
        menu:      '🍔 Menu Items',
        messages:  '✉️ Messages',
        analytics: '📊 Analytics',
        customers: '👥 Customers',
        inventory: '📦 Inventory'
    };
    document.getElementById('sectionTitle').textContent = titles[name] || name;
    document.querySelectorAll('.admin-nav a').forEach(a => a.classList.remove('active'));
    if (el) el.classList.add('active');
}

// =============================================
//  ORDERS
// =============================================
function loadOrdersLocal() {
    const orders    = JSON.parse(localStorage.getItem('fresheats_orders') || '[]');
    const container = document.getElementById('ordersContainer');
    updateStats(orders);

    if (orders.length === 0) {
        container.innerHTML = '<p style="color:var(--gray);">No orders yet.</p>';
        return;
    }

    let html = `<div style="margin-bottom:1rem; display:flex; gap:1rem; flex-wrap:wrap;">
        <input type="text" id="orderSearch" placeholder="🔍 Search orders..." onkeyup="filterOrders()" style="padding:8px 12px; border:2px solid #eee; border-radius:8px; font-size:0.9rem;">
        <select id="statusFilter" onchange="filterOrders()" style="padding:8px 12px; border:2px solid #eee; border-radius:8px;">
            <option value="">All Status</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="done">Done</option>
            <option value="cancelled">Cancelled</option>
        </select>
    </div>
    <div style="overflow-x:auto;">
    <table class="orders-table" id="ordersTable">
        <thead><tr>
            <th>Order ID</th><th>Customer</th><th>Phone</th>
            <th>Type</th><th>Delivery</th><th>Items</th>
            <th>Total</th><th>Status</th><th>Actions</th>
        </tr></thead>
        <tbody id="ordersBody">`;

    orders.forEach((order, index) => {
        const itemList = order.items ? order.items.map(i => `${i.name}×${i.qty}`).join(', ') : '-';
        const status   = order.status || 'pending';
        const delivery = order.deliveryDate ? `${order.deliveryDate} ${order.deliveryTime || ''}` : '-';
        html += `<tr data-status="${status}" data-search="${(order.customerName||'').toLowerCase()} ${(order.id||'').toLowerCase()}">
            <td><strong>#${order.id}</strong><br><small>${order.date || ''}</small></td>
            <td>${order.customerName || '-'}</td>
            <td>${order.customerPhone || '-'}</td>
            <td>${order.orderType || '-'}</td>
            <td><small>${delivery}</small></td>
            <td style="max-width:180px; white-space:normal; font-size:0.82rem;">${itemList}</td>
            <td><strong>GH₵${(order.totalAmount || 0).toFixed(2)}</strong></td>
            <td><span class="status-badge status-${status}">${status}</span></td>
            <td>
                <button class="btn-sm btn-confirm" onclick="updateOrderStatus(${index},'confirmed')">Confirm</button>
                <button class="btn-sm btn-done"    onclick="updateOrderStatus(${index},'done')">Done</button>
                <button class="btn-sm btn-cancel"  onclick="updateOrderStatus(${index},'cancelled')">Cancel</button>
            </td>
        </tr>`;
    });
    html += `</tbody></table></div>`;
    container.innerHTML = html;
}

function filterOrders() {
    const search = (document.getElementById('orderSearch')?.value || '').toLowerCase();
    const status = document.getElementById('statusFilter')?.value || '';
    document.querySelectorAll('#ordersBody tr').forEach(row => {
        const matchSearch = !search || row.dataset.search.includes(search);
        const matchStatus = !status || row.dataset.status === status;
        row.style.display = matchSearch && matchStatus ? '' : 'none';
    });
}

function updateOrderStatus(index, status) {
    const orders = JSON.parse(localStorage.getItem('fresheats_orders') || '[]');
    if (orders[index]) {
        orders[index].status = status;
        localStorage.setItem('fresheats_orders', JSON.stringify(orders));
        loadOrdersLocal();
        renderCharts();
    }
}

function updateStats(orders) {
    const total   = orders.length;
    const pending = orders.filter(o => o.status === 'pending' || !o.status).length;
    const done    = orders.filter(o => o.status === 'done').length;
    const revenue = orders.filter(o => o.status === 'done').reduce((s, o) => s + (o.totalAmount || 0), 0);
    document.getElementById('statTotal').textContent   = total;
    document.getElementById('statPending').textContent = pending;
    document.getElementById('statDone').textContent    = done;
    document.getElementById('statRevenue').textContent = revenue.toFixed(0);
}

// =============================================
//  EXPORT REPORTS
// =============================================
function exportCSV() {
    const orders = JSON.parse(localStorage.getItem('fresheats_orders') || '[]');
    if (orders.length === 0) { alert('No orders to export.'); return; }

    let csv = 'Order ID,Customer,Phone,Type,Items,Total,Status,Date\n';
    orders.forEach(o => {
        const items = o.items ? o.items.map(i => `${i.name}x${i.qty}`).join('; ') : '';
        csv += `${o.id},"${o.customerName}","${o.customerPhone}","${o.orderType}","${items}",${o.totalAmount},${o.status},"${o.date}"\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = `fresheats-orders-${new Date().toLocaleDateString().replace(/\//g,'-')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
}

function exportPDF() {
    const orders = JSON.parse(localStorage.getItem('fresheats_orders') || '[]');
    if (orders.length === 0) { alert('No orders to export.'); return; }

    let html = `<html><head><title>FreshEats Report</title>
    <style>body{font-family:Arial;padding:20px} table{width:100%;border-collapse:collapse}
    th,td{border:1px solid #ddd;padding:8px;font-size:12px} th{background:#e74c3c;color:white}
    h1{color:#e74c3c}</style></head><body>
    <h1>🍽️ FreshEats — Orders Report</h1>
    <p>Generated: ${new Date().toLocaleString()}</p>
    <table><thead><tr><th>ID</th><th>Customer</th><th>Phone</th><th>Type</th><th>Total</th><th>Status</th><th>Date</th></tr></thead><tbody>`;

    orders.forEach(o => {
        html += `<tr><td>#${o.id}</td><td>${o.customerName}</td><td>${o.customerPhone}</td>
        <td>${o.orderType}</td><td>GH₵${(o.totalAmount||0).toFixed(2)}</td>
        <td>${o.status}</td><td>${o.date}</td></tr>`;
    });

    html += `</tbody></table></body></html>`;

    const win = window.open('', '_blank');
    win.document.write(html);
    win.document.close();
    win.print();
}

// =============================================
//  MENU PRICE & INVENTORY MANAGEMENT
// =============================================
function loadMenuAdmin() {
    const grid  = document.getElementById('menuAdminGrid');
    if (!grid) return;
    const saved = JSON.parse(localStorage.getItem('fresheats_prices') || '{}');
    let html    = '';
    adminMenuItems.forEach(item => {
        const price = saved[item.id]?.price || item.price;
        const stock = saved[item.id]?.stock ?? item.stock;
        html += `<div class="menu-admin-card">
            <h4>${item.name}</h4>
            <span style="font-size:0.8rem; color:var(--gray); text-transform:capitalize;">${item.category}</span>
            <p style="margin-top:0.5rem;">Price: GH₵${price}.00</p>
            <div class="edit-price-row" style="margin-top:0.5rem;">
                <input type="number" id="price-${item.id}" value="${price}" min="1" placeholder="Price">
                <button class="btn-sm btn-confirm" onclick="saveMenuItem('${item.id}','${item.name}')">Save</button>
            </div>
        </div>`;
    });
    grid.innerHTML = html;
}

function saveMenuItem(itemId, itemName) {
    const price = parseFloat(document.getElementById('price-' + itemId).value);
    if (isNaN(price) || price <= 0) { alert('Enter a valid price.'); return; }
    const saved      = JSON.parse(localStorage.getItem('fresheats_prices') || '{}');
    saved[itemId]    = { ...(saved[itemId] || {}), price };
    localStorage.setItem('fresheats_prices', JSON.stringify(saved));
    alert(`✅ ${itemName} updated to GH₵${price.toFixed(2)}`);
    loadMenuAdmin();
}

// =============================================
//  INVENTORY
// =============================================
function loadInventory() {
    const container = document.getElementById('inventoryContainer');
    if (!container) return;
    const saved  = JSON.parse(localStorage.getItem('fresheats_prices') || '{}');
    let html = `<div class="menu-admin-grid">`;
    adminMenuItems.forEach(item => {
        const stock = saved[item.id]?.stock ?? item.stock;
        const low   = stock <= 10;
        html += `<div class="menu-admin-card" style="border-left:4px solid ${low ? '#dc3545' : '#28a745'}">
            <h4>${item.name}</h4>
            <p style="color:${low ? '#dc3545' : '#28a745'}; font-weight:700;">
                ${low ? '⚠️ ' : ''}Stock: ${stock} units
            </p>
            <div class="edit-price-row" style="margin-top:0.5rem;">
                <input type="number" id="stock-${item.id}" value="${stock}" min="0" placeholder="Stock">
                <button class="btn-sm btn-confirm" onclick="saveStock('${item.id}','${item.name}')">Update</button>
            </div>
        </div>`;
    });
    html += `</div>`;
    container.innerHTML = html;
}

function saveStock(itemId, itemName) {
    const stock = parseInt(document.getElementById('stock-' + itemId).value);
    if (isNaN(stock) || stock < 0) { alert('Enter a valid stock amount.'); return; }
    const saved      = JSON.parse(localStorage.getItem('fresheats_prices') || '{}');
    saved[itemId]    = { ...(saved[itemId] || {}), stock };
    localStorage.setItem('fresheats_prices', JSON.stringify(saved));
    alert(`✅ ${itemName} stock updated to ${stock} units`);
    loadInventory();
    checkLowStock();
}

function checkLowStock() {
    const saved   = JSON.parse(localStorage.getItem('fresheats_prices') || '{}');
    const lowItems = adminMenuItems.filter(item => {
        const stock = saved[item.id]?.stock ?? item.stock;
        return stock <= 10;
    });
    const badge = document.getElementById('lowStockBadge');
    if (badge) {
        badge.textContent = lowItems.length > 0 ? lowItems.length : '';
        badge.style.display = lowItems.length > 0 ? 'inline-block' : 'none';
    }
}

// =============================================
//  CUSTOMERS
// =============================================
function loadCustomers() {
    const container = document.getElementById('customersContainer');
    if (!container) return;
    const users  = JSON.parse(localStorage.getItem('fresheats_users') || '[]');
    const orders = JSON.parse(localStorage.getItem('fresheats_orders') || '[]');

    if (users.length === 0) {
        container.innerHTML = '<p style="color:var(--gray);">No registered customers yet.</p>';
        return;
    }

    let html = `<div style="overflow-x:auto;"><table class="orders-table">
        <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Orders</th><th>Total Spent</th><th>Joined</th></tr></thead>
        <tbody>`;

    users.forEach(user => {
        const userOrders = orders.filter(o => o.customerPhone === user.phone || o.customerName === user.name);
        const spent      = userOrders.filter(o => o.status === 'done').reduce((s, o) => s + (o.totalAmount || 0), 0);
        html += `<tr>
            <td>${user.name}</td>
            <td>${user.email}</td>
            <td>${user.phone || '-'}</td>
            <td>${userOrders.length}</td>
            <td>GH₵${spent.toFixed(2)}</td>
            <td>${user.joinedDate || 'N/A'}</td>
        </tr>`;
    });
    html += `</tbody></table></div>`;
    container.innerHTML = html;
}

// =============================================
//  MESSAGES
// =============================================
function loadMessagesLocal() {
    const messages  = JSON.parse(localStorage.getItem('fresheats_messages') || '[]');
    const container = document.getElementById('messagesContainer');
    if (!container) return;
    if (messages.length === 0) {
        container.innerHTML = '<p style="color:var(--gray);">No messages yet.</p>';
        return;
    }
    let html = '';
    messages.forEach((msg, index) => {
        html += `<div class="message-card ${msg.read ? '' : 'unread'}" onclick="markRead(${index})">
            <h4>${msg.name} <small style="color:var(--gray);">&lt;${msg.email}&gt;</small>
            ${!msg.read ? '<span style="background:#e74c3c;color:white;padding:2px 8px;border-radius:10px;font-size:0.75rem;margin-left:8px;">NEW</span>' : ''}
            </h4>
            <small>${msg.subject || 'General'} · ${msg.date || ''}</small>
            <p>${msg.message}</p>
        </div>`;
    });
    container.innerHTML = html;
}

function markRead(index) {
    const messages = JSON.parse(localStorage.getItem('fresheats_messages') || '[]');
    if (messages[index]) { messages[index].read = true; localStorage.setItem('fresheats_messages', JSON.stringify(messages)); loadMessagesLocal(); }
}

// =============================================
//  ANALYTICS CHARTS (Chart.js)
// =============================================
let revenueChart, statusChart;

function renderCharts() {
    const orders = JSON.parse(localStorage.getItem('fresheats_orders') || '[]');

    // Revenue by day (last 7 days)
    const days    = [];
    const revenue = [];
    for (let i = 6; i >= 0; i--) {
        const d    = new Date();
        d.setDate(d.getDate() - i);
        const label = d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric' });
        const dayStr = d.toLocaleDateString();
        days.push(label);
        const dayRevenue = orders
            .filter(o => o.status === 'done' && o.date && o.date.includes(dayStr))
            .reduce((s, o) => s + (o.totalAmount || 0), 0);
        revenue.push(dayRevenue);
    }

    // Order status breakdown
    const statusCounts = {
        pending:   orders.filter(o => !o.status || o.status === 'pending').length,
        confirmed: orders.filter(o => o.status === 'confirmed').length,
        done:      orders.filter(o => o.status === 'done').length,
        cancelled: orders.filter(o => o.status === 'cancelled').length,
    };

    // Top selling items
    const itemCounts = {};
    orders.forEach(o => {
        if (o.items) o.items.forEach(i => {
            itemCounts[i.name] = (itemCounts[i.name] || 0) + i.qty;
        });
    });
    const topItems  = Object.entries(itemCounts).sort((a, b) => b[1] - a[1]).slice(0, 5);

    const container = document.getElementById('analyticsContainer');
    if (!container) return;

    container.innerHTML = `
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:2rem; margin-bottom:2rem;">
            <div class="admin-section" style="margin:0;">
                <h3 style="margin-bottom:1rem;">📈 Revenue (Last 7 Days)</h3>
                <canvas id="revenueChart"></canvas>
            </div>
            <div class="admin-section" style="margin:0;">
                <h3 style="margin-bottom:1rem;">🍩 Order Status</h3>
                <canvas id="statusChart"></canvas>
            </div>
        </div>
        <div class="admin-section" style="margin:0;">
            <h3 style="margin-bottom:1rem;">🏆 Top Selling Items</h3>
            <canvas id="topItemsChart" style="max-height:250px;"></canvas>
        </div>`;

    // Revenue chart
    new Chart(document.getElementById('revenueChart'), {
        type: 'line',
        data: {
            labels: days,
            datasets: [{ label: 'Revenue (GH₵)', data: revenue,
                borderColor: '#e74c3c', backgroundColor: 'rgba(231,76,60,0.1)',
                fill: true, tension: 0.4 }]
        },
        options: { responsive: true, plugins: { legend: { display: false } } }
    });

    // Status pie chart
    new Chart(document.getElementById('statusChart'), {
        type: 'doughnut',
        data: {
            labels: ['Pending', 'Confirmed', 'Done', 'Cancelled'],
            datasets: [{ data: Object.values(statusCounts),
                backgroundColor: ['#f39c12', '#3498db', '#2ecc71', '#e74c3c'] }]
        },
        options: { responsive: true }
    });

    // Top items chart
    if (topItems.length > 0) {
        new Chart(document.getElementById('topItemsChart'), {
            type: 'bar',
            data: {
                labels: topItems.map(i => i[0]),
                datasets: [{ label: 'Units Sold', data: topItems.map(i => i[1]),
                    backgroundColor: '#e74c3c' }]
            },
            options: { responsive: true, plugins: { legend: { display: false } } }
        });
    }
}
