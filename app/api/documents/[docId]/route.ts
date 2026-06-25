import { NextResponse } from 'next/server'
import { z } from 'zod'
import prisma from '@/lib/db/prisma'
import { canEdit, canOwn, getDocumentRole, requireUser } from '@/lib/auth/permissions'

const UpdateSchema = z.object({ title: z.string().min(1).max(120) })

export async function GET(_: Request, { params }: { params: Promise<{ docId: string }> }) {
  try {
    const { docId } = await params
    const user = await requireUser()
    const role = await getDocumentRole(docId, user.id)
    if (!role) return NextResponse.json({ error: 'Not found' }, { status: 404 })

    const document = await prisma.document.findUnique({
      where: { id: docId },
      include: {
        members: { include: { user: { select: { id: true, name: true, email: true, avatar: true, color: true } } } }
      }
    })
    return NextResponse.json({ document, role })
  } catch {
    return NextResponse.json({ error: 'Unauthenticated' }, { status: 401 })
  }
}

export async function PATCH(req: Request, { params }: { params: Promise<{ docId: string }> }) {
  try {
    const { docId } = await params
    const user = await requireUser()
    const role = await getDocumentRole(docId, user.id)
    if (!canEdit(role)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

    const parsed = UpdateSchema.safeParse(await req.json())
    if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })

    const document = await prisma.document.update({ where: { id: docId }, data: { title: parsed.data.title } })
    return NextResponse.json({ document })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Unable to update document' }, { status: 500 })
  }
}

export async function DELETE(_: Request, { params }: { params: Promise<{ docId: string }> }) {
  try {
    const { docId } = await params
    const user = await requireUser()
    const role = await getDocumentRole(docId, user.id)
    if (!canOwn(role)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

    await prisma.document.delete({ where: { id: docId } })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Unable to delete document' }, { status: 500 })
  }
}
