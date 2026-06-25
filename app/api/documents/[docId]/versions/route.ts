import { NextResponse } from 'next/server'
import { streamText, generateText } from 'ai'
import { openai } from '@ai-sdk/openai'
import prisma from '@/lib/db/prisma'
import { VersionCreateSchema } from '@/lib/validators/syncPayload'
import { canEdit, getDocumentRole, requireUser } from '@/lib/auth/permissions'

function roughTextFromState(state?: Buffer | Uint8Array | null) {
  if (!state) return ''
  return `Yjs snapshot size: ${state.byteLength} bytes. Generate a concise change summary if text extraction is not available.`
}

export async function GET(_: Request, { params }: { params: Promise<{ docId: string }> }) {
  try {
    const { docId } = await params
    const user = await requireUser()
    const role = await getDocumentRole(docId, user.id)
    if (!role) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

    const versions = await prisma.version.findMany({
      where: { documentId: docId },
      orderBy: { createdAt: 'desc' },
      take: 50,
      select: {
        id: true,
        label: true,
        summary: true,
        createdAt: true,
        createdBy: { select: { name: true, avatar: true } }
      }
    })

    return NextResponse.json({ versions })
  } catch {
    return NextResponse.json({ error: 'Unauthenticated' }, { status: 401 })
  }
}

export async function POST(req: Request, { params }: { params: Promise<{ docId: string }> }) {
  try {
    const { docId } = await params
    const user = await requireUser()
    const role = await getDocumentRole(docId, user.id)
    if (!canEdit(role)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

    const parsed = VersionCreateSchema.safeParse(await req.json().catch(() => ({})))
    if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })

    const document = await prisma.document.findUnique({ where: { id: docId }, select: { yjsState: true } })
    if (!document?.yjsState) return NextResponse.json({ error: 'No document state to snapshot yet' }, { status: 400 })

    const version = await prisma.version.create({
      data: {
        documentId: docId,
        createdById: user.id,
        label: parsed.data.label,
        yjsSnapshot: document.yjsState
      },
      select: { id: true, label: true, summary: true, createdAt: true, createdBy: { select: { name: true, avatar: true } } }
    })

    if (parsed.data.generateSummary && process.env.OPENAI_API_KEY) {
      generateText({
        model: openai('gpt-4o-mini'),
        system: 'Write a one-sentence professional version summary.',
        prompt: roughTextFromState(document.yjsState)
      })
        .then((result) => prisma.version.update({ where: { id: version.id }, data: { summary: result.text.slice(0, 500) } }))
        .catch((error) => console.error('Version summary failed', error))
    }

    return NextResponse.json({ version }, { status: 201 })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Unable to create version' }, { status: 500 })
  }
}
