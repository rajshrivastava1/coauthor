import { NextResponse } from 'next/server'
import { generateText } from 'ai'
import { openai } from '@ai-sdk/openai'
import { z } from 'zod'

import { requireUser } from '@/lib/auth/permissions'
import { rateLimit } from '@/lib/rate-limit'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

type AIMode = 'summarize' | 'improve' | 'grammar' | 'concise' | 'expand'

const Schema = z.object({
  content: z.string().min(20).max(50_000),
  mode: z.enum(['summarize', 'improve', 'grammar', 'concise', 'expand'])
})

const prompts: Record<AIMode, string> = {
  summarize:
    'You are a professional editor. Write a clear 3-5 sentence executive summary of the following text. Return only the summary.',
  improve:
    'Rewrite the following text to be more clear, polished, and professional. Preserve the original meaning. Return only the improved text.',
  grammar:
    'Fix grammar, spelling, punctuation, and sentence structure. Preserve the original meaning. Return only the corrected text.',
  concise:
    'Make this text about 40% shorter while preserving all key information. Return only the revised text.',
  expand:
    'Expand this text with more detail, clearer explanation, and useful examples. Return only the expanded text.'
}

function hasUsableOpenAIKey(apiKey?: string) {
  if (!apiKey) return false

  const value = apiKey.trim().toLowerCase()

  if (value.length < 20) return false
  if (value === 'dummy') return false
  if (value.includes('your-key')) return false
  if (value.includes('your_openai_api_key')) return false
  if (value.includes('placeholder')) return false

  return true
}

function textResponse(text: string, status = 200) {
  return new Response(text, {
    status,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-store'
    }
  })
}

function localFallback(content: string, mode: AIMode) {
  const clean = content.replace(/\s+/g, ' ').trim()
  const sentences = clean.split(/(?<=[.!?])\s+/).filter(Boolean)

  if (mode === 'summarize') {
    const selected = sentences.slice(0, 4).join(' ')
    return selected || clean.slice(0, 600)
  }

  if (mode === 'concise') {
    const words = clean.split(' ')
    return words.slice(0, Math.max(20, Math.floor(words.length * 0.6))).join(' ')
  }

  if (mode === 'expand') {
    return `${clean}\n\nAdditional detail: This section can be expanded further with clearer context, supporting examples, and practical next steps. Add concrete examples, dates, owners, and measurable outcomes where possible.`
  }

  if (mode === 'grammar') {
    return clean
      .replace(/\bi\b/g, 'I')
      .replace(/\s+([,.!?])/g, '$1')
      .replace(/(^\w|\.\s+\w)/g, (match) => match.toUpperCase())
  }

  return clean
}

export async function GET() {
  const apiKey = process.env.OPENAI_API_KEY
  const model = process.env.OPENAI_MODEL || 'gpt-4o-mini'

  return NextResponse.json(
    {
      ok: true,
      route: '/api/ai/summarize',
      model,
      hasOpenAIKey: hasUsableOpenAIKey(apiKey)
    },
    {
      headers: {
        'Cache-Control': 'no-store'
      }
    }
  )
}

export async function POST(req: Request) {
  try {
    const user = await requireUser()
    const limit = rateLimit(`ai:${user.id}`, 20, 60_000)

    if (!limit.ok) {
      return textResponse('Rate limit exceeded. Please try again later.', 429)
    }

    let body: unknown

    try {
      body = await req.json()
    } catch {
      return textResponse('Invalid request body.', 400)
    }

    const parsed = Schema.safeParse(body)

    if (!parsed.success) {
      return textResponse('Invalid AI request. Add at least 20 characters.', 400)
    }

    const { content, mode } = parsed.data
    const apiKey = process.env.OPENAI_API_KEY
    const model = process.env.OPENAI_MODEL || 'gpt-4o-mini'

    if (!hasUsableOpenAIKey(apiKey)) {
      return textResponse(localFallback(content, mode), 200)
    }

    const result = await generateText({
      model: openai(model),
      system: prompts[mode],
      prompt: content,
      temperature: 0.2,
      maxOutputTokens: Number(process.env.AI_MAX_OUTPUT_TOKENS || 200)
    })

    const output = result.text?.trim()

    if (!output) {
      return textResponse(localFallback(content, mode), 200)
    }

    return textResponse(output, 200)
  } catch (error) {
    console.error('[api/ai/summarize] failed', error)

    return textResponse(
      'AI request failed. Please check your OpenAI API key, credits, and terminal logs.',
      500
    )
  }
}