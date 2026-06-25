'use client'

import type { Editor } from '@tiptap/react'

export type EditorSelectionRange = {
  from: number
  to: number
}

export function getSelectionRange(editor: Editor | null): EditorSelectionRange | null {
  if (!editor) return null

  const { from, to } = editor.state.selection

  if (from === to) return null

  return { from, to }
}

export function getSelectedText(editor: Editor | null) {
  if (!editor) return ''

  const { from, to } = editor.state.selection

  if (from === to) return ''

  return editor.state.doc.textBetween(from, to, ' ')
}

export function replaceSelectedText(editor: Editor | null, newText: string, range?: EditorSelectionRange | null) {
  if (!editor || !newText.trim()) return

  if (range) {
    editor.chain().focus().insertContentAt({ from: range.from, to: range.to }, newText).run()
    return
  }

  editor.chain().focus().deleteSelection().insertContent(newText).run()
}