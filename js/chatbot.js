// =============================================
//  AI ASSISTANT — FreshEats Chatbot
//  Rule-based smart assistant (no API needed)
// =============================================

const botResponses = {
    // Greetings
    greetings: {
        patterns: ['hello','hi','hey','good morning','good afternoon','good evening','howdy'],
        reply: () => `Hello! 👋 Welcome to FreshEats! I'm your food assistant. How can I help you today?
<br><br>I can help with:
<br>• 🍔 Menu & prices
<br>• 🛒 Placing orders
<br>• 📍 Delivery info
<br>• ⏰ Opening hours
<br>• 🏷️ Promo codes`
    },

    // Menu questions
    menu: {
        patterns: ['menu','food','eat','dish','meal','what do you have','what can i order'],
        reply: () => `We have a great selection! 🍽️
<br><br><b>🥗 Starters:</b> Garden Salad (GH₵45), Tomato Soup (GH₵38), Chicken Wings (GH₵65)
<br><b>🍽️ Mains:</b> Burger (GH₵55), Pizza (GH₵85), Pasta (GH₵70), Steak (GH₵150), Salmon (GH₵120)
<br><b>🍰 Desserts:</b> Cheesecake (GH₵45), Lava Cake (GH₵50)
<br><b>🥤 Drinks:</b> Lemonade (GH₵25), Cappuccino (GH₵28), Juice (GH₵22)
<br><br><a href="menu.html" style="color:#e74c3c;">View Full Menu →</a>`
    },

    // Specific items
    burger: {
        patterns: ['burger','classic burger'],
        reply: () => `🍔 <b>Classic Burger — GH₵55.00</b><br>Juicy beef patty, lettuce, tomato, cheese and fries.<br><br><a href="order.html" style="color:#e74c3c;">Order Now →</a>`
    },
    pizza: {
        patterns: ['pizza','margherita'],
        reply: () => `🍕 <b>Margherita Pizza — GH₵85.00</b><br>Tomato base, fresh mozzarella and basil.<br><br><a href="order.html" style="color:#e74c3c;">Order Now →</a>`
    },
    steak: {
        patterns: ['steak','grilled steak'],
        reply: () => `🥩 <b>Grilled Steak — GH₵150.00</b><br>200g sirloin with herb butter and seasonal veg.<br><br><a href="order.html" style="color:#e74c3c;">Order Now →</a>`
    },

    // Ordering
    order: {
        patterns: ['order','buy','purchase','how to order','place order','want to order'],
        reply: () => `To place an order: 🛒
<br><br>1. Go to the <a href="order.html" style="color:#e74c3c;">Order page</a>
<br>2. Pick your items using + / −
<br>3. Enter your name, phone & address
<br>4. Click <b>"Place Order via WhatsApp"</b>
<br>5. Confirm on WhatsApp — done!
<br><br>We deliver in 30 minutes or less 🚀`
    },

    // Delivery
    delivery: {
        patterns: ['deliver','delivery','how long','30 minutes','how fast','shipping'],
        reply: () => `🚚 <b>Delivery Info:</b>
<br><br>• Delivery time: <b>30 minutes or less</b>
<br>• We deliver to Sunyani and surrounding areas
<br>• Free delivery on all orders
<br>• You can also choose Pickup or Dine-In when ordering`
    },

    // Hours
    hours: {
        patterns: ['open','hours','time','when','close','opening','closing'],
        reply: () => `⏰ <b>Opening Hours:</b>
<br><br>• Mon – Fri: <b>9:00am – 10:00pm</b>
<br>• Sat – Sun: <b>10:00am – 11:00pm</b>
<br><br>We're open every day! 🎉`
    },

    // Location
    location: {
        patterns: ['location','where','address','find you','directions','sunyani'],
        reply: () => `📍 <b>Find Us:</b>
<br><br>Fiapre Notre Dam Road, Sunyani
<br><br>📞 Call us: <b>0243867845</b>
<br>✉️ Email: lifeoftondah567@gmail.com`
    },

    // Promo codes
    promo: {
        patterns: ['promo','discount','code','coupon','offer','deal','cheap'],
        reply: () => `🏷️ <b>Active Promo Codes:</b>
<br><br>• <b>FRESH10</b> — 10% off your order
<br>• <b>WELCOME</b> — GH₵20 off
<br>• <b>TONDAH</b> — 15% off
<br><br>Enter the code on the <a href="order.html" style="color:#e74c3c;">Order page</a> before placing your order!`
    },

    // Payment
    payment: {
        patterns: ['pay','payment','momo','mobile money','card','cash','how to pay'],
        reply: () => `💳 <b>Payment Methods:</b>
<br><br>• 📱 <b>Mobile Money</b> (MTN, Vodafone, AirtelTigo)
<br>• 💳 <b>Card</b> (Visa, Mastercard)
<br>• 💵 <b>Cash on delivery</b>
<br><br>Choose your payment method when checking out on the <a href="order.html" style="color:#e74c3c;">Order page</a>`
    },

    // Thank you
    thanks: {
        patterns: ['thank','thanks','thank you','thx','appreciate'],
        reply: () => `You're welcome! 😊 Enjoy your meal from FreshEats! 🍽️`
    },

    // Goodbye
    bye: {
        patterns: ['bye','goodbye','see you','later','ciao'],
        reply: () => `Goodbye! 👋 Come back soon for more delicious food from FreshEats! 🍽️`
    }
};

