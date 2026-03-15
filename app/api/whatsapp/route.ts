// app/api/whatsapp/route.ts
// WhatsApp Business API via Twilio
import { NextRequest, NextResponse } from 'next/server'
import twilio from 'twilio'

const client = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
)

const FROM_NUMBER = process.env.TWILIO_WHATSAPP_FROM || 'whatsapp:+14155238886'

// Send order confirmation via WhatsApp
export async function POST(req: NextRequest) {
  try {
    const { type, data } = await req.json()

    let message = ''

    switch (type) {
      case 'order_confirmation':
        message = formatOrderConfirmation(data)
        break
      case 'booking_reminder':
        message = formatBookingReminder(data)
        break
      case 'support':
        message = formatSupportMessage(data)
        break
      default:
        message = data.message
    }

    const result = await client.messages.create({
      from: FROM_NUMBER,
      to: `whatsapp:${data.phone}`,
      body: message,
    })

    return NextResponse.json({
      success: true,
      messageId: result.sid
    })

  } catch (error) {
    console.error('WhatsApp send error:', error)
    return NextResponse.json(
      { error: 'Failed to send WhatsApp message' },
      { status: 500 }
    )
  }
}

// Receive WhatsApp messages (webhook)
export async function GET(req: NextRequest) {
  // Twilio webhook verification
  const challenge = new URL(req.url).searchParams.get('hub.challenge')
  return new Response(challenge, { status: 200 })
}

function formatOrderConfirmation(order: any): string {
  return `🌴 *Visituru - Order Confirmed!*

✅ Order #${order.id.slice(0, 8).toUpperCase()}
📦 ${order.items?.map((i: any) => i.name).join(', ')}
📅 Travel Date: ${order.travelDate || 'TBD'}
👥 Guests: ${order.guestCount}
💰 Total: LKR ${order.total.toLocaleString()}

Thank you for booking with Visituru! 
Our team will contact you shortly to confirm details.

🆘 Need help? Reply to this message or call us.

_visituru.lk - Explore Sri Lanka_ 🇱🇰`
}

function formatBookingReminder(booking: any): string {
  return `⏰ *Visituru - Trip Reminder!*

Your trip is coming up!
📅 *${booking.date}* (in ${booking.daysLeft} days)
🗺️ ${booking.productName}
📍 ${booking.location}

📋 *What to bring:*
• Valid ID/Passport
• Comfortable footwear
• Sunscreen & water
• Camera 📷

See you soon! 🌴
_visituru.lk_`
}

function formatSupportMessage(data: any): string {
  return `👋 Hello from *Visituru Support*!

We received your inquiry about: ${data.topic}

Our team will respond within 2-3 hours.
For urgent help: +94 77 123 4567

_visituru.lk - Always here to help_ 🌴`
}
