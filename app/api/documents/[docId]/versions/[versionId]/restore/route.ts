import { NextResponse } from 'next/server'
import * as Y from 'yjs'

import prisma from '@/lib/db/prisma'
import { canEdit, getDocumentRole, requireUser } from '@/lib/auth/permissions'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

type RouteContext = {
  params: Promise<{
    docId: string
    versionId: string
  }>
}

function stripSnapshotXml(value: string) {
  return value
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/paragraph>/gi, '\n\n')
    .replace(/<\/heading>/gi, '\n\n')
    .replace(/<\/blockquote>/gi, '\n\n')
    .replace(/<\/listItem>/gi, '\n')
    .replace(/<\/bulletList>/gi, '\n')
    .replace(/<\/orderedList>/gi, '\n')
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
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\n[ \t]+/g, '\n')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

function getXmlFragmentText(ydoc: Y.Doc, fragmentName: string) {
  try {
    const fragment = ydoc.getXmlFragment(fragmentName)

    if (!fragment || fragment.length === 0) {
      return ''
    }

    const xml = fragment.toString()
    const text = stripSnapshotXml(xml)

    return text
  } catch {
    return ''
  }
}

function extractTextFromYjsSnapshot(snapshot: Uint8Array) {
  try {
    const ydoc = new Y.Doc()

    Y.applyUpdate(ydoc, snapshot)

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

function createTiptapContentFromText(text: string) {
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

export async function POST(_: Request, { params }: RouteContext) {
  try {
    const { docId, versionId } = await params
    const user = await requireUser()

    const role = await getDocumentRole(docId, user.id)

    if (!canEdit(role)) {
      return NextResponse.json(
        {
          error: 'Forbidden'
        },
        {
          status: 403
        }
      )
    }

    const [document, version] = await Promise.all([
      prisma.document.findUnique({
        where: {
          id: docId
        },
        select: {
          yjsState: true
        }
      }),
      prisma.version.findFirst({
        where: {
          id: versionId,
          documentId: docId
        },
        select: {
          id: true,
          label: true,
          createdAt: true,
          yjsSnapshot: true
        }
      })
    ])

    if (!document || !version) {
      return NextResponse.json(
        {
          error: 'Not found'
        },
        {
          status: 404
        }
      )
    }

    if (!version.yjsSnapshot) {
      return NextResponse.json(
        {
          error: 'Version snapshot is empty'
        },
        {
          status: 400
        }
      )
    }

    const safety = document.yjsState
      ? await prisma.version.create({
          data: {
            documentId: docId,
            createdById: user.id,
            label: `Before restore - ${new Date().toISOString()}`,
            yjsSnapshot: document.yjsState
          },
          select: {
            id: true
          }
        })
      : null

    await prisma.document.update({
      where: {
        id: docId
      },
      data: {
        yjsState: version.yjsSnapshot,
        updatedAt: new Date()
      }
    })

    const snapshotBytes = new Uint8Array(version.yjsSnapshot)
    const text = extractTextFromYjsSnapshot(snapshotBytes)
    const content = createTiptapContentFromText(text)
    const yjsSnapshotBase64 = Buffer.from(snapshotBytes).toString('base64')

    return NextResponse.json({
      success: true,
      safetyVersionId: safety?.id || null,
      content,
      text,
      yjsSnapshotBase64,
      version: {
        id: version.id,
        label: version.label,
        createdAt: version.createdAt
      }
    })
  } catch (error) {
    console.error(error)

    return NextResponse.json(
      {
        error: 'Unable to restore version'
      },
      {
        status: 500
      }
    )
  }
}