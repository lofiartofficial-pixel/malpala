// app/api/chat/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { chatWithGrok, ChatMessage } from '@/lib/grok'
import { createServerSupabase } from '@/lib/supabase'

export async function POST(req: NextRequest) {
  try {
    const { messages, sessionId } = await req.json()

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json({ error: 'Invalid messages' }, { status: 400 })
    }

    // Get AI response
    const reply = await chatWithGrok(messages as ChatMessage[])

    // Optionally save chat history if user is logged in
    try {
      const supabase = createServerSupabase()
      const { data: { user } } = await supabase.auth.getUser()

      if (user && sessionId) {
        // Save last user message and AI reply
        const lastUserMsg = messages[messages.length - 1]
        await supabase.from('chat_history').insert([
          { user_id: user.id, session_id: sessionId, role: 'user', content: lastUserMsg.content },
          { user_id: user.id, session_id: sessionId, role: 'assistant', content: reply }
        ])
      }
    } catch (e) {
      // Non-critical - continue even if history save fails
      console.error('Chat history save error:', e)
    }

    return NextResponse.json({ reply })

  } catch (error) {
    console.error('Chat API error:', error)
    return NextResponse.json(
      { error: 'Failed to get AI response. Please try again.' },
      { status: 500 }
    )
  }
}

// Streaming endpoint
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const message = searchParams.get('message')

  if (!message) {
    return NextResponse.json({ error: 'No message provided' }, { status: 400 })
  }

  const encoder = new TextEncoder()

  const stream = new ReadableStream({
    async start(controller) {
      try {
        const { chatWithGrokStream } = await import('@/lib/grok')
        const messages: ChatMessage[] = [{ role: 'user', content: message }]

        for await (const chunk of chatWithGrokStream(messages)) {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ text: chunk })}\n\n`))
        }
        controller.enqueue(encoder.encode('data: [DONE]\n\n'))
      } catch (e) {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify({ error: 'Stream failed' })}\n\n`))
      } finally {
        controller.close()
      }
    }
  })

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    }
  })
}
