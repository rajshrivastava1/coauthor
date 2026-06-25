import { Role } from '@prisma/client'
import prisma from '@/lib/db/prisma'
import { auth } from '@/lib/auth/auth'

export async function requireUser() {
  const session = await auth()
  if (!session?.user?.id) throw new Error('UNAUTHENTICATED')
  return session.user
}

export async function getDocumentRole(documentId: string, userId: string) {
  const member = await prisma.documentMember.findUnique({
    where: { documentId_userId: { documentId, userId } }
  })
  return member?.role ?? null
}

export function canEdit(role: Role | null) {
  return role === Role.OWNER || role === Role.EDITOR
}

export function canOwn(role: Role | null) {
  return role === Role.OWNER
}
