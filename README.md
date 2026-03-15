# 🌴 Visituru - Sri Lanka Travel E-Commerce Platform

WhatsApp-themed travel marketplace built with Next.js, Supabase & Grok AI

## Tech Stack
- **Framework**: Next.js 14 (App Router)
- **Database**: Supabase (PostgreSQL)
- **Auth**: Supabase Auth
- **Styling**: Tailwind CSS (WhatsApp color theme)
- **AI Chatbot**: Grok AI API (xAI)
- **Messaging**: WhatsApp Business API (via Twilio)

## Setup Steps

1. `npx create-next-app@latest visituru --typescript --tailwind --app`
2. `cd visituru`
3. `npm install @supabase/supabase-js @supabase/ssr`

## Environment Variables (.env.local)
```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_key
XAI_API_KEY=your_grok_api_key
TWILIO_ACCOUNT_SID=your_twilio_sid
TWILIO_AUTH_TOKEN=your_twilio_token
TWILIO_WHATSAPP_FROM=whatsapp:+14155238886
```
