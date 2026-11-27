// =============================================
//  ORDER SYSTEM — FreshEats
// =============================================
const WHATSAPP_NUMBER = '233243867845';

const PROMO_CODES = {
    'FRESH10':  { discount: 10, type: 'percent', desc: '10% off' },
    'WELCOME':  { discount: 20, type: 'fixed',   desc: 'GH₵20 off' },
    'TONDAH':   { discount: 15, type: 'percent', desc: '15% off' },
};

const menuItems = {
    'fried-rice':          { name: 'Fried Rice',           price: 40  },
    'jollof-rice':         { name: 'Jollof Rice',          price: 40  },
    'plain-rice':          { name: 'Plain Rice & Stew',    price: 40  },
    'fufu':                { name: 'Fufu with Light Soup', price: 15  },
    'boba-tea':            { name: 'Boba Tea',             price: 70  },
    'chicken-wings':       { name: 'Chicken Wings (Bucket)', price: 65 },
    'yam-chips':           { name: 'Yam Chips',            price: 25  },
};

// Load custom prices from admin
function getPrice(id) {
    const saved = JSON.parse(localStorage.getItem('fresheats_prices') || '{}');
    return saved[id]?.price || menuItems[id]?.price || 0;
}

const quantities = {};
Object.keys(menuItems).forEach(k => quantities[k] = 0);
let appliedPromo = null;

// =============================================
//  ON PAGE LOAD
// =============================================
document.addEventListener('DOMContentLoaded', () => {
    // Auto-fill user details if logged in
    const user = JSON.parse(localStorage.getItem('fresheats_loggedIn') || 'null');
    if (user) {
        const nameEl  = document.getElementById('orderName');
        const phoneEl = document.getElementById('orderPhone');
        if (nameEl && !nameEl.value)  nameEl.value  = user.name  || '';
        if (phoneEl && !phoneEl.value) phoneEl.value = user.phone || '';

        // Load saved addresses into dropdown
        const addrSelect = document.getElementById('savedAddrSelect');
        if (addrSelect && user.addresses?.length > 0) {
            addrSelect.style.display = 'block';
            user.addresses.forEach(addr => {
                const opt = document.createElement('option');
                opt.value = addr; opt.textContent = addr;
                addrSelect.appendChild(opt);
            });
            addrSelect.addEventListener('change', () => {
                if (addrSelect.value) document.getElementById('orderAddress').value = addrSelect.value;
            });
        }
    }

    // Load reorder items if coming from profile
    const reorder = JSON.parse(localStorage.getItem('fresheats_reorder') || 'null');
    if (reorder) {
        reorder.forEach(item => {
            const key = Object.keys(menuItems).find(k => menuItems[k].name === item.name);
            if (key) { quantities[key] = item.qty; const el = document.getElementById('qty-' + key); if (el) el.textContent = item.qty; }
        });
        localStorage.removeItem('fresheats_reorder');
        updateSummary();
    }
});

// =============================================
//  QTY CONTROLS
// =============================================
function changeQty(itemId, delta) {
    quantities[itemId] = Math.max(0, (quantities[itemId] || 0) + delta);
    document.getElementById('qty-' + itemId).textContent = quantities[itemId];
    updateSummary();
}

// =============================================
//  PROMO CODE
// =============================================
function applyPromo() {
    const code   = (document.getElementById('promoCode')?.value || '').trim().toUpperCase();
    const msgEl  = document.getElementById('promoMsg');
    const promo  = PROMO_CODES[code];
    if (promo) {
        appliedPromo = { code, ...promo };
        if (msgEl) { msgEl.textContent = `✅ Promo "${code}" applied — ${promo.desc}`; msgEl.style.color = '#28a745'; }
    } else {
        appliedPromo = null;
        if (msgEl) { msgEl.textContent = '❌ Invalid promo code.'; msgEl.style.color = '#dc3545'; }
    }
    updateSummary();
}

// =============================================
//  UPDATE SUMMARY
// =============================================
function updateSummary() {
    const summaryBox = document.getElementById('orderSummary');
    const totalEl    = document.getElementById('orderTotal');
    if (!summaryBox || !totalEl) return;

    let subtotal = 0;
    let html     = '';
    let hasItems = false;

    Object.keys(quantities).forEach(key => {
        const qty = quantities[key];
        if (qty > 0) {
            const price    = getPrice(key);
            const itemSub  = price * qty;
            subtotal += itemSub;
            hasItems = true;
            html += `<div class="summary-item">
                <span>${menuItems[key].name} × ${qty}</span>
                <span>GH₵${itemSub.toFixed(2)}</span>
            </div>`;
        }
    });

    let discount = 0;
    if (appliedPromo && hasItems) {
        if (appliedPromo.type === 'percent') discount = subtotal * (appliedPromo.discount / 100);
        else                                  discount = appliedPromo.discount;
        discount = Math.min(discount, subtotal);
        html += `<div class="summary-item" style="color:#28a745;">
            <span>🏷️ Promo (${appliedPromo.code})</span>
            <span>-GH₵${discount.toFixed(2)}</span>
        </div>`;
    }

    const total = Math.max(0, subtotal - discount);

    summaryBox.innerHTML = hasItems
        ? html
        : '<p class="empty-order">No items selected yet.<br>Add items from the menu.</p>';

    totalEl.textContent = 'GH₵' + total.toFixed(2);
}

