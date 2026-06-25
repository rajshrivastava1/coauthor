'use client'

import { CheckCircle2, Loader2, Wifi, WifiOff } from 'lucide-react'

export type EditorConnectionStatus =
  | 'connecting'
  | 'connected'
  | 'offline'
  | 'disconnected'
  | 'syncing'
  | 'synced'

export function ConnectionStatusBar({
  status,
  pendingCount,
  isSyncing
}: {
  status: EditorConnectionStatus
  pendingCount: number
  isSyncing: boolean
}) {
  if (isSyncing || status === 'syncing') {
    return (
      <div className="flex items-center gap-2 rounded-full bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-300">
        <Loader2 className="h-3 w-3 animate-spin" />
        Syncing {pendingCount} change{pendingCount === 1 ? '' : 's'}...
      </div>
    )
  }

  if (status === 'connected') {
    return (
      <div className="flex items-center gap-2 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
        <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
        Live
      </div>
    )
  }

  if (status === 'synced') {
    return (
      <div className="flex items-center gap-2 rounded-full bg-blue-500/10 px-3 py-1 text-xs font-medium text-blue-300">
        <CheckCircle2 className="h-3 w-3" />
        All synced
      </div>
    )
  }

  if (status === 'offline') {
    return (
      <div className="flex items-center gap-2 rounded-full bg-red-500/10 px-3 py-1 text-xs font-medium text-red-300">
        <WifiOff className="h-3 w-3" />
        Offline — {pendingCount} pending
      </div>
    )
  }

  if (status === 'disconnected') {
    return (
      <div className="flex items-center gap-2 rounded-full bg-red-500/10 px-3 py-1 text-xs font-medium text-red-300">
        <WifiOff className="h-3 w-3" />
        Disconnected
      </div>
    )
  }

  return (
    <div className="flex items-center gap-2 rounded-full bg-slate-500/10 px-3 py-1 text-xs font-medium text-slate-300">
      <Loader2 className="h-3 w-3 animate-spin" />
      Connecting...
    </div>
  )
}