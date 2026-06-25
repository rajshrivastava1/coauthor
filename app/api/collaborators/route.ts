import { NextResponse } from 'next/server'
import { z } from 'zod'
import prisma from '@/lib/db/prisma'
import { auth } from '@/lib/auth/auth'

const AddCollaboratorSchema = z.object({
  docId: z.string().min(1),
  email: z.string().email(),
  role: z.enum(['EDITOR', 'VIEWER'])
})

const UpdateCollaboratorSchema = z.object({
  docId: z.string().min(1),
  userId: z.string().min(1),
  role: z.enum(['EDITOR', 'VIEWER'])
})

async function getCurrentUserId() {
  const session = await auth()

  if (!session?.user?.id) {
    return null
  }

  return session.user.id
}

async function requireOwner(docId: string, userId: string) {
  const membership = await prisma.documentMember.findUnique({
    where: {
      documentId_userId: {
        documentId: docId,
        userId
      }
    }
  })

  return membership?.role === 'OWNER'
}

export async function GET(req: Request) {
  try {
    const userId = await getCurrentUserId()

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const docId = searchParams.get('docId')

    if (!docId) {
      return NextResponse.json({ error: 'Document id is required' }, { status: 400 })
    }

    const membership = await prisma.documentMember.findUnique({
      where: {
        documentId_userId: {
          documentId: docId,
          userId
        }
      }
    })

    if (!membership) {
      return NextResponse.json({ error: 'You do not have access to this document' }, { status: 403 })
    }

    const members = await prisma.documentMember.findMany({
      where: {
        documentId: docId
      },
      orderBy: [
        {
          role: 'asc'
        },
        {
          joinedAt: 'asc'
        }
      ],
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true,
            color: true
          }
        }
      }
    })

    return NextResponse.json({ members })
  } catch (error) {
    console.error('GET collaborators error:', error)

    return NextResponse.json(
      { error: 'Unable to load collaborators' },
      { status: 500 }
    )
  }
}

export async function POST(req: Request) {
  try {
    const userId = await getCurrentUserId()

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const parsed = AddCollaboratorSchema.safeParse(await req.json())

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid collaborator details' },
        { status: 400 }
      )
    }

    const { docId, role } = parsed.data
    const email = parsed.data.email.trim().toLowerCase()

    const isOwner = await requireOwner(docId, userId)

    if (!isOwner) {
      return NextResponse.json(
        { error: 'Only document owner can share this document' },
        { status: 403 }
      )
    }

    const targetUser = await prisma.user.findFirst({
      where: {
        email: {
          equals: email,
          mode: 'insensitive'
        }
      }
    })

    if (!targetUser) {
      return NextResponse.json(
        {
          error: 'User not found. Ask this person to register first, then share again.'
        },
        { status: 404 }
      )
    }

    if (targetUser.id === userId) {
      return NextResponse.json(
        { error: 'You are already the owner of this document' },
        { status: 400 }
      )
    }

    const existingMember = await prisma.documentMember.findUnique({
      where: {
        documentId_userId: {
          documentId: docId,
          userId: targetUser.id
        }
      }
    })

    if (existingMember?.role === 'OWNER') {
      return NextResponse.json(
        { error: 'Owner role cannot be changed' },
        { status: 400 }
      )
    }

    let member

    if (existingMember) {
      member = await prisma.documentMember.update({
        where: {
          id: existingMember.id
        },
        data: {
          role
        },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              avatar: true,
              color: true
            }
          }
        }
      })
    } else {
      member = await prisma.documentMember.create({
        data: {
          documentId: docId,
          userId: targetUser.id,
          role
        },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              avatar: true,
              color: true
            }
          }
        }
      })
    }

    return NextResponse.json({
      success: true,
      member
    })
  } catch (error) {
    console.error('POST collaborators error:', error)

    return NextResponse.json(
      { error: 'Unable to add collaborator' },
      { status: 500 }
    )
  }
}

export async function PATCH(req: Request) {
  try {
    const userId = await getCurrentUserId()

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const parsed = UpdateCollaboratorSchema.safeParse(await req.json())

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid collaborator details' },
        { status: 400 }
      )
    }

    const { docId, userId: targetUserId, role } = parsed.data

    const isOwner = await requireOwner(docId, userId)

    if (!isOwner) {
      return NextResponse.json(
        { error: 'Only document owner can update collaborator roles' },
        { status: 403 }
      )
    }

    const member = await prisma.documentMember.findUnique({
      where: {
        documentId_userId: {
          documentId: docId,
          userId: targetUserId
        }
      }
    })

    if (!member) {
      return NextResponse.json(
        { error: 'Collaborator not found' },
        { status: 404 }
      )
    }

    if (member.role === 'OWNER') {
      return NextResponse.json(
        { error: 'Owner role cannot be changed' },
        { status: 400 }
      )
    }

    const updated = await prisma.documentMember.update({
      where: {
        id: member.id
      },
      data: {
        role
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true,
            color: true
          }
        }
      }
    })

    return NextResponse.json({
      success: true,
      member: updated
    })
  } catch (error) {
    console.error('PATCH collaborators error:', error)

    return NextResponse.json(
      { error: 'Unable to update collaborator' },
      { status: 500 }
    )
  }
}

export async function DELETE(req: Request) {
  try {
    const userId = await getCurrentUserId()

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const docId = searchParams.get('docId')
    const targetUserId = searchParams.get('userId')

    if (!docId || !targetUserId) {
      return NextResponse.json(
        { error: 'Document id and user id are required' },
        { status: 400 }
      )
    }

    const isOwner = await requireOwner(docId, userId)

    if (!isOwner) {
      return NextResponse.json(
        { error: 'Only document owner can remove collaborators' },
        { status: 403 }
      )
    }

    if (targetUserId === userId) {
      return NextResponse.json(
        { error: 'Owner cannot remove himself' },
        { status: 400 }
      )
    }

    const member = await prisma.documentMember.findUnique({
      where: {
        documentId_userId: {
          documentId: docId,
          userId: targetUserId
        }
      }
    })

    if (!member) {
      return NextResponse.json(
        { error: 'Collaborator not found' },
        { status: 404 }
      )
    }

    if (member.role === 'OWNER') {
      return NextResponse.json(
        { error: 'Owner cannot be removed' },
        { status: 400 }
      )
    }

    await prisma.documentMember.delete({
      where: {
        id: member.id
      }
    })

    return NextResponse.json({
      success: true
    })
  } catch (error) {
    console.error('DELETE collaborators error:', error)

    return NextResponse.json(
      { error: 'Unable to remove collaborator' },
      { status: 500 }
    )
  }
}