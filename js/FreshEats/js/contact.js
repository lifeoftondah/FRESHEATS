// =============================================
//  CONTACT FORM — calls Netlify Function backend
// =============================================
async function submitForm(event) {
    event.preventDefault();

    const name    = document.getElementById('name').value.trim();
    const email   = document.getElementById('email').value.trim();
    const subject = document.getElementById('subject').value;
    const message = document.getElementById('message').value.trim();
    const btn     = document.getElementById('contactBtn');

    if (!name || !email || !message) {
        alert('Please fill in all required fields.');
        return;
    }

    btn.disabled    = true;
    btn.textContent = '⏳ Sending...';

    try {
        // Call Netlify Function
        const response = await fetch('/.netlify/functions/submit-contact', {
            method:  'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, subject, message })
        });

        const result = await response.json();

        if (result.success) {
            // Also save to localStorage for admin dashboard
            const messages = JSON.parse(localStorage.getItem('fresheats_messages') || '[]');
            messages.unshift({
                name, email, subject, message,
                read: false,
                date: new Date().toLocaleString()
            });
            localStorage.setItem('fresheats_messages', JSON.stringify(messages));

            document.getElementById('contactForm').style.display = 'none';
            document.getElementById('formSuccess').style.display = 'block';
        } else {
            throw new Error(result.error || 'Submission failed');
        }

    } catch (error) {
        // Fallback: save locally even if function fails
        console.error('Contact function error:', error);

        const messages = JSON.parse(localStorage.getItem('fresheats_messages') || '[]');
        messages.unshift({
            name, email, subject, message,
            read: false,
            date: new Date().toLocaleString()
        });
        localStorage.setItem('fresheats_messages', JSON.stringify(messages));

        document.getElementById('contactForm').style.display = 'none';
        document.getElementById('formSuccess').style.display = 'block';
    }
}
