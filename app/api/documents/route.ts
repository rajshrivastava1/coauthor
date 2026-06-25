import { NextResponse } from 'next/server'
import { z } from 'zod'
import prisma from '@/lib/db/prisma'
import { requireUser } from '@/lib/auth/permissions'

const CreateDocumentSchema = z.object({ title: z.string().min(1).max(120).optional() })

export async function GET() {
  try {
    const user = await requireUser()
    const documents = await prisma.documentMember.findMany({
      where: { userId: user.id },
      orderBy: { document: { updatedAt: 'desc' } },
      include: {
        document: {
          include: {
            members: {
              take: 4,
              include: { user: { select: { id: true, name: true, email: true, avatar: true, color: true } } }
            },
            _count: { select: { members: true } }
          }
        }
      }
    })

    return NextResponse.json({
      documents: documents.map((row) => ({
        id: row.document.id,
        title: row.document.title,
        updatedAt: row.document.updatedAt,
        role: row.role,
        memberCount: row.document._count.members,
        members: row.document.members
      }))
    })
  } catch {
    return NextResponse.json({ error: 'Unauthenticated' }, { status: 401 })
  }
}

export async function POST(req: Request) {
  try {
    const user = await requireUser()
    const parsed = CreateDocumentSchema.safeParse(await req.json().catch(() => ({})))
    if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })

    const document = await prisma.document.create({
      data: {
        title: parsed.data.title?.trim() || 'Untitled Document',
        members: { create: { userId: user.id, role: 'OWNER' } }
      }
    })

    return NextResponse.json({ document }, { status: 201 })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Unable to create document' }, { status: 500 })
  }
}
