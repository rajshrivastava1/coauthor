'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import * as Y from 'yjs'
import { SyncEngine } from '@/lib/sync/syncEngine'
import { OfflineQueueManager } from '@/lib/sync/offlineQueue'

export function useOfflineSync(
  docId: string,
  ydoc: Y.Doc | null,
  authToken?: string,
  enabled = true
) {
  const engine = useMemo(() => new SyncEngine(), [])
  const queue = useMemo(() => new OfflineQueueManager(), [])

  const [pendingCount, setPendingCount] = useState(0)
  const [lastSyncedAt, setLastSyncedAt] = useState<Date | null>(null)
  const [isSyncing, setIsSyncing] = useState(false)

  const refreshCount = useCallback(async () => {
    if (!enabled) {
      setPendingCount(0)
      return
    }

    setPendingCount(await queue.count(docId))
  }, [docId, queue, enabled])

  const flush = useCallback(async () => {
    if (!enabled) return
    if (!authToken) return
    if (typeof navigator !== 'undefined' && !navigator.onLine) return

    setIsSyncing(true)

    const result = await engine.flushQueue(docId, authToken)

    setIsSyncing(false)

    if (result.synced > 0 || result.failed === 0) {
      setLastSyncedAt(new Date())
    }

    await refreshCount()
  }, [enabled, authToken, docId, engine, refreshCount])

  useEffect(() => {
    if (!ydoc) return
    if (!enabled) return

    const handler = async (
      update: Uint8Array,
      origin: unknown
    ) => {
      if (!enabled) return
      if (origin === 'remote') return
      if (origin === 'sync-engine') return
      if (origin === 'hocuspocus') return
      if (origin === 'indexeddb') return

      await engine.onYjsUpdate(docId, update, origin, authToken)
      await refreshCount()
    }

    ydoc.on('update', handler)

    return () => {
      ydoc.off('update', handler)
    }
  }, [docId, ydoc, authToken, engine, refreshCount, enabled])

  useEffect(() => {
    if (!enabled) {
      setPendingCount(0)
      setIsSyncing(false)
      return
    }

    window.addEventListener('online', flush)

    refreshCount()

    if (navigator.onLine) {
      flush()
    }

    return () => {
      window.removeEventListener('online', flush)
    }
  }, [enabled, flush, refreshCount])

  return {
    pendingCount,
    lastSyncedAt,
    isSyncing,
    flush
  }
}