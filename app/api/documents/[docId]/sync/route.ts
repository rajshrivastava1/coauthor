import { NextResponse } from 'next/server'
import * as Y from 'yjs'
import prisma from '@/lib/db/prisma'
import { SyncSchema } from '@/lib/validators/syncPayload'
import { canEdit, getDocumentRole, requireUser } from '@/lib/auth/permissions'
import { rateLimit } from '@/lib/rate-limit'

export async function POST(req: Request, { params }: { params: Promise<{ docId: string }> }) {
  try {
    const { docId } = await params
    const user = await requireUser()
    const limit = rateLimit(`sync:${user.id}:${docId}`, 60, 60_000)
    if (!limit.ok) return NextResponse.json({ error: 'Rate limit exceeded' }, { status: 429 })

    const role = await getDocumentRole(docId, user.id)
    if (!canEdit(role)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

    const parsed = SyncSchema.safeParse(await req.json())
    if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })

    const incomingUpdate = Uint8Array.from(Buffer.from(parsed.data.yjsUpdate, 'base64'))
    const document = await prisma.document.findUnique({ where: { id: docId }, select: { yjsState: true } })
    if (!document) return NextResponse.json({ error: 'Document not found' }, { status: 404 })

    const merged = document.yjsState
      ? Y.mergeUpdates([Uint8Array.from(document.yjsState), incomingUpdate])
      : incomingUpdate

    await prisma.document.update({
      where: { id: docId },
      data: { yjsState: Buffer.from(merged), updatedAt: new Date() }
    })

    return NextResponse.json({ success: true, serverTimestamp: Date.now() })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Unable to sync update' }, { status: 500 })
  }
}
