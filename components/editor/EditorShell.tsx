'use client'

import { CoAuthorEditor } from '@/components/editor/CoAuthorEditor'

type EditorDocument = {
  id: string
  title: string
  createdAt: string
  updatedAt: string
  members: Array<{
    id: string
    role: 'OWNER' | 'EDITOR' | 'VIEWER'
    joinedAt: string
    user: {
      id: string
      name: string
      email: string
      avatar: string | null
      color: string
    }
  }>
}

type EditorUser = {
  id: string
  name: string
  email: string
  avatar: string | null
  color: string
}

export function EditorShell({
  document,
  user,
  userRole
}: {
  document: EditorDocument
  user: EditorUser
  userRole: 'OWNER' | 'EDITOR' | 'VIEWER'
}) {
  return (
    <CoAuthorEditor
      docId={document.id}
      initialTitle={document.title}
      user={user}
      userRole={userRole}
      members={document.members}
    />
  )
}