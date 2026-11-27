// =============================================
//  NETLIFY FUNCTION: submit-contact
//  Handles contact form submissions
// =============================================

exports.handler = async (event) => {

    if (event.httpMethod !== 'POST') {
        return {
            statusCode: 405,
            body: JSON.stringify({ error: 'Method not allowed' })
        };
    }

    try {
        const data = JSON.parse(event.body);

        // Validate required fields
        if (!data.name || !data.email || !data.message) {
            return {
                statusCode: 400,
                body: JSON.stringify({ error: 'Name, email and message are required' })
            };
        }

        // Log the message (visible in Netlify function logs)
        console.log('New contact message:', {
            name:    data.name,
            email:   data.email,
            subject: data.subject || 'General',
            message: data.message,
            time:    new Date().toISOString()
        });

        // Return success
        return {
            statusCode: 200,
            headers: {
                'Access-Control-Allow-Origin': '*',
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                success: true,
                message: 'Message received! We will get back to you within 24 hours.'
            })
        };

    } catch (error) {
        return {
            statusCode: 500,
            body: JSON.stringify({ error: 'Server error: ' + error.message })
        };
    }
};
