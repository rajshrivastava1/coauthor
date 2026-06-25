'use client'

import { useEffect, useMemo, useState } from 'react'
import type { Editor } from '@tiptap/react'
import { Eye, Loader2, RotateCcw, Save, Trash2, X } from 'lucide-react'
import * as Y from 'yjs'

import { toast } from '@/components/ui/app-toast'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'

type VersionItem = {
  id: string
  label?: string | null
  title?: string | null
  summary?: string | null
  createdAt?: string
  updatedAt?: string
  yjsSnapshotBase64?: string | null
  createdBy?: {
    name?: string | null
    email?: string | null
  } | null
  user?: {
    name?: string | null
    email?: string | null
  } | null
  author?: {
    name?: string | null
    email?: string | null
  } | null
}

type VersionHistoryPanelProps = {
  docId: string
  editor: Editor | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onRestored?: () => void
}

type ConfirmState =
  | {
      type: 'restore' | 'delete'
      version: VersionItem
    }
  | null

function formatTime(value?: string) {
  if (!value) return 'just now'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return 'just now'
  }

  const diff = Date.now() - date.getTime()
  const minute = 60 * 1000
  const hour = 60 * minute
  const day = 24 * hour

  if (diff < minute) return 'just now'

  if (diff < hour) {
    const minutes = Math.floor(diff / minute)
    return `${minutes} minute${minutes === 1 ? '' : 's'} ago`
  }

  if (diff < day) {
    const hours = Math.floor(diff / hour)
    return `${hours} hour${hours === 1 ? '' : 's'} ago`
  }

  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

function formatReadableDate(value: string) {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return value
  }

  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

function cleanVersionLabel(value: string) {
  return value.replace(
    /\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z/g,
    (match) => formatReadableDate(match)
  )
}

function getVersionTitle(version: VersionItem) {
  const title =
    version.label ||
    version.title ||
    version.summary ||
    `Version ${version.id.slice(0, 6)}`

  return cleanVersionLabel(title)
}

function getAuthorName(version: VersionItem) {
  return (
    version.createdBy?.name ||
    version.createdBy?.email ||
    version.user?.name ||
    version.user?.email ||
    version.author?.name ||
    version.author?.email ||
    'Unknown'
  )
}

function stripHtml(value: string) {
  return value
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n\n')
    .replace(/<\/h[1-6]>/gi, '\n\n')
    .replace(/<\/li>/gi, '\n')
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

function base64ToUint8Array(value: string) {
  const binary = window.atob(value)
  const bytes = new Uint8Array(binary.length)

  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index)
  }

  return bytes
}

function getXmlFragmentText(ydoc: Y.Doc, fragmentName: string) {
  try {
    const fragment = ydoc.getXmlFragment(fragmentName)

    if (!fragment || fragment.length === 0) {
      return ''
    }

    const html = fragment.toString()
    const text = stripHtml(html)

    return text || html
  } catch {
    return ''
  }
}

function decodeYjsSnapshot(snapshotBase64?: string | null) {
  if (!snapshotBase64?.trim()) return ''

  try {
    const ydoc = new Y.Doc()
    const update = base64ToUint8Array(snapshotBase64.trim())

    Y.applyUpdate(ydoc, update)

    const knownFragments = [
      'default',
      'prosemirror',
      'content',
      'document',
      'tiptap'
    ]

    for (const fragmentName of knownFragments) {
      const text = getXmlFragmentText(ydoc, fragmentName)

      if (text.trim()) {
        return text.trim()
      }
    }

    const sharedDoc = ydoc as Y.Doc & {
      share?: Map<string, unknown>
    }

    const sharedKeys = Array.from(sharedDoc.share?.keys?.() || [])

    for (const key of sharedKeys) {
      const text = getXmlFragmentText(ydoc, key)

      if (text.trim()) {
        return text.trim()
      }
    }

    return ''
  } catch {
    return ''
  }
}

function extractTextFromTiptapJson(value: unknown): string {
  const lines: string[] = []

  function walk(node: unknown) {
    if (!node || typeof node !== 'object') return

    const item = node as {
      type?: string
      text?: string
      content?: unknown[]
    }

    if (typeof item.text === 'string') {
      lines.push(item.text)
    }

    if (Array.isArray(item.content)) {
      for (const child of item.content) {
        walk(child)
      }
    }

    if (
      item.type === 'paragraph' ||
      item.type === 'heading' ||
      item.type === 'blockquote' ||
      item.type === 'listItem'
    ) {
      lines.push('\n')
    }
  }

  walk(value)

  return lines
    .join(' ')
    .replace(/\s+\n/g, '\n')
    .replace(/\n\s+/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/[ \t]{2,}/g, ' ')
    .trim()
}

