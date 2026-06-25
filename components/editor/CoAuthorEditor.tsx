'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, Clock3, Loader2, ShieldCheck, Users } from 'lucide-react'
import { EditorContent, useEditor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Underline from '@tiptap/extension-underline'
import Collaboration from '@tiptap/extension-collaboration'
import CollaborationCursor from '@tiptap/extension-collaboration-cursor'
import { HocuspocusProvider } from '@hocuspocus/provider'
import { IndexeddbPersistence } from 'y-indexeddb'
import * as Y from 'yjs'

import { EditorToolbar } from '@/components/editor/EditorToolbar'
import {
  ConnectionStatusBar,
  EditorConnectionStatus
} from '@/components/editor/ConnectionStatusBar'
import { VersionHistoryPanel } from '@/components/editor/VersionHistoryPanel'
import { AISummarizePanel } from '@/components/editor/AISummarizePanel'
import { ShareDocumentDialog } from '@/components/dashboard/ShareDocumentDialog'
import { useOfflineSync } from '@/hooks/useOfflineSync'
import { toast } from '@/components/ui/app-toast'

type EditorMember = {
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
}

type EditorUser = {
  id: string
  name: string
  email: string
  avatar: string | null
  color: string
}

type CoAuthorEditorProps = {
  docId: string
  initialTitle: string
  user: EditorUser
  userRole: 'OWNER' | 'EDITOR' | 'VIEWER'
  members: EditorMember[]
}

const AUTO_SNAPSHOT_IDLE_MS = 15000
const AUTO_SNAPSHOT_MIN_GAP_MS = 120000
const AUTO_SNAPSHOT_MIN_TEXT_LENGTH = 30
const AUTO_SNAPSHOT_CHECK_INTERVAL_MS = 10000

function formatSnapshotLabelDate(date: Date) {
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

function createContentHash(value: string) {
  let hash = 0

  for (let index = 0; index < value.length; index += 1) {
    hash = (hash << 5) - hash + value.charCodeAt(index)
    hash |= 0
  }

  return `${value.length}:${hash}`
}

export function CoAuthorEditor({
  docId,
  initialTitle,
  user,
  userRole,
  members
}: CoAuthorEditorProps) {
  const [title, setTitle] = useState(initialTitle)
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null)
  const [provider, setProvider] = useState<HocuspocusProvider | null>(null)
  const [authToken, setAuthToken] = useState('')
  const [historyOpen, setHistoryOpen] = useState(false)
  const [aiOpen, setAiOpen] = useState(false)
  const [shareOpen, setShareOpen] = useState(false)
  const [autoSnapshotRefreshKey, setAutoSnapshotRefreshKey] = useState(0)
  const [connectionStatus, setConnectionStatus] =
    useState<EditorConnectionStatus>('connecting')

  const [stats, setStats] = useState({
    words: 0,
    characters: 0
  })

  const autoSnapshotSavingRef = useRef(false)
  const lastAutoSnapshotAtRef = useRef(0)
  const lastAutoSnapshotHashRef = useRef('')
  const lastEditorChangeAtRef = useRef(0)
  const hasEditorChangedRef = useRef(false)

  const editable = userRole !== 'VIEWER'

  const ydoc = useMemo(() => new Y.Doc(), [docId])

  useEffect(() => {
    const persistence = new IndexeddbPersistence(
      `coauthor:doc:${docId}`,
      ydoc
    )

    return () => {
      void persistence.destroy()
    }
  }, [docId, ydoc])

  useEffect(() => {
    let disposed = false
    let activeProvider: HocuspocusProvider | null = null

    async function connect() {
      try {
        setConnectionStatus(
          typeof navigator !== 'undefined' && !navigator.onLine
            ? 'offline'
            : 'connecting'
        )

        const tokenRes = await fetch('/api/auth/ws-token', {
          cache: 'no-store'
        })

        const tokenData = await tokenRes.json().catch(() => null)
        const token = tokenData?.token || ''

        if (disposed) return

        if (!token) {
          setConnectionStatus('disconnected')
          return
        }

        setAuthToken(token)

        activeProvider = new HocuspocusProvider({
          url:
            process.env.NEXT_PUBLIC_HOCUSPOCUS_URL ||
            'ws://localhost:1234',
          name: docId,
          document: ydoc,
          token,
          onAuthenticationFailed: () => {
            if (disposed) return
            setConnectionStatus('disconnected')
          }
        })

        const handleStatus = ({ status }: { status: string }) => {
          if (disposed) return

          if (status === 'connected') {
            setConnectionStatus('connected')
            return
          }

          if (status === 'connecting') {
            setConnectionStatus('connecting')
            return
          }

          if (status === 'disconnected') {
            setConnectionStatus(
              typeof navigator !== 'undefined' && navigator.onLine
                ? 'disconnected'
                : 'offline'
            )
          }
        }

        const handleSynced = () => {
          if (disposed) return
          setConnectionStatus('connected')
        }

        activeProvider.on('status', handleStatus)
        activeProvider.on('synced', handleSynced)

        setProvider(activeProvider)
      } catch {
        setConnectionStatus(
          typeof navigator !== 'undefined' && navigator.onLine
            ? 'disconnected'
            : 'offline'
        )
      }
    }

    function handleOnline() {
      setConnectionStatus('connecting')
    }

    function handleOffline() {
      setConnectionStatus('offline')
    }

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)

    void connect()

    return () => {
      disposed = true

      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)

      activeProvider?.destroy()
      setProvider(null)
    }
  }, [docId, ydoc])

  const editor = useEditor(
    {
      immediatelyRender: false,
      editable,
      extensions: [
        StarterKit.configure({
          history: false
        }),
        Underline,
        Collaboration.configure({
          document: ydoc
        }),
        ...(provider
          ? [
              CollaborationCursor.configure({
                provider,
                user: {
                  name: user.name,
                  color: user.color || '#6366f1'
                }
              })
            ]
          : [])
      ],
      editorProps: {
        attributes: {
          class:
            'coauthor-editor prose prose-invert max-w-none min-h-[420px] sm:min-h-[520px] focus:outline-none text-slate-100 break-words'
        }
      }
    },
    [provider, ydoc, editable, user.name, user.color]
  )

  const { pendingCount, isSyncing } = useOfflineSync(
    docId,
    ydoc,
    authToken,
    editable
  )

  const saveTitle = useCallback(async () => {
    if (!editable) return

    const nextTitle = title.trim() || 'Untitled Document'

    const res = await fetch(`/api/documents/${docId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        title: nextTitle
      })
    })

    if (res.ok) {
      setLastSavedAt(new Date())
    }
  }, [docId, title, editable])

  useEffect(() => {
    if (!editable) return

    const timeout = window.setTimeout(() => {
      void saveTitle()
    }, 900)

    return () => {
      window.clearTimeout(timeout)
    }
  }, [editable, saveTitle])

  useEffect(() => {
    if (!editor) return

    const activeEditor = editor

    function updateStats() {
      const text = activeEditor.getText()
      const cleanText = text.trim()

      setStats({
        words: cleanText ? cleanText.split(/\s+/).length : 0,
        characters: text.length
      })

      setLastSavedAt(new Date())

      if (editable) {
        hasEditorChangedRef.current = true
        lastEditorChangeAtRef.current = Date.now()
      }
    }

    updateStats()

    activeEditor.on('update', updateStats)

    return () => {
      activeEditor.off('update', updateStats)
    }
  }, [editor, editable])

  const saveAutoSnapshot = useCallback(async () => {
    if (!editor || !editable) return
    if (autoSnapshotSavingRef.current) return
    if (!hasEditorChangedRef.current) return

    const text = editor.getText().trim()

    if (text.length < AUTO_SNAPSHOT_MIN_TEXT_LENGTH) return

    const now = Date.now()
    const timeSinceLastChange = now - lastEditorChangeAtRef.current
    const timeSinceLastSnapshot = now - lastAutoSnapshotAtRef.current

    if (timeSinceLastChange < AUTO_SNAPSHOT_IDLE_MS) return
    if (timeSinceLastSnapshot < AUTO_SNAPSHOT_MIN_GAP_MS) return

    const editorJson = editor.getJSON()
    const contentHash = createContentHash(JSON.stringify(editorJson))

    if (contentHash === lastAutoSnapshotHashRef.current) return

    try {
      autoSnapshotSavingRef.current = true

      const res = await fetch(`/api/documents/${docId}/versions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          label: `Auto snapshot - ${formatSnapshotLabelDate(new Date())}`,
          content: editorJson,
          json: editorJson,
          text,
          summary: text.slice(0, 240),
          type: 'AUTO'
        })
      })

      if (res.ok) {
        lastAutoSnapshotAtRef.current = now
        lastAutoSnapshotHashRef.current = contentHash
        hasEditorChangedRef.current = false
        setLastSavedAt(new Date())
        setAutoSnapshotRefreshKey((value) => value + 1)
      }
    } finally {
      autoSnapshotSavingRef.current = false
    }
  }, [docId, editor, editable])

  useEffect(() => {
    if (!editor || !editable) return

    const interval = window.setInterval(() => {
      void saveAutoSnapshot()
    }, AUTO_SNAPSHOT_CHECK_INTERVAL_MS)

    return () => {
      window.clearInterval(interval)
    }
  }, [editor, editable, saveAutoSnapshot])

  const roleClass =
    userRole === 'OWNER'
      ? 'bg-indigo-500/15 text-indigo-200 border-indigo-500/30'
      : userRole === 'EDITOR'
        ? 'bg-emerald-500/15 text-emerald-200 border-emerald-500/30'
        : 'bg-zinc-500/15 text-zinc-200 border-zinc-500/30'