// =============================================
//  FIND BEST RESPONSE
// =============================================
function getBotReply(message) {
    const msg = message.toLowerCase().trim();

    for (const key in botResponses) {
        const category = botResponses[key];
        if (category.patterns.some(p => msg.includes(p))) {
            return category.reply();
        }
    }

    // Default fallback
    return `I'm not sure about that 🤔 Here's what I can help with:
<br><br>• Type <b>"menu"</b> to see our food
<br>• Type <b>"order"</b> to place an order
<br>• Type <b>"hours"</b> for opening times
<br>• Type <b>"promo"</b> for discount codes
<br>• Type <b>"delivery"</b> for delivery info
<br><br>Or call us: <b>0243867845</b>`;
}

// =============================================
//  CHAT UI
// =============================================
function toggleChat() {
    const box = document.getElementById('chatBox');
    const isOpen = box.style.display !== 'none' && box.style.display !== '';
    box.style.display = isOpen ? 'none' : 'flex';
    if (!isOpen) {
        // Show welcome message on first open
        const msgs = document.getElementById('chatMessages');
        if (msgs && msgs.children.length === 0) {
            addBotMessage(`Hi there! 👋 I'm the FreshEats AI Assistant!<br><br>How can I help you today? You can ask me about our <b>menu</b>, <b>orders</b>, <b>delivery</b>, <b>promo codes</b> or anything else! 🍽️`);
        }
        document.getElementById('chatInput')?.focus();
    }
}

function sendChat() {
    const input = document.getElementById('chatInput');
    const msg   = input?.value.trim();
    if (!msg) return;

    addUserMessage(msg);
    input.value = '';

    // Typing indicator
    const typingId = 'typing-' + Date.now();
    addBotMessage('...', typingId);

    setTimeout(() => {
        const typing = document.getElementById(typingId);
        if (typing) typing.remove();
        addBotMessage(getBotReply(msg));
    }, 600);
}

function addUserMessage(msg) {
    const msgs = document.getElementById('chatMessages');
    if (!msgs) return;
    const div = document.createElement('div');
    div.className = 'chat-msg user-msg';
    div.textContent = msg;
    msgs.appendChild(div);
    msgs.scrollTop = msgs.scrollHeight;
}

function addBotMessage(msg, id) {
    const msgs = document.getElementById('chatMessages');
    if (!msgs) return;
    const div = document.createElement('div');
    div.className = 'chat-msg bot-msg';
    div.innerHTML = msg;
    if (id) div.id = id;
    msgs.appendChild(div);
    msgs.scrollTop = msgs.scrollHeight;
}

function handleChatKey(event) {
    if (event.key === 'Enter') sendChat();
}

// =============================================
//  INJECT CHAT WIDGET INTO PAGE
// =============================================
document.addEventListener('DOMContentLoaded', () => {
    const widget = document.createElement('div');
    widget.innerHTML = `
        <!-- CHAT TOGGLE BUTTON -->
        <button class="chat-toggle" onclick="toggleChat()" title="Chat with us">
            🤖
            <span class="chat-badge" id="chatBadge">1</span>
        </button>

        <!-- CHAT BOX -->
        <div class="chat-box" id="chatBox" style="display:none;">
            <div class="chat-header">
                <div>
                    <strong>🤖 FreshEats Assistant</strong>
                    <p style="font-size:0.75rem; opacity:0.9; margin:0;">Always online · Replies instantly</p>
                </div>
                <button onclick="toggleChat()" style="background:none;border:none;color:white;font-size:1.3rem;cursor:pointer;">✕</button>
            </div>
            <div class="chat-messages" id="chatMessages"></div>
            <div class="chat-input-area">
                <input type="text" id="chatInput" placeholder="Ask me anything..." onkeydown="handleChatKey(event)">
                <button onclick="sendChat()">➤</button>
            </div>
            <div class="chat-suggestions">
                <button onclick="document.getElementById('chatInput').value='menu'; sendChat()">Menu</button>
                <button onclick="document.getElementById('chatInput').value='order'; sendChat()">Order</button>
                <button onclick="document.getElementById('chatInput').value='promo codes'; sendChat()">Promos</button>
                <button onclick="document.getElementById('chatInput').value='delivery'; sendChat()">Delivery</button>
            </div>
        </div>
    `;
    document.body.appendChild(widget);

    // Hide badge after first open
    document.querySelector('.chat-toggle')?.addEventListener('click', () => {
        const badge = document.getElementById('chatBadge');
        if (badge) badge.style.display = 'none';
    });
});