// =============================================
//  PLACE ORDER
// =============================================
async function orderViaWhatsApp() {
    const name     = document.getElementById('orderName')?.value.trim() || '';
    const phone    = document.getElementById('orderPhone')?.value.trim() || '';
    const address  = document.getElementById('orderAddress')?.value.trim() || '';
    const type     = document.getElementById('orderType')?.value || 'delivery';
    const delDate  = document.getElementById('deliveryDate')?.value || '';
    const delTime  = document.getElementById('deliveryTime')?.value || '';
    const btn      = document.getElementById('orderBtn');

    const hasItems = Object.keys(quantities).some(k => quantities[k] > 0);
    if (!hasItems)    { showOrderMessage('Please add at least one item.', 'error'); return; }
    if (!name||!phone){ showOrderMessage('Please enter your name and phone number.', 'error'); return; }

    let itemsList = [];
    let subtotal  = 0;
    Object.keys(quantities).forEach(key => {
        const qty = quantities[key];
        if (qty > 0) {
            const price   = getPrice(key);
            const sub     = price * qty;
            subtotal += sub;
            itemsList.push({ name: menuItems[key].name, qty, price, subtotal: sub });
        }
    });

    let discount = 0;
    if (appliedPromo) {
        if (appliedPromo.type === 'percent') discount = subtotal * (appliedPromo.discount / 100);
        else                                  discount = appliedPromo.discount;
        discount = Math.min(discount, subtotal);
    }
    const total = Math.max(0, subtotal - discount);

    if (btn) { btn.disabled = true; btn.textContent = '⏳ Placing order...'; }

    try {
        const response = await fetch('/.netlify/functions/submit-order', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ customerName: name, customerPhone: phone,
                deliveryAddress: address, orderType: type, items: itemsList,
                totalAmount: total, deliveryDate: delDate, deliveryTime: delTime,
                promoCode: appliedPromo?.code || null, discount })
        });

        const result = await response.json();
        const orderId = result.orderId || ('FE-' + Date.now().toString().slice(-6));

        // Save to localStorage
        const orders = JSON.parse(localStorage.getItem('fresheats_orders') || '[]');
        orders.unshift({
            id: orderId, customerName: name, customerPhone: phone,
            deliveryAddress: address, orderType: type, items: itemsList,
            totalAmount: total, status: 'pending', date: new Date().toLocaleString(),
            deliveryDate: delDate, deliveryTime: delTime,
            promoCode: appliedPromo?.code || null, discount
        });
        localStorage.setItem('fresheats_orders', JSON.stringify(orders));

        // Build WhatsApp message
        let msg = `🍽️ *FreshEats Order #${orderId}*\n\n`;
        msg += `👤 *Name:* ${name}\n📞 *Phone:* ${phone}\n`;
        msg += `🚚 *Type:* ${type}\n`;
        if (address)  msg += `📍 *Address:* ${address}\n`;
        if (delDate)  msg += `📅 *Delivery:* ${delDate} ${delTime}\n`;
        msg += `\n📋 *Items:*\n`;
        itemsList.forEach(i => { msg += `  • ${i.name} × ${i.qty} = GH₵${i.subtotal.toFixed(2)}\n`; });
        if (discount > 0) msg += `\n🏷️ *Discount:* -GH₵${discount.toFixed(2)}`;
        msg += `\n💰 *Total: GH₵${total.toFixed(2)}*\n✅ Order ID: #${orderId}`;

        window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`, '_blank');
        showOrderMessage(`✅ Order #${orderId} placed! WhatsApp is opening.`, 'success');

        // Notify user
        if (typeof sendNotification === 'function') {
            sendNotification('FreshEats', `Order #${orderId} placed! We'll confirm shortly.`);
        }

        // Reset
        Object.keys(quantities).forEach(k => { quantities[k] = 0; const el = document.getElementById('qty-'+k); if(el) el.textContent='0'; });
        appliedPromo = null;
        updateSummary();
        if (document.getElementById('orderName'))    document.getElementById('orderName').value    = '';
        if (document.getElementById('orderPhone'))   document.getElementById('orderPhone').value   = '';
        if (document.getElementById('orderAddress')) document.getElementById('orderAddress').value = '';
        if (document.getElementById('promoCode'))    document.getElementById('promoCode').value    = '';
        if (document.getElementById('promoMsg'))     document.getElementById('promoMsg').textContent = '';

    } catch (err) {
        console.error(err);
        // Fallback WhatsApp
        const orderId = 'FE-' + Date.now().toString().slice(-6);
        let msg = `🍽️ *FreshEats Order #${orderId}*\n\n👤 *Name:* ${name}\n📞 *Phone:* ${phone}\n🚚 *Type:* ${type}\n`;
        if (address) msg += `📍 *Address:* ${address}\n`;
        msg += `\n📋 *Items:*\n`;
        itemsList.forEach(i => { msg += `  • ${i.name} × ${i.qty} = GH₵${i.subtotal.toFixed(2)}\n`; });
        msg += `\n💰 *Total: GH₵${total.toFixed(2)}*`;
        window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`, '_blank');
        showOrderMessage('✅ Order placed! WhatsApp is opening.', 'success');
    }

    if (btn) { btn.disabled = false; btn.textContent = '📲 Place Order via WhatsApp'; }
}

function showOrderMessage(msg, type) {
    const el = document.getElementById('orderMessage');
    if (!el) return;
    el.textContent = msg; el.style.display = 'block';
    el.className = type === 'success' ? 'form-success' : 'form-error';
    setTimeout(() => el.style.display = 'none', 6000);
}
