// =============================================
//  NETLIFY FUNCTION: submit-order
//  Handles order submissions from the website
//  Sends WhatsApp-ready summary + stores order
// =============================================

exports.handler = async (event) => {

    // Only allow POST requests
    if (event.httpMethod !== 'POST') {
        return {
            statusCode: 405,
            body: JSON.stringify({ error: 'Method not allowed' })
        };
    }

    try {
        const data = JSON.parse(event.body);

        // Validate required fields
        if (!data.customerName || !data.customerPhone || !data.items || data.items.length === 0) {
            return {
                statusCode: 400,
                body: JSON.stringify({ error: 'Missing required fields' })
            };
        }

        // Generate order ID
        const orderId = 'FE-' + Date.now().toString().slice(-6);

        // Build order summary
        const order = {
            id:              orderId,
            customerName:    data.customerName,
            customerPhone:   data.customerPhone,
            deliveryAddress: data.deliveryAddress || 'Not provided',
            orderType:       data.orderType || 'delivery',
            items:           data.items,
            totalAmount:     data.totalAmount,
            status:          'pending',
            createdAt:       new Date().toISOString()
        };

        // Build WhatsApp message text
        let whatsappMsg = `🍽️ *FreshEats Order #${orderId}*\n\n`;
        whatsappMsg += `👤 *Name:* ${order.customerName}\n`;
        whatsappMsg += `📞 *Phone:* ${order.customerPhone}\n`;
        whatsappMsg += `🚚 *Type:* ${order.orderType}\n`;
        whatsappMsg += `📍 *Address:* ${order.deliveryAddress}\n\n`;
        whatsappMsg += `📋 *Items:*\n`;

        order.items.forEach(item => {
            whatsappMsg += `  • ${item.name} × ${item.qty} = GH₵${item.subtotal.toFixed(2)}\n`;
        });

        whatsappMsg += `\n💰 *Total: GH₵${order.totalAmount.toFixed(2)}*`;
        whatsappMsg += `\n\n✅ Order ID: #${orderId}`;

        // Return success with order details
        return {
            statusCode: 200,
            headers: {
                'Access-Control-Allow-Origin': '*',
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                success:      true,
                orderId:      orderId,
                whatsappMsg:  whatsappMsg,
                order:        order
            })
        };

    } catch (error) {
        return {
            statusCode: 500,
            body: JSON.stringify({ error: 'Server error: ' + error.message })
        };
    }
};
