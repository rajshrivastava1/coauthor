import { NextResponse } from 'next/server'
import prisma from '@/lib/db/prisma'
import { canOwn, getDocumentRole, requireUser } from '@/lib/auth/permissions'

export async function DELETE(_: Request, { params }: { params: Promise<{ docId: string; versionId: string }> }) {
  try {
    const { docId, versionId } = await params
    const user = await requireUser()
    const role = await getDocumentRole(docId, user.id)
    if (!canOwn(role)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

    const count = await prisma.version.count({ where: { documentId: docId } })
    if (count <= 1) return NextResponse.json({ error: 'Cannot delete the only version' }, { status: 400 })

    await prisma.version.delete({ where: { id: versionId } })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Unable to delete version' }, { status: 500 })
  }
}
