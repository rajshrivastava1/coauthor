'use client'

import type { ReactNode } from 'react'
import type { Editor } from '@tiptap/react'
import {
  Bold,
  Code2,
  Heading1,
  Heading2,
  Heading3,
  History,
  Italic,
  List,
  ListOrdered,
  Quote,
  Redo,
  Share2,
  Sparkles,
  Strikethrough,
  Underline,
  Undo
} from 'lucide-react'

function ToolButton({
  active,
  label,
  disabled,
  onClick,
  children,
  text
}: {
  active?: boolean
  label: string
  disabled?: boolean
  onClick: () => void
  children: ReactNode
  text?: string
}) {
  return (
    <button
      title={label}
      aria-label={label}
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
      disabled={disabled}
      type="button"
      className={`inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl px-3 text-sm font-bold transition ${
        active
          ? 'bg-indigo-600/20 text-indigo-300 ring-1 ring-indigo-500/20'
          : 'text-slate-400 hover:bg-slate-800 hover:text-white'
      } disabled:cursor-not-allowed disabled:opacity-35`}
    >
      <span className="shrink-0 [&_svg]:h-4 [&_svg]:w-4">{children}</span>

      {text && (
        <span className="hidden whitespace-nowrap sm:inline">
          {text}
        </span>
      )}
    </button>
  )
}

function Separator() {
  return (
    <span
      aria-hidden="true"
      className="mx-1 hidden h-6 w-px shrink-0 bg-slate-800 sm:block"
    />
  )
}

function ToolGroup({ children }: { children: ReactNode }) {
  return (
    <div className="flex shrink-0 items-center gap-1 rounded-2xl border border-slate-800 bg-slate-950/60 p-1">
      {children}
    </div>
  )
}

function canRun(command: () => boolean) {
  try {
    return command()
  } catch {
    return false
  }
}

export function EditorToolbar({
  editor,
  onHistory,
  onAI,
  onShare
}: {
  editor: Editor | null
  onHistory: () => void
  onAI: () => void
  onShare: () => void
}) {
  if (!editor) return null

  const editable = editor.isEditable

  return (
    <div className="shrink-0 border-b border-slate-800 bg-slate-900/95 px-3 py-2 backdrop-blur sm:px-5">
      <div className="flex min-w-0 items-center gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <ToolGroup>
          <ToolButton
            label="Bold"
            active={editor.isActive('bold')}
            disabled={
              !editable ||
              !canRun(() => editor.can().chain().focus().toggleBold().run())
            }
            onClick={() => editor.chain().focus().toggleBold().run()}
          >
            <Bold />
          </ToolButton>

          <ToolButton
            label="Italic"
            active={editor.isActive('italic')}
            disabled={
              !editable ||
              !canRun(() => editor.can().chain().focus().toggleItalic().run())
            }
            onClick={() => editor.chain().focus().toggleItalic().run()}
          >
            <Italic />
          </ToolButton>

          <ToolButton
            label="Underline"
            active={editor.isActive('underline')}
            disabled={!editable}
            onClick={() => editor.chain().focus().toggleUnderline().run()}
          >
            <Underline />
          </ToolButton>

          <ToolButton
            label="Strikethrough"
            active={editor.isActive('strike')}
            disabled={
              !editable ||
              !canRun(() => editor.can().chain().focus().toggleStrike().run())
            }
            onClick={() => editor.chain().focus().toggleStrike().run()}
          >
            <Strikethrough />
          </ToolButton>
        </ToolGroup>

        <Separator />

        <ToolGroup>
          <ToolButton
            label="Heading 1"
            active={editor.isActive('heading', { level: 1 })}
            disabled={!editable}
            onClick={() =>
              editor.chain().focus().toggleHeading({ level: 1 }).run()
            }
          >
            <Heading1 />
          </ToolButton>

          <ToolButton
            label="Heading 2"
            active={editor.isActive('heading', { level: 2 })}
            disabled={!editable}
            onClick={() =>
              editor.chain().focus().toggleHeading({ level: 2 }).run()
            }
          >
            <Heading2 />
          </ToolButton>

          <ToolButton
            label="Heading 3"
            active={editor.isActive('heading', { level: 3 })}
            disabled={!editable}
            onClick={() =>
              editor.chain().focus().toggleHeading({ level: 3 }).run()
            }
          >
            <Heading3 />
          </ToolButton>
        </ToolGroup>

        <Separator />

        <ToolGroup>
          <ToolButton
            label="Bullet List"
            active={editor.isActive('bulletList')}
            disabled={!editable}
            onClick={() => editor.chain().focus().toggleBulletList().run()}
          >
            <List />
          </ToolButton>

          <ToolButton
            label="Ordered List"
            active={editor.isActive('orderedList')}
            disabled={!editable}
            onClick={() => editor.chain().focus().toggleOrderedList().run()}
          >
            <ListOrdered />
          </ToolButton>

          <ToolButton
            label="Blockquote"
            active={editor.isActive('blockquote')}
            disabled={!editable}
            onClick={() => editor.chain().focus().toggleBlockquote().run()}
          >
            <Quote />
          </ToolButton>

          <ToolButton
            label="Code Block"
            active={editor.isActive('codeBlock')}
            disabled={!editable}
            onClick={() => editor.chain().focus().toggleCodeBlock().run()}
          >
            <Code2 />
          </ToolButton>
        </ToolGroup>

        <Separator />

        <ToolGroup>
          <ToolButton
            label="Undo"
            disabled={
              !editable ||
              !canRun(() => editor.can().chain().focus().undo().run())
            }
            onClick={() => editor.chain().focus().undo().run()}
          >
            <Undo />
          </ToolButton>

          <ToolButton
            label="Redo"
            disabled={
              !editable ||
              !canRun(() => editor.can().chain().focus().redo().run())
            }
            onClick={() => editor.chain().focus().redo().run()}
          >
            <Redo />
          </ToolButton>
        </ToolGroup>

        <Separator />

        <ToolGroup>
          <ToolButton label="AI Assistant" text="AI" onClick={onAI}>
            <Sparkles />
          </ToolButton>

          <ToolButton
            label="Version History"
            text="History"
            onClick={onHistory}
          >
            <History />
          </ToolButton>

          <ToolButton label="Share Document" text="Share" onClick={onShare}>
            <Share2 />
          </ToolButton>
        </ToolGroup>
      </div>
    </div>
  )
}