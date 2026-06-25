import * as React from 'react'
import { getInitials, cn } from '@/lib/utils'

export function Avatar({ name, color, src, className }: { name?: string | null; color?: string | null; src?: string | null; className?: string }) {
  return (
    <div
      title={name || 'User'}
      className={cn('flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-slate-700 text-xs font-bold text-white', className)}
      style={{ backgroundColor: color || '#6366f1' }}
    >
      {src ? <img src={src} alt={name || 'User'} className="h-full w-full rounded-full object-cover" /> : getInitials(name)}
    </div>
  )
}
