import { redirect } from 'next/navigation'
import prisma from '@/lib/db/prisma'
import { auth } from '@/lib/auth/auth'
import { EditorShell } from '@/components/editor/EditorShell'

export default async function EditorPage({
  params
}: {
  params: Promise<{ docId: string }>
}) {
  const { docId } = await params
  const session = await auth()

  if (!session?.user?.id) {
    redirect('/login')
  }

  const membership = await prisma.documentMember.findUnique({
    where: {
      documentId_userId: {
        documentId: docId,
        userId: session.user.id
      }
    },
    select: {
      role: true,
      document: {
        select: {
          id: true,
          title: true,
          createdAt: true,
          updatedAt: true,
          members: {
            select: {
              id: true,
              role: true,
              joinedAt: true,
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
          }
        }
      }
    }
  })

  if (!membership) {
    redirect('/dashboard')
  }

  const safeDocument = {
    id: membership.document.id,
    title: membership.document.title,
    createdAt: membership.document.createdAt.toISOString(),
    updatedAt: membership.document.updatedAt.toISOString(),
    members: membership.document.members.map((member) => ({
      id: member.id,
      role: member.role,
      joinedAt: member.joinedAt.toISOString(),
      user: {
        id: member.user.id,
        name: member.user.name,
        email: member.user.email,
        avatar: member.user.avatar,
        color: member.user.color
      }
    }))
  }

  const safeUser = {
    id: session.user.id,
    name: session.user.name ?? 'User',
    email: session.user.email ?? '',
    avatar: session.user.avatar ?? null,
    color: session.user.color ?? '#6366f1'
  }

  return (
    <EditorShell
      document={safeDocument}
      user={safeUser}
      userRole={membership.role}
    />
  )
}