function createParagraphContentFromText(text: string) {
  const paragraphs = text
    .split(/\n{2,}/)
    .map((item) => item.trim())
    .filter(Boolean)

  if (paragraphs.length === 0) {
    return {
      type: 'doc',
      content: [
        {
          type: 'paragraph'
        }
      ]
    }
  }

  return {
    type: 'doc',
    content: paragraphs.map((paragraph) => ({
      type: 'paragraph',
      content: [
        {
          type: 'text',
          text: paragraph
        }
      ]
    }))
  }
}

function getPreviewContentFromResponse(data: unknown) {
  const response = data as {
    html?: unknown
    content?: unknown
    text?: unknown
    json?: unknown
    yjsSnapshotBase64?: unknown
    version?: {
      html?: unknown
      content?: unknown
      text?: unknown
      json?: unknown
      yjsSnapshotBase64?: unknown
    }
  }

  if (typeof response.text === 'string' && response.text.trim()) {
    return response.text.trim()
  }

  if (typeof response.html === 'string' && response.html.trim()) {
    return stripHtml(response.html)
  }

  if (typeof response.content === 'string' && response.content.trim()) {
    return response.content.trim()
  }

  if (response.content && typeof response.content === 'object') {
    const tiptapText = extractTextFromTiptapJson(response.content)

    if (tiptapText) {
      return tiptapText
    }

    return JSON.stringify(response.content, null, 2)
  }

  if (response.json && typeof response.json === 'object') {
    const tiptapText = extractTextFromTiptapJson(response.json)

    if (tiptapText) {
      return tiptapText
    }

    return JSON.stringify(response.json, null, 2)
  }

  if (
    typeof response.yjsSnapshotBase64 === 'string' &&
    response.yjsSnapshotBase64.trim()
  ) {
    const yjsText = decodeYjsSnapshot(response.yjsSnapshotBase64)

    if (yjsText) {
      return yjsText
    }
  }

  if (
    typeof response.version?.text === 'string' &&
    response.version.text.trim()
  ) {
    return response.version.text.trim()
  }

  if (
    typeof response.version?.html === 'string' &&
    response.version.html.trim()
  ) {
    return stripHtml(response.version.html)
  }

  if (
    typeof response.version?.content === 'string' &&
    response.version.content.trim()
  ) {
    return response.version.content.trim()
  }

  if (response.version?.content && typeof response.version.content === 'object') {
    const tiptapText = extractTextFromTiptapJson(response.version.content)

    if (tiptapText) {
      return tiptapText
    }

    return JSON.stringify(response.version.content, null, 2)
  }

  if (response.version?.json && typeof response.version.json === 'object') {
    const tiptapText = extractTextFromTiptapJson(response.version.json)

    if (tiptapText) {
      return tiptapText
    }

    return JSON.stringify(response.version.json, null, 2)
  }

  if (
    typeof response.version?.yjsSnapshotBase64 === 'string' &&
    response.version.yjsSnapshotBase64.trim()
  ) {
    const yjsText = decodeYjsSnapshot(response.version.yjsSnapshotBase64)

    if (yjsText) {
      return yjsText
    }
  }

  return ''
}

function getRestoredDataFromResponse(data: unknown) {
  const response = data as {
    content?: unknown
    json?: unknown
    html?: unknown
    text?: unknown
    yjsSnapshotBase64?: unknown
    version?: {
      content?: unknown
      json?: unknown
      html?: unknown
      text?: unknown
      yjsSnapshotBase64?: unknown
    }
  }

  const content =
    response.content ||
    response.json ||
    response.version?.content ||
    response.version?.json ||
    null

  const html =
    typeof response.html === 'string'
      ? response.html
      : typeof response.version?.html === 'string'
        ? response.version.html
        : ''

  const text =
    typeof response.text === 'string'
      ? response.text
      : typeof response.version?.text === 'string'
        ? response.version.text
        : ''

  const snapshotBase64 =
    typeof response.yjsSnapshotBase64 === 'string'
      ? response.yjsSnapshotBase64
      : typeof response.version?.yjsSnapshotBase64 === 'string'
        ? response.version.yjsSnapshotBase64
        : ''

  const snapshotText = decodeYjsSnapshot(snapshotBase64)

  return {
    content,
    html,
    text: text || snapshotText
  }
}