function handleOpenAI() {
  toast({
    type: 'warning',
    title: 'Test API key notice',
    description:
      'This AI feature uses a ChatGPT/OpenAI test API key. Please use it only for limited testing, as excessive usage may cause the API quota to be exceeded.',
    duration: 20000
  })

  setAiOpen(true)
}

  return (
    <div className="flex h-dvh max-h-dvh min-w-0 overflow-hidden bg-slate-950 text-slate-100">
      <section className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <header className="shrink-0 border-b border-slate-800 bg-slate-900/80 px-3 py-3 backdrop-blur sm:px-5 sm:py-4">
          <div className="flex min-w-0 flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex min-w-0 items-start gap-3 sm:items-center sm:gap-4">
              <Link
                href="/dashboard"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-800 hover:text-white"
                aria-label="Back to dashboard"
              >
                <ArrowLeft className="h-5 w-5" />
              </Link>

              <div className="min-w-0 flex-1">
                <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:items-center">
                  <input
                    value={title}
                    onChange={(event) => setTitle(event.target.value)}
                    disabled={!editable}
                    className="min-w-0 w-full truncate border-none bg-transparent text-lg font-black text-white outline-none placeholder:text-slate-600 disabled:cursor-default sm:text-xl lg:max-w-[520px]"
                    placeholder="Untitled Document"
                  />

                  <span
                    className={`w-fit shrink-0 rounded-full border px-3 py-1 text-xs font-semibold ${roleClass}`}
                  >
                    {userRole}
                  </span>
                </div>

                <div className="mt-1 flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                  <span className="flex items-center gap-1">
                    <Users className="h-3.5 w-3.5 shrink-0" />
                    {members.length} collaborator
                    {members.length === 1 ? '' : 's'}
                  </span>

                  <span className="flex items-center gap-1">
                    <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                    {editable ? 'Editing enabled' : 'Read only'}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex min-w-0 items-center justify-between gap-3 lg:justify-end">
              <div className="hidden -space-x-2 md:flex">
                {members.slice(0, 4).map((member) => (
                  <div
                    key={member.id}
                    title={member.user.name}
                    className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-slate-900 text-xs font-bold text-white"
                    style={{
                      backgroundColor: member.user.color || '#6366f1'
                    }}
                  >
                    {member.user.name.charAt(0).toUpperCase()}
                  </div>
                ))}

                {members.length > 4 && (
                  <div className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-slate-900 bg-slate-800 text-xs font-bold text-slate-300">
                    +{members.length - 4}
                  </div>
                )}
              </div>

              <div className="min-w-0 shrink-0">
                <ConnectionStatusBar
                  status={connectionStatus}
                  pendingCount={pendingCount}
                  isSyncing={isSyncing}
                />
              </div>
            </div>
          </div>
        </header>

        <EditorToolbar
          editor={editor}
          onAI={handleOpenAI}
          onHistory={() => setHistoryOpen((value) => !value)}
          onShare={() => setShareOpen(true)}
        />

        <div className="flex min-h-0 min-w-0 flex-1 overflow-hidden">
          <main className="min-w-0 flex-1 overflow-y-auto overflow-x-hidden bg-[radial-gradient(circle_at_top,_rgba(79,70,229,0.08),_transparent_35%),#020617] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <div className="mx-auto w-full max-w-5xl px-3 py-4 sm:px-5 sm:py-6 lg:px-10 lg:py-10">
              <div className="overflow-hidden rounded-3xl border border-slate-800/80 bg-slate-950/80 shadow-2xl shadow-black/30 sm:rounded-[28px]">
                <div className="border-b border-slate-800 px-4 py-3 sm:px-7 sm:py-4">
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-slate-500 sm:text-xs sm:tracking-[0.22em]">
                    Document Canvas
                  </p>
                </div>

                <div className="px-4 py-5 sm:px-7 sm:py-8 md:px-10 md:py-10">
                  {!editor ? (
                    <div className="flex min-h-[360px] items-center justify-center text-sm text-slate-500 sm:min-h-[500px]">
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      Preparing editor...
                    </div>
                  ) : (
                    <EditorContent editor={editor} />
                  )}
                </div>
              </div>
            </div>
          </main>

          <VersionHistoryPanel
            key={`${docId}:${autoSnapshotRefreshKey}`}
            docId={docId}
            editor={editor}
            open={historyOpen}
            onOpenChange={setHistoryOpen}
            onRestored={() => setLastSavedAt(new Date())}
          />
        </div>

        <footer className="flex shrink-0 flex-col gap-2 border-t border-slate-800 bg-slate-900/80 px-3 py-2 text-xs text-slate-400 sm:h-11 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-5 sm:py-0">
          <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-1">
            <span>{stats.words} words</span>
            <span>{stats.characters} characters</span>

            {pendingCount > 0 && (
              <span>{pendingCount} pending changes</span>
            )}
          </div>

          <div className="flex min-w-0 items-center justify-between gap-3 sm:justify-end">
            <span className="hidden min-w-0 items-center gap-1 sm:flex">
              <Clock3 className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">
                {lastSavedAt
                  ? `Last saved ${lastSavedAt.toLocaleTimeString()}`
                  : 'Waiting for changes'}
              </span>
            </span>

            <span
              className={`shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${roleClass}`}
            >
              {userRole}
            </span>
          </div>
        </footer>
      </section>

      <AISummarizePanel
        editor={editor}
        open={aiOpen}
        onOpenChange={setAiOpen}
      />

      <ShareDocumentDialog
        docId={docId}
        open={shareOpen}
        onOpenChange={setShareOpen}
      />
    </div>
  )
}