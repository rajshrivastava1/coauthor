'use client'

import { useEffect, useMemo, useState } from 'react'
import {
  Loader2,
  Mail,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
  X
} from 'lucide-react'

import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { toast } from '@/components/ui/app-toast'

type CollaboratorRole = 'OWNER' | 'EDITOR' | 'VIEWER'

type CollaboratorMember = {
  id: string
  userId?: string
  role: CollaboratorRole
  user: {
    id: string
    name: string
    email: string
    avatar?: string | null
    color?: string | null
  }
}

type ShareDocumentDialogProps = {
  docId: string
  open: boolean
  onOpenChange: (open: boolean) => void
}

const editableRoles: CollaboratorRole[] = ['EDITOR', 'VIEWER']

function buildCollaboratorUrl(docId: string, userId?: string) {
  const params = new URLSearchParams()

  params.set('documentId', docId)
  params.set('docId', docId)
  params.set('id', docId)

  if (userId) {
    params.set('userId', userId)
  }

  return `/api/collaborators?${params.toString()}`
}

function getMemberUserId(member: CollaboratorMember) {
  return member.user?.id || member.userId || ''
}

export function ShareDocumentDialog({
  docId,
  open,
  onOpenChange
}: ShareDocumentDialogProps) {
  const [members, setMembers] = useState<CollaboratorMember[]>([])
  const [email, setEmail] = useState('')
  const [role, setRole] = useState<CollaboratorRole>('VIEWER')
  const [loading, setLoading] = useState(false)
  const [adding, setAdding] = useState(false)
  const [actionUserId, setActionUserId] = useState<string | null>(null)
  const [removeMember, setRemoveMember] =
    useState<CollaboratorMember | null>(null)

  const owner = useMemo(() => {
    return members.find((member) => member.role === 'OWNER')
  }, [members])

  async function loadMembers() {
    if (!docId) {
      setMembers([])

      toast({
        type: 'error',
        title: 'Document missing',
        description: 'Document id was not found for sharing.'
      })

      return
    }

    try {
      setLoading(true)

      const res = await fetch(buildCollaboratorUrl(docId), {
        cache: 'no-store'
      })

      const data = await res.json().catch(() => null)

      if (!res.ok) {
        throw new Error(data?.error || 'Unable to load collaborators.')
      }

      const nextMembers = Array.isArray(data)
        ? data
        : Array.isArray(data?.members)
          ? data.members
          : Array.isArray(data?.collaborators)
            ? data.collaborators
            : []

      setMembers(nextMembers)
    } catch (error) {
      toast({
        type: 'error',
        title: 'Failed to load collaborators',
        description:
          error instanceof Error ? error.message : 'Please try again.'
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!open) return

    void loadMembers()
  }, [open, docId])

  function closeDialog() {
    if (adding || loading || actionUserId) return

    setEmail('')
    setRole('VIEWER')
    onOpenChange(false)
  }

  async function handleAddCollaborator() {
    const nextEmail = email.trim().toLowerCase()

    if (!docId) {
      toast({
        type: 'error',
        title: 'Document missing',
        description: 'Document id was not found for sharing.'
      })
      return
    }

    if (!nextEmail) {
      toast({
        type: 'warning',
        title: 'Email required',
        description: 'Enter the registered user email address.'
      })
      return
    }

    try {
      setAdding(true)

      const res = await fetch(buildCollaboratorUrl(docId), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          documentId: docId,
          docId,
          id: docId,
          email: nextEmail,
          role
        })
      })

      const data = await res.json().catch(() => null)

      if (!res.ok) {
        throw new Error(
          data?.error ||
            'Unable to add collaborator. Ask this person to register first.'
        )
      }

      setEmail('')
      setRole('VIEWER')

      await loadMembers()

      toast({
        type: 'success',
        title: 'Collaborator added',
        description: `${nextEmail} has been added as ${role}.`
      })
    } catch (error) {
      toast({
        type: 'error',
        title: 'Unable to add collaborator',
        description:
          error instanceof Error ? error.message : 'Please try again.'
      })
    } finally {
      setAdding(false)
    }
  }

  async function handleRoleChange(userId: string, nextRole: CollaboratorRole) {
    if (!docId || !userId) {
      toast({
        type: 'error',
        title: 'Missing details',
        description: 'Document id or user id was not found.'
      })
      return
    }

    try {
      setActionUserId(userId)

      const res = await fetch(buildCollaboratorUrl(docId, userId), {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          documentId: docId,
          docId,
          id: docId,
          userId,
          role: nextRole
        })
      })

      const data = await res.json().catch(() => null)

      if (!res.ok) {
        throw new Error(data?.error || 'Unable to update role.')
      }

      await loadMembers()

      toast({
        type: 'success',
        title: 'Role updated',
        description: `Collaborator role changed to ${nextRole}.`
      })
    } catch (error) {
      toast({
        type: 'error',
        title: 'Unable to update role',
        description:
          error instanceof Error ? error.message : 'Please try again.'
      })
    } finally {
      setActionUserId(null)
    }
  }

  async function executeRemoveCollaborator(member: CollaboratorMember) {
    const userId = getMemberUserId(member)

    if (!docId || !userId) {
      toast({
        type: 'error',
        title: 'Missing details',
        description: 'Document id or user id was not found.'
      })
      return
    }

    try {
      setActionUserId(userId)

      const res = await fetch(buildCollaboratorUrl(docId, userId), {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          documentId: docId,
          docId,
          id: docId,
          userId
        })
      })

      const data = await res.json().catch(() => null)

      if (!res.ok) {
        throw new Error(data?.error || 'Unable to remove collaborator.')
      }

      await loadMembers()

      toast({
        type: 'success',
        title: 'Collaborator removed',
        description: `${member.user.email} no longer has access.`
      })
    } catch (error) {
      toast({
        type: 'error',
        title: 'Unable to remove collaborator',
        description:
          error instanceof Error ? error.message : 'Please try again.'
      })
    } finally {
      setActionUserId(null)
      setRemoveMember(null)
    }
  }

  if (!open) return null

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/75 p-3 backdrop-blur-sm sm:items-center sm:p-4">
        <button
          type="button"
          aria-label="Close share dialog backdrop"
          className="absolute inset-0 cursor-default"
          onClick={closeDialog}
        />

        <div className="relative flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-slate-800 bg-slate-900 shadow-2xl">
          <div className="shrink-0 border-b border-slate-800 px-5 py-5 sm:px-6">
            <div className="flex min-w-0 items-start justify-between gap-4">
              <div className="min-w-0">
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-500/10 text-indigo-300 ring-1 ring-indigo-500/20 sm:h-12 sm:w-12">
                  <Users className="h-5 w-5 sm:h-6 sm:w-6" />
                </div>

                <h2 className="text-xl font-black text-white sm:text-2xl">
                  Share document
                </h2>

                <p className="mt-2 text-sm leading-6 text-slate-400">
                  Add registered users and manage document access.
                </p>
              </div>

              <button
                type="button"
                onClick={closeDialog}
                disabled={adding || loading || !!actionUserId}
                className="shrink-0 rounded-xl p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white disabled:opacity-60"
                aria-label="Close share dialog"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 [scrollbar-color:#475569_transparent] [scrollbar-width:thin] sm:px-6">
            <div className="rounded-3xl border border-slate-800 bg-slate-950/70 p-4 sm:p-5">
              <div className="mb-4 flex items-center gap-3">
                <UserPlus className="h-5 w-5 shrink-0 text-indigo-300" />

                <h3 className="font-black text-white">Add collaborator</h3>
              </div>

              <div className="grid gap-3 lg:grid-cols-[1fr_140px_auto]">
                <div className="relative min-w-0">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" />

                  <input
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="registered@email.com"
                    className="h-12 w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 pl-10 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-indigo-500"
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') {
                        event.preventDefault()
                        void handleAddCollaborator()
                      }

                      if (event.key === 'Escape') {
                        event.preventDefault()
                        closeDialog()
                      }
                    }}
                  />
                </div>

                <select
                  value={role}
                  onChange={(event) =>
                    setRole(event.target.value as CollaboratorRole)
                  }
                  className="h-12 w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 text-sm font-bold text-white outline-none transition focus:border-indigo-500"
                >
                  <option value="VIEWER">Viewer</option>
                  <option value="EDITOR">Editor</option>
                </select>

                <button
                  type="button"
                  onClick={() => void handleAddCollaborator()}
                  disabled={adding}
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-5 text-sm font-bold text-white transition hover:bg-indigo-500 disabled:opacity-60 lg:w-auto"
                >
                  {adding && <Loader2 className="h-4 w-4 animate-spin" />}
                  Add
                </button>
              </div>

              <p className="mt-3 text-xs leading-5 text-slate-500">
                User must already have a registered CoAuthor account.
              </p>
            </div>

            <div className="mt-5">
              <div className="mb-4 flex min-w-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <h3 className="font-black text-white">People with access</h3>

                {owner && (
                  <span className="max-w-full truncate rounded-full border border-indigo-500/20 bg-indigo-500/10 px-3 py-1 text-xs font-bold text-indigo-200">
                    Owner: {owner.user.name}
                  </span>
                )}
              </div>

              {loading ? (
                <div className="flex items-center justify-center rounded-3xl border border-slate-800 bg-slate-950/60 py-12 text-sm text-slate-500">
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Loading collaborators...
                </div>
              ) : members.length === 0 ? (
                <div className="rounded-3xl border border-dashed border-slate-700 bg-slate-950/60 p-6 text-center text-sm text-slate-500">
                  No collaborators found.
                </div>
              ) : (
                <div className="space-y-3">
                  {members.map((member) => {
                    const memberUserId = getMemberUserId(member)
                    const busy = actionUserId === memberUserId
                    const isOwner = member.role === 'OWNER'
                    const initial =
                      member.user.name?.charAt(0)?.toUpperCase() ||
                      member.user.email?.charAt(0)?.toUpperCase() ||
                      'U'

                    return (
                      <div
                        key={member.id}
                        className="grid min-w-0 gap-4 rounded-3xl border border-slate-800 bg-slate-950/70 p-4 sm:grid-cols-[auto_1fr_auto] sm:items-center"
                      >
                        <div className="flex min-w-0 items-center gap-3 sm:contents">
                          <div
                            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-black text-white"
                            style={{
                              backgroundColor: member.user.color || '#6366f1'
                            }}
                          >
                            {initial}
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="truncate font-bold text-white">
                              {member.user.name}
                            </p>

                            <p className="truncate text-sm text-slate-500">
                              {member.user.email}
                            </p>
                          </div>
                        </div>

                        <div className="flex min-w-0 items-center justify-between gap-3 sm:justify-end">
                          {isOwner ? (
                            <div className="inline-flex h-10 items-center gap-2 rounded-2xl border border-indigo-500/20 bg-indigo-500/10 px-3 text-sm font-bold text-indigo-200">
                              <ShieldCheck className="h-4 w-4 shrink-0" />
                              Owner
                            </div>
                          ) : (
                            <>
                              <select
                                value={member.role}
                                onChange={(event) =>
                                  void handleRoleChange(
                                    memberUserId,
                                    event.target.value as CollaboratorRole
                                  )
                                }
                                disabled={busy}
                                className="h-10 min-w-0 flex-1 rounded-xl border border-slate-700 bg-slate-900 px-3 text-sm font-bold text-white outline-none transition focus:border-indigo-500 disabled:opacity-60 sm:w-32 sm:flex-none"
                              >
                                {editableRoles.map((item) => (
                                  <option key={item} value={item}>
                                    {item}
                                  </option>
                                ))}
                              </select>

                              <button
                                type="button"
                                onClick={() => setRemoveMember(member)}
                                disabled={busy}
                                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-400 transition hover:bg-red-950/50 hover:text-red-200 disabled:opacity-60"
                                aria-label="Remove collaborator"
                              >
                                {busy ? (
                                  <Loader2 className="h-5 w-5 animate-spin" />
                                ) : (
                                  <Trash2 className="h-5 w-5" />
                                )}
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={!!removeMember}
        title="Remove collaborator?"
        description={
          removeMember
            ? `${removeMember.user.email} will lose access to this document.`
            : 'This collaborator will lose access to this document.'
        }
        confirmLabel="Remove"
        variant="danger"
        loading={!!actionUserId}
        onCancel={() => setRemoveMember(null)}
        onConfirm={() => {
          if (!removeMember) return
          void executeRemoveCollaborator(removeMember)
        }}
      />
    </>
  )
}