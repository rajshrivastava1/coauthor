import { z } from 'zod'

export const SyncSchema = z.object({
  yjsUpdate: z.string().max(700_000),
  timestamp: z.number().int().positive(),
  sequenceNumber: z.number().int().nonnegative()
})

export const VersionCreateSchema = z.object({
  label: z.string().max(120).optional(),
  generateSummary: z.boolean().optional()
})

export type SyncPayload = z.infer<typeof SyncSchema>
