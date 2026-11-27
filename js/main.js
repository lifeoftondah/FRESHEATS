// =============================================
//  ON PAGE LOAD — update navbar based on login
// =============================================
document.addEventListener('DOMContentLoaded', function () {
    updateNavbar();

    // Close mobile menu when a link is clicked
    const links = document.querySelectorAll('.nav-links a');
    links.forEach(link => {
        link.addEventListener('click', () => {
            document.getElementById('navLinks').classList.remove('open');
        });
    });
});

// Update navbar: show user name + sign out if logged in, else show Login button
function updateNavbar() {
    const navLinks = document.getElementById('navLinks');
    if (!navLinks) return;

    const user = JSON.parse(localStorage.getItem('fresheats_loggedIn') || 'null');

    // Remove existing auth items to avoid duplicates
    const existing = navLinks.querySelector('.auth-area');
    if (existing) existing.remove();

    // Add Order Now link if not already there
    if (!navLinks.querySelector('a[href="order.html"]')) {
        const orderLi = document.createElement('li');
        orderLi.innerHTML = '<a href="order.html" class="btn-nav" style="background:#f39c12;">🛒 Order</a>';
        navLinks.appendChild(orderLi);
    }

    const authItem = document.createElement('li');
    authItem.className = 'auth-area';

    if (user) {
        authItem.innerHTML = `
            <a href="profile.html" class="user-greeting">👤 Hi, ${user.name.split(' ')[0]}</a>
            <button class="btn-signout" onclick="signOut()">Sign Out</button>
        `;
    } else {
        authItem.innerHTML = `<a href="login.html" class="btn-nav">Login</a>`;
    }

    navLinks.appendChild(authItem);
}

// =============================================
//  SIGN OUT
// =============================================
function signOut() {
    localStorage.removeItem('fresheats_loggedIn');
    window.location.href = 'index.html';
}

// =============================================
//  MOBILE MENU TOGGLE
// =============================================
function toggleMenu() {
    const navLinks = document.getElementById('navLinks');
    navLinks.classList.toggle('open');
}

// =============================================
//  MENU FILTER (menu.html)
// =============================================
function filterMenu(category, btn) {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    const items = document.querySelectorAll('.menu-item');
    items.forEach(item => {
        if (category === 'all' || item.dataset.category === category) {
            item.style.display = 'flex';
        } else {
            item.style.display = 'none';
        }
    });
}

// =============================================
//  GALLERY MODAL (gallery.html)
// =============================================
function openModal(imgSrc, title) {
    document.getElementById('modalImg').src       = imgSrc;
    document.getElementById('modalTitle').textContent = title;
    document.getElementById('modal').classList.add('open');
}

function closeModal() {
    document.getElementById('modal').classList.remove('open');
}

// =============================================
//  CONTACT FORM (contact.html)
// =============================================
function submitForm(event) {
    event.preventDefault();

    const name    = document.getElementById('name').value.trim();
    const email   = document.getElementById('email').value.trim();
    const message = document.getElementById('message').value.trim();

    if (!name || !email || !message) {
        alert('Please fill in all required fields.');
        return;
    }

    document.getElementById('contactForm').style.display = 'none';
    document.getElementById('formSuccess').style.display = 'block';
}

// =============================================
//  LOGIN FORM (login.html)
// =============================================
function handleLogin(event) {
    event.preventDefault();

    const email    = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;
    const errorBox = document.getElementById('loginError');

    errorBox.style.display = 'none';

    const users = JSON.parse(localStorage.getItem('fresheats_users') || '[]');
    const user  = users.find(u => u.email === email && u.password === password);

    if (user) {
        localStorage.setItem('fresheats_loggedIn', JSON.stringify(user));
        window.location.href = 'index.html';
    } else {
        errorBox.style.display = 'block';
    }
}

// =============================================
//  REGISTER FORM (register.html)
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

    if (password !== confirm) {
        errorBox.textContent = '❌ Passwords do not match.';
        errorBox.style.display = 'block';
        return;
    }

    if (password.length < 6) {
        errorBox.textContent = '❌ Password must be at least 6 characters.';
        errorBox.style.display = 'block';
        return;
    }

    const users = JSON.parse(localStorage.getItem('fresheats_users') || '[]');
    if (users.find(u => u.email === email)) {
        errorBox.textContent = '❌ An account with this email already exists.';
        errorBox.style.display = 'block';
        return;
    }

    // Save new user
    users.push({ name, email, phone, password });
    localStorage.setItem('fresheats_users', JSON.stringify(users));

    document.getElementById('registerForm').style.display = 'none';
    document.getElementById('registerSuccess').style.display = 'block';
}

// =============================================
//  PROFILE PAGE (profile.html)
// =============================================
function loadProfile() {
    const user = JSON.parse(localStorage.getItem('fresheats_loggedIn') || 'null');

    if (!user) {
        window.location.href = 'login.html';
        return;
    }

    document.getElementById('profileName').value  = user.name  || '';
    document.getElementById('profileEmail').value = user.email || '';
    document.getElementById('profilePhone').value = user.phone || '';
}

function saveProfile(event) {
    event.preventDefault();

    const name  = document.getElementById('profileName').value.trim();
    const email = document.getElementById('profileEmail').value.trim();
    const phone = document.getElementById('profilePhone').value.trim();

    // Update logged in user
    const user = JSON.parse(localStorage.getItem('fresheats_loggedIn'));
    user.name  = name;
    user.email = email;
    user.phone = phone;
    localStorage.setItem('fresheats_loggedIn', JSON.stringify(user));

    // Also update in the users list
    const users = JSON.parse(localStorage.getItem('fresheats_users') || '[]');
    const index = users.findIndex(u => u.email === user.email);
    if (index !== -1) {
        users[index] = user;
        localStorage.setItem('fresheats_users', JSON.stringify(users));
    }

    document.getElementById('profileSuccess').style.display = 'block';
    setTimeout(() => {
        document.getElementById('profileSuccess').style.display = 'none';
    }, 3000);

    // Refresh navbar to show updated name
    updateNavbar();
}

// =============================================
//  MENU SEARCH
// =============================================
function searchMenu(query) {
    const q     = query.toLowerCase().trim();
    const items = document.querySelectorAll('.menu-item');

    // Reset filter buttons
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    document.querySelector('.filter-btn')?.classList.add('active');

    let found = 0;
    items.forEach(item => {
        const text = item.textContent.toLowerCase();
        const show = !q || text.includes(q);
        item.style.display = show ? 'flex' : 'none';
        if (show) found++;
    });

    // Show no results message
    let noResult = document.getElementById('noSearchResult');
    if (!noResult) {
        noResult = document.createElement('p');
        noResult.id = 'noSearchResult';
        noResult.style.cssText = 'color:var(--gray);text-align:center;padding:2rem;grid-column:1/-1;';
        document.getElementById('menuGrid')?.appendChild(noResult);
    }
    noResult.textContent  = found === 0 && q ? `No results for "${query}"` : '';
    noResult.style.display = found === 0 && q ? 'block' : 'none';
}
