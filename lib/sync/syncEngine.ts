import { OfflineQueueManager, QueuedOperation } from './offlineQueue'

function toBase64(update: Uint8Array) {
  let binary = ''
  update.forEach((byte) => (binary += String.fromCharCode(byte)))
  return btoa(binary)
}

export class SyncEngine {
  private queue = new OfflineQueueManager()
  private isSyncing = false
  private sequence = 0

  async onYjsUpdate(docId: string, update: Uint8Array, _origin: unknown, authToken?: string): Promise<void> {
    this.sequence += 1
    const op: QueuedOperation = {
      id: crypto.randomUUID(),
      documentId: docId,
      yjsUpdate: toBase64(update),
      timestamp: Date.now(),
      retryCount: 0,
      sequenceNumber: this.sequence
    }

    if (!navigator.onLine || !authToken) {
      await this.queue.enqueue(docId, update, this.sequence)
      return
    }

    const ok = await this.pushUpdate(docId, op, authToken)
    if (!ok) await this.queue.enqueue(docId, update, this.sequence)
  }

  async flushQueue(docId: string, authToken: string): Promise<{ synced: number; failed: number }> {
    if (this.isSyncing) return { synced: 0, failed: 0 }
    this.isSyncing = true
    let synced = 0
    let failed = 0

    try {
      const operations = await this.queue.getAll(docId)
      for (const operation of operations) {
        const ok = await this.pushUpdate(docId, operation, authToken)
        if (ok) {
          await this.queue.remove(docId, operation.id)
          synced += 1
        } else {
          failed += 1
        }
      }
      return { synced, failed }
    } finally {
      this.isSyncing = false
    }
  }

  private async pushUpdate(docId: string, op: QueuedOperation, token: string): Promise<boolean> {
    try {
      const res = await fetch(`/api/documents/${docId}/sync`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          yjsUpdate: op.yjsUpdate,
          timestamp: op.timestamp,
          sequenceNumber: op.sequenceNumber
        })
      })
      return res.ok
    } catch {
      return false
    }
  }
}
