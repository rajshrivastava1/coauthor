'use client'

import { useEffect, useState } from 'react'

export type VersionRecord = {
  id: string
  label: string | null
  summary: string | null
  createdAt: string
  createdBy: {
    name: string
    avatar: string | null
  }
}

export type VersionPreview = VersionRecord & {
  yjsSnapshotBase64: string
}

export function useVersionHistory(docId: string) {
  const [versions, setVersions] = useState<VersionRecord[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function load() {
    setLoading(true)
    setError('')

    const res = await fetch(`/api/documents/${docId}/versions`, { cache: 'no-store' })

    if (res.ok) {
      const data = await res.json()
      setVersions(data.versions)
    } else {
      const data = await res.json().catch(() => null)
      setError(data?.error || 'Unable to load versions')
    }

    setLoading(false)
  }

  async function saveVersion(label?: string) {
    setError('')

    const res = await fetch(`/api/documents/${docId}/versions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ label, generateSummary: true })
    })

    if (!res.ok) {
      const data = await res.json().catch(() => null)
      setError(data?.error || 'Unable to save version')
      return false
    }

    await load()
    return true
  }

  async function previewVersion(versionId: string): Promise<VersionPreview | null> {
    setError('')

    const res = await fetch(`/api/documents/${docId}/versions/${versionId}/preview`, {
      cache: 'no-store'
    })

    if (!res.ok) {
      const data = await res.json().catch(() => null)
      setError(data?.error || 'Unable to preview version')
      return null
    }

    const data = await res.json()
    return data.version
  }

  async function restoreVersion(versionId: string) {
    setError('')

    const res = await fetch(`/api/documents/${docId}/versions/${versionId}/restore`, {
      method: 'POST'
    })

    if (!res.ok) {
      const data = await res.json().catch(() => null)
      setError(data?.error || 'Unable to restore version')
      return false
    }

    await load()
    return true
  }

  async function deleteVersion(versionId: string) {
    setError('')

    const res = await fetch(`/api/documents/${docId}/versions/${versionId}`, {
      method: 'DELETE'
    })

    if (!res.ok) {
      const data = await res.json().catch(() => null)
      setError(data?.error || 'Unable to delete version')
      return false
    }

    await load()
    return true
  }

  useEffect(() => {
    load()
  }, [docId])

  return {
    versions,
    loading,
    error,
    load,
    saveVersion,
    previewVersion,
    restoreVersion,
    deleteVersion
  }
}