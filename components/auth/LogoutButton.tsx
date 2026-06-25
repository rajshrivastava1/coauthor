'use client'

import { signOut } from 'next-auth/react'
import { LogOut } from 'lucide-react'

export function LogoutButton() {
  async function handleLogout() {
    await signOut({
      callbackUrl: '/login',
      redirect: true
    })
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-sm font-medium text-slate-300 transition hover:border-red-500/40 hover:bg-red-950/40 hover:text-red-300"
    >
      <LogOut className="h-4 w-4" />
      Logout
    </button>
  )
}