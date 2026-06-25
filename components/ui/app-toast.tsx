'use client'

import { useEffect, useState } from 'react'
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  X,
  XCircle
} from 'lucide-react'

type ToastType = 'success' | 'error' | 'warning' | 'info'

type ToastPayload = {
  type?: ToastType
  title: string
  description?: string
  duration?: number
}

type ToastItem = ToastPayload & {
  id: string
}

type ToastListener = (toast: ToastItem) => void

const listeners = new Set<ToastListener>()

export function toast(payload: ToastPayload) {
  const id =
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random()}`

  const item: ToastItem = {
    id,
    type: payload.type || 'info',
    title: payload.title,
    description: payload.description,
    duration: payload.duration
  }

  listeners.forEach((listener) => listener(item))
}

function getToastIcon(type: ToastType) {
  if (type === 'success') {
    return <CheckCircle2 className="h-5 w-5 text-emerald-300" />
  }

  if (type === 'error') {
    return <XCircle className="h-5 w-5 text-red-300" />
  }

  if (type === 'warning') {
    return <AlertTriangle className="h-5 w-5 text-amber-300" />
  }

  return <Info className="h-5 w-5 text-indigo-300" />
}

function getToastClass(type: ToastType) {
  if (type === 'success') {
    return 'border-emerald-500/30 bg-emerald-950/90'
  }

  if (type === 'error') {
    return 'border-red-500/30 bg-red-950/90'
  }

  if (type === 'warning') {
    return 'border-amber-500/30 bg-amber-950/90'
  }

  return 'border-indigo-500/30 bg-indigo-950/90'
}

export function AppToaster() {
  const [items, setItems] = useState<ToastItem[]>([])

  useEffect(() => {
    function handleToast(item: ToastItem) {
      setItems((current) => [item, ...current].slice(0, 4))

      window.setTimeout(() => {
        setItems((current) =>
          current.filter((toastItem) => toastItem.id !== item.id)
        )
      }, item.duration ?? 4500)
    }

    listeners.add(handleToast)

    return () => {
      listeners.delete(handleToast)
    }
  }, [])

  if (items.length === 0) {
    return null
  }

  return (
    <div className="fixed right-4 top-4 z-[100] flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-3 sm:right-5 sm:top-5 sm:w-full">
      {items.map((item) => {
        const type = item.type || 'info'

        return (
          <div
            key={item.id}
            className={`rounded-2xl border p-4 text-white shadow-2xl shadow-black/30 backdrop-blur ${getToastClass(
              type
            )}`}
          >
            <div className="flex items-start gap-3">
              <div className="mt-0.5 shrink-0">{getToastIcon(type)}</div>

              <div className="min-w-0 flex-1">
                <p className="text-sm font-black leading-5 text-white">
                  {item.title}
                </p>

                {item.description && (
                  <p className="mt-1 text-sm leading-5 text-slate-200">
                    {item.description}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() =>
                  setItems((current) =>
                    current.filter((toastItem) => toastItem.id !== item.id)
                  )
                }
                className="shrink-0 rounded-lg p-1 text-slate-300 transition hover:bg-white/10 hover:text-white"
                aria-label="Close notification"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        )
      })}
    </div>
  )
}