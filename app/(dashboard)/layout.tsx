import type { ReactNode } from 'react'
import { redirect } from 'next/navigation'

import { auth } from '@/lib/auth/auth'
import { DashboardSidebar } from '@/components/dashboard/DashboardSidebar'

export default async function DashboardLayout({
  children
}: {
  children: ReactNode
}) {
  const session = await auth()

  if (!session?.user?.id) {
    redirect('/login')
  }

  const sessionUser = session.user as {
    id: string
    name?: string | null
    email?: string | null
    color?: string | null
  }

  const user = {
    name: sessionUser.name || 'User',
    email: sessionUser.email || '',
    color: sessionUser.color || '#ec4899'
  }

  return (
    <div className="min-h-dvh overflow-hidden bg-slate-950 text-slate-100">
      <div className="flex min-h-dvh w-full flex-col overflow-hidden lg:h-dvh lg:flex-row">
        <div className="shrink-0 lg:h-full">
          <DashboardSidebar user={user} />
        </div>

        <main className="min-h-0 min-w-0 flex-1 overflow-hidden">
          {children}
        </main>
      </div>
    </div>
  )
}