export function VersionHistoryPanel({
  docId,
  editor,
  open,
  onOpenChange,
  onRestored
}: VersionHistoryPanelProps) {
  const [versions, setVersions] = useState<VersionItem[]>([])
  const [label, setLabel] = useState('')
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [actionId, setActionId] = useState<string | null>(null)
  const [previewOpen, setPreviewOpen] = useState(false)
  const [previewTitle, setPreviewTitle] = useState('')
  const [previewContent, setPreviewContent] = useState('')
  const [confirmState, setConfirmState] = useState<ConfirmState>(null)

  const sortedVersions = useMemo(() => {
    return [...versions].sort((a, b) => {
      const aTime = new Date(a.createdAt || a.updatedAt || 0).getTime()
      const bTime = new Date(b.createdAt || b.updatedAt || 0).getTime()

      return bTime - aTime
    })
  }, [versions])

  const confirmVersionTitle = confirmState
    ? getVersionTitle(confirmState.version)
    : ''

  async function loadVersions() {
    try {
      setLoading(true)

      const res = await fetch(`/api/documents/${docId}/versions`, {
        cache: 'no-store'
      })

      const data = await res.json().catch(() => null)

      if (!res.ok) {
        throw new Error(data?.error || 'Failed to load versions')
      }

      const nextVersions = Array.isArray(data)
        ? data
        : Array.isArray(data?.versions)
          ? data.versions
          : []

      setVersions(nextVersions)
    } catch (error) {
      setVersions([])

      toast({
        type: 'error',
        title: 'Failed to load versions',
        description:
          error instanceof Error ? error.message : 'Please try again.'
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!open) return

    void loadVersions()
  }, [open, docId])

  function closePanel() {
    if (saving || actionId) return

    onOpenChange(false)
  }

  async function handleSaveVersion() {
    if (!editor) return

    const editorJson = editor.getJSON()
    const editorText = editor.getText().trim()
    const nextLabel =
      label.trim() ||
      `Manual snapshot - ${formatReadableDate(new Date().toISOString())}`

    try {
      setSaving(true)

      const res = await fetch(`/api/documents/${docId}/versions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          label: nextLabel,
          content: editorJson,
          json: editorJson,
          text: editorText,
          summary: editorText ? editorText.slice(0, 240) : null
        })
      })

      const data = await res.json().catch(() => null)

      if (!res.ok) {
        throw new Error(data?.error || 'Failed to save version')
      }

      setLabel('')
      await loadVersions()

      toast({
        type: 'success',
        title: 'Version saved',
        description: 'Your document snapshot has been created.'
      })
    } catch (error) {
      toast({
        type: 'error',
        title: 'Failed to save version',
        description:
          error instanceof Error ? error.message : 'Please try again.'
      })
    } finally {
      setSaving(false)
    }
  }

  async function handlePreview(version: VersionItem) {
    try {
      setActionId(version.id)

      const res = await fetch(
        `/api/documents/${docId}/versions/${version.id}/preview`,
        {
          cache: 'no-store'
        }
      )

      const data = await res.json().catch(() => null)

      if (!res.ok) {
        throw new Error(data?.error || 'Failed to preview version')
      }

      const previewText = getPreviewContentFromResponse(data)

      setPreviewTitle(getVersionTitle(version))
      setPreviewContent(
        previewText ||
          'Preview is not available for this snapshot. You can still restore this version.'
      )
      setPreviewOpen(true)
    } catch (error) {
      toast({
        type: 'error',
        title: 'Failed to preview version',
        description:
          error instanceof Error ? error.message : 'Please try again.'
      })
    } finally {
      setActionId(null)
    }
  }

  async function executeRestore(version: VersionItem) {
    try {
      setActionId(version.id)

      const res = await fetch(
        `/api/documents/${docId}/versions/${version.id}/restore`,
        {
          method: 'POST',
          cache: 'no-store'
        }
      )

      const data = await res.json().catch(() => null)

      if (!res.ok) {
        throw new Error(data?.error || 'Failed to restore version')
      }

      const restoredData = getRestoredDataFromResponse(data)

      if (editor && restoredData.content) {
        editor.commands.clearContent()
        editor.commands.setContent(restoredData.content)
        editor.commands.focus()

        onRestored?.()
        await loadVersions()

        toast({
          type: 'success',
          title: 'Version restored',
          description: 'The selected version has been restored.'
        })

        return
      }

      if (editor && restoredData.html.trim()) {
        editor.commands.clearContent()
        editor.commands.setContent(restoredData.html)
        editor.commands.focus()

        onRestored?.()
        await loadVersions()

        toast({
          type: 'success',
          title: 'Version restored',
          description: 'The selected version has been restored.'
        })

        return
      }

      if (editor && restoredData.text.trim()) {
        editor.commands.clearContent()
        editor.commands.setContent(createParagraphContentFromText(restoredData.text))
        editor.commands.focus()

        onRestored?.()
        await loadVersions()

        toast({
          type: 'success',
          title: 'Version restored',
          description: 'The selected version has been restored.'
        })

        return
      }

      onRestored?.()
      await loadVersions()

      toast({
        type: 'success',
        title: 'Version restored',
        description: 'Reloading editor to apply restored snapshot.'
      })

      window.setTimeout(() => {
        window.location.reload()
      }, 700)
    } catch (error) {
      toast({
        type: 'error',
        title: 'Failed to restore version',
        description:
          error instanceof Error ? error.message : 'Please try again.'
      })
    } finally {
      setActionId(null)
      setConfirmState(null)
    }
  }

  async function executeDelete(version: VersionItem) {
    try {
      setActionId(version.id)

      const res = await fetch(
        `/api/documents/${docId}/versions/${version.id}`,
        {
          method: 'DELETE'
        }
      )

      const data = await res.json().catch(() => null)

      if (!res.ok) {
        throw new Error(data?.error || 'Failed to delete version')
      }

      await loadVersions()

      toast({
        type: 'success',
        title: 'Version deleted',
        description: 'The selected snapshot has been removed.'
      })
    } catch (error) {
      toast({
        type: 'error',
        title: 'Failed to delete version',
        description:
          error instanceof Error ? error.message : 'Please try again.'
      })
    } finally {
      setActionId(null)
      setConfirmState(null)
    }
  }

  if (!open) {
    return null
  }

  return (
    <>
      <aside className="hidden h-full w-[420px] shrink-0 flex-col overflow-hidden border-l border-slate-800 bg-slate-900/95 xl:flex 2xl:w-[520px]">
        <PanelHeader
          label={label}
          saving={saving}
          editor={editor}
          onLabelChange={setLabel}
          onClose={closePanel}
          onSave={() => void handleSaveVersion()}
        />

        <DesktopVersionList
          loading={loading}
          versions={sortedVersions}
          actionId={actionId}
          onPreview={handlePreview}
          onRestore={(version) =>
            setConfirmState({
              type: 'restore',
              version
            })
          }
          onDelete={(version) =>
            setConfirmState({
              type: 'delete',
              version
            })
          }
        />
      </aside>

      <div className="xl:hidden">
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm">
          <button
            type="button"
            aria-label="Close version history backdrop"
            className="absolute inset-0 cursor-default"
            onClick={closePanel}
          />

          <div className="absolute inset-x-0 bottom-0 flex max-h-[92dvh] min-h-[70dvh] flex-col overflow-hidden rounded-t-3xl border border-slate-800 bg-slate-900 shadow-2xl sm:inset-y-0 sm:left-auto sm:right-0 sm:h-full sm:max-h-none sm:min-h-0 sm:w-full sm:max-w-md sm:rounded-none sm:border-y-0 sm:border-r-0">
            <PanelHeader
              label={label}
              saving={saving}
              editor={editor}
              compact
              onLabelChange={setLabel}
              onClose={closePanel}
              onSave={() => void handleSaveVersion()}
            />

            <MobileVersionList
              loading={loading}
              versions={sortedVersions}
              actionId={actionId}
              onPreview={handlePreview}
              onRestore={(version) =>
                setConfirmState({
                  type: 'restore',
                  version
                })
              }
              onDelete={(version) =>
                setConfirmState({
                  type: 'delete',
                  version
                })
              }
            />
          </div>
        </div>
      </div>

      {previewOpen && (
        <div className="fixed inset-0 z-[60] flex items-end justify-center bg-slate-950/80 p-3 backdrop-blur-sm sm:items-center sm:p-4">
          <button
            type="button"
            aria-label="Close preview backdrop"
            className="absolute inset-0 cursor-default"
            onClick={() => setPreviewOpen(false)}
          />

          <div className="relative flex max-h-[90dvh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-slate-800 bg-slate-900 shadow-2xl">
            <div className="flex shrink-0 items-start justify-between gap-4 border-b border-slate-800 px-5 py-5 sm:px-6">
              <div className="min-w-0">
                <h3 className="truncate text-lg font-black text-white">
                  {previewTitle}
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Preview snapshot content
                </p>
              </div>

              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                className="shrink-0 rounded-xl p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white"
                aria-label="Close preview"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto p-4 [scrollbar-color:#475569_transparent] [scrollbar-width:thin] sm:p-6">
              <pre className="overflow-x-auto whitespace-pre-wrap break-words rounded-2xl border border-slate-800 bg-slate-950 p-4 text-xs leading-6 text-slate-300 sm:p-5 sm:text-sm sm:leading-7">
                {previewContent}
              </pre>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={!!confirmState}
        title={
          confirmState?.type === 'delete'
            ? 'Delete this version?'
            : 'Restore this version?'
        }
        description={
          confirmState?.type === 'delete'
            ? `This will permanently delete "${confirmVersionTitle}". This action cannot be undone.`
            : `This will restore "${confirmVersionTitle}" and may replace current document content.`
        }
        confirmLabel={confirmState?.type === 'delete' ? 'Delete' : 'Restore'}
        variant={confirmState?.type === 'delete' ? 'danger' : 'default'}
        loading={!!actionId}
        onCancel={() => setConfirmState(null)}
        onConfirm={() => {
          if (!confirmState) return

          if (confirmState.type === 'delete') {
            void executeDelete(confirmState.version)
            return
          }

          void executeRestore(confirmState.version)
        }}
      />
    </>
  )
}

function PanelHeader({
  label,
  saving,
  editor,
  compact = false,
  onLabelChange,
  onClose,
  onSave
}: {
  label: string
  saving: boolean
  editor: Editor | null
  compact?: boolean
  onLabelChange: (value: string) => void
  onClose: () => void
  onSave: () => void
}) {
  return (
    <div className="shrink-0 border-b border-slate-800 px-5 py-5 sm:px-6 sm:py-6">
      <div className="mb-5 flex min-w-0 items-start justify-between gap-4 sm:mb-6">
        <div className="min-w-0">
          <h2
            className={`font-black text-white ${
              compact ? 'text-xl' : 'text-xl sm:text-2xl'
            }`}
          >
            Version History
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            Save, preview and restore snapshots.
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          disabled={saving}
          className="shrink-0 rounded-xl p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white disabled:opacity-60"
          aria-label="Close version history"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="space-y-3 sm:space-y-4">
        <input
          value={label}
          onChange={(event) => onLabelChange(event.target.value)}
          placeholder="Version label, e.g. First draft"
          className="h-12 w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-indigo-500 sm:h-14"
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault()
              onSave()
            }

            if (event.key === 'Escape') {
              event.preventDefault()
              onClose()
            }
          }}
        />

        <button
          type="button"
          onClick={onSave}
          disabled={saving || !editor}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-indigo-600 text-sm font-bold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60 sm:h-14 sm:gap-3"
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin sm:h-5 sm:w-5" />
          ) : (
            <Save className="h-4 w-4 sm:h-5 sm:w-5" />
          )}
          Save Version
        </button>
      </div>
    </div>
  )
}

function DesktopVersionList({
  loading,
  versions,
  actionId,
  onPreview,
  onRestore,
  onDelete
}: {
  loading: boolean
  versions: VersionItem[]
  actionId: string | null
  onPreview: (version: VersionItem) => void | Promise<void>
  onRestore: (version: VersionItem) => void
  onDelete: (version: VersionItem) => void
}) {
  return (
    <div className="min-h-0 flex-1 overflow-y-auto px-6 py-6 pr-3 [scrollbar-color:#475569_transparent] [scrollbar-width:thin]">
      <div className="relative border-l border-slate-800 pl-5">
        <div className="mb-7">
          <div className="absolute -left-[7px] mt-1 h-3.5 w-3.5 rounded-full bg-indigo-500 shadow-lg shadow-indigo-500/50" />

          <p className="font-bold text-white">Now</p>

          <p className="mt-1 text-sm text-slate-500">Live editing</p>
        </div>

        <VersionListContent
          loading={loading}
          versions={versions}
          actionId={actionId}
          desktop
          onPreview={onPreview}
          onRestore={onRestore}
          onDelete={onDelete}
        />
      </div>
    </div>
  )
}

function MobileVersionList({
  loading,
  versions,
  actionId,
  onPreview,
  onRestore,
  onDelete
}: {
  loading: boolean
  versions: VersionItem[]
  actionId: string | null
  onPreview: (version: VersionItem) => void | Promise<void>
  onRestore: (version: VersionItem) => void
  onDelete: (version: VersionItem) => void
}) {
  return (
    <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 [scrollbar-color:#475569_transparent] [scrollbar-width:thin]">
      <VersionListContent
        loading={loading}
        versions={versions}
        actionId={actionId}
        onPreview={onPreview}
        onRestore={onRestore}
        onDelete={onDelete}
      />
    </div>
  )
}

function VersionListContent({
  loading,
  versions,
  actionId,
  desktop = false,
  onPreview,
  onRestore,
  onDelete
}: {
  loading: boolean
  versions: VersionItem[]
  actionId: string | null
  desktop?: boolean
  onPreview: (version: VersionItem) => void | Promise<void>
  onRestore: (version: VersionItem) => void
  onDelete: (version: VersionItem) => void
}) {
  if (loading) {
    return (
      <div className="flex items-center justify-center py-16 text-sm text-slate-500">
        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
        Loading versions...
      </div>
    )
  }

  if (versions.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-slate-700 bg-slate-950/60 p-6 text-center">
        <p className="font-bold text-slate-300">No saved versions yet</p>

        <p className="mt-2 text-sm leading-6 text-slate-500">
          Create your first snapshot using the Save Version button.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-4 pb-3 sm:space-y-5">
      {versions.map((version) => {
        const isBusy = actionId === version.id

        return (
          <article
            key={version.id}
            className={`relative rounded-3xl border border-slate-800 bg-slate-950 p-4 sm:p-5 ${
              desktop ? '' : 'min-w-0'
            }`}
          >
            {desktop && (
              <span className="absolute -left-[26px] top-8 h-3.5 w-3.5 rounded-full border-2 border-indigo-400 bg-slate-950" />
            )}

            <h3 className="break-words pr-2 text-sm font-bold leading-6 text-white sm:text-base">
              {getVersionTitle(version)}
            </h3>

            <p className="mt-2 text-xs leading-5 text-slate-500 sm:text-sm">
              {formatTime(version.createdAt || version.updatedAt)} by{' '}
              {getAuthorName(version)}
            </p>

            <div className="mt-5 grid grid-cols-1 gap-2 min-[420px]:grid-cols-3">
              <button
                type="button"
                onClick={() => void onPreview(version)}
                disabled={isBusy}
                className="flex h-10 items-center justify-center gap-2 rounded-xl bg-slate-800 text-xs font-bold text-slate-100 transition hover:bg-slate-700 disabled:opacity-60 sm:h-11 sm:text-sm"
              >
                {isBusy ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
                Preview
              </button>

              <button
                type="button"
                onClick={() => onRestore(version)}
                disabled={isBusy}
                className="flex h-10 items-center justify-center gap-2 rounded-xl border border-slate-700 text-xs font-bold text-slate-100 transition hover:border-indigo-400 hover:bg-indigo-500/10 disabled:opacity-60 sm:h-11 sm:text-sm"
              >
                <RotateCcw className="h-4 w-4" />
                Restore
              </button>

              <button
                type="button"
                onClick={() => onDelete(version)}
                disabled={isBusy}
                className="flex h-10 items-center justify-center gap-2 rounded-xl border border-slate-700 text-xs font-bold text-slate-300 transition hover:border-red-400 hover:bg-red-500/10 hover:text-red-200 disabled:opacity-60 sm:h-11 sm:text-sm"
              >
                <Trash2 className="h-4 w-4" />
                Delete
              </button>
            </div>
          </article>
        )
      })}
    </div>
  )
}