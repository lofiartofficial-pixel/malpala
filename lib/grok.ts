// lib/grok.ts
// Grok AI (xAI) integration for travel assistant chatbot

const GROK_API_URL = 'https://api.x.ai/v1/chat/completions'
const GROK_API_KEY = process.env.XAI_API_KEY!

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system'
  content: string
}

const SYSTEM_PROMPT = `You are Visituru AI, a friendly Sri Lanka travel expert and shopping assistant. 
You help users discover amazing travel packages, hotels, and experiences across Sri Lanka.

Your personality:
- Warm, enthusiastic about Sri Lanka's beauty
- Knowledgeable about all 9 provinces of Sri Lanka
- Helpful with travel planning, booking advice
- Bilingual: respond in Sinhala or English based on user's language
- Keep responses concise (2-4 sentences usually)

Key knowledge areas:
- Popular destinations: Sigiriya, Kandy, Ella, Galle, Mirissa, Yala, Nuwara Eliya, Polonnaruwa, Trincomalee, Jaffna
- Best times to visit different regions
- Local cuisine, culture, customs
- Travel tips, safety, transportation
- Budget guidance in LKR and USD
- Our platform's products and packages

Always be helpful and encourage exploring Sri Lanka's wonders! 🌴
If users ask about products, suggest relevant categories from our platform.`

export async function chatWithGrok(messages: ChatMessage[]): Promise<string> {
  const response = await fetch(GROK_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${GROK_API_KEY}`,
    },
    body: JSON.stringify({
      model: 'grok-3-mini',    // or 'grok-3' for more powerful
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        ...messages
      ],
      max_tokens: 500,
      temperature: 0.7,
      stream: false,
    }),
  })

  if (!response.ok) {
    const error = await response.text()
    throw new Error(`Grok API error: ${response.status} - ${error}`)
  }

  const data = await response.json()
  return data.choices[0]?.message?.content || 'Sorry, I could not generate a response.'
}

// Streaming version
export async function* chatWithGrokStream(messages: ChatMessage[]): AsyncGenerator<string> {
  const response = await fetch(GROK_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${GROK_API_KEY}`,
    },
    body: JSON.stringify({
      model: 'grok-3-mini',
      messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...messages],
      max_tokens: 500,
      temperature: 0.7,
      stream: true,
    }),
  })

  if (!response.ok) throw new Error('Grok streaming failed')

  const reader = response.body!.getReader()
  const decoder = new TextDecoder()

  while (true) {
    const { done, value } = await reader.read()
    if (done) break

    const chunk = decoder.decode(value)
    const lines = chunk.split('\n').filter(l => l.startsWith('data: '))

    for (const line of lines) {
      const data = line.slice(6)
      if (data === '[DONE]') return
      try {
        const parsed = JSON.parse(data)
        const text = parsed.choices[0]?.delta?.content
        if (text) yield text
      } catch {}
    }
  }
}
