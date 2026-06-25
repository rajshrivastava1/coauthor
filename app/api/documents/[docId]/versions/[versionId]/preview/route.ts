import { NextResponse } from 'next/server'
import prisma from '@/lib/db/prisma'
import { getDocumentRole, requireUser } from '@/lib/auth/permissions'

export async function GET(_: Request, { params }: { params: Promise<{ docId: string; versionId: string }> }) {
  try {
    const { docId, versionId } = await params

    const user = await requireUser()
    const role = await getDocumentRole(docId, user.id)

    if (!role) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const version = await prisma.version.findFirst({
      where: {
        id: versionId,
        documentId: docId
      },
      select: {
        id: true,
        label: true,
        summary: true,
        createdAt: true,
        yjsSnapshot: true,
        createdBy: {
          select: {
            name: true,
            avatar: true
          }
        }
      }
    })

    if (!version) {
      return NextResponse.json({ error: 'Version not found' }, { status: 404 })
    }

    return NextResponse.json({
      version: {
        id: version.id,
        label: version.label,
        summary: version.summary,
        createdAt: version.createdAt,
        createdBy: version.createdBy,
        yjsSnapshotBase64: Buffer.from(version.yjsSnapshot).toString('base64')
      }
    })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Unable to preview version' }, { status: 500 })
  }
}