import { get, set } from 'idb-keyval'

export interface QueuedOperation {
  id: string
  documentId: string
  yjsUpdate: string
  timestamp: number
  retryCount: number
  sequenceNumber: number
}

function toBase64(update: Uint8Array) {
  let binary = ''
  update.forEach((byte) => (binary += String.fromCharCode(byte)))
  return btoa(binary)
}

export class OfflineQueueManager {
  private QUEUE_KEY = (docId: string) => `coauthor:queue:${docId}`

  async enqueue(docId: string, update: Uint8Array, seqNum: number): Promise<void> {
    const existing = await this.getAll(docId)
    existing.push({
      id: crypto.randomUUID(),
      documentId: docId,
      yjsUpdate: toBase64(update),
      timestamp: Date.now(),
      retryCount: 0,
      sequenceNumber: seqNum
    })
    await set(this.QUEUE_KEY(docId), existing)
  }

  async getAll(docId: string): Promise<QueuedOperation[]> {
    const operations = ((await get(this.QUEUE_KEY(docId))) as QueuedOperation[] | undefined) ?? []
    return operations.sort((a, b) => a.sequenceNumber - b.sequenceNumber)
  }

  async remove(docId: string, opId: string): Promise<void> {
    const operations = await this.getAll(docId)
    await set(
      this.QUEUE_KEY(docId),
      operations.filter((op) => op.id !== opId)
    )
  }

  async clear(docId: string): Promise<void> {
    await set(this.QUEUE_KEY(docId), [])
  }

  async count(docId: string): Promise<number> {
    return (await this.getAll(docId)).length
  }
}
