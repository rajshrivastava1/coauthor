'use client'

import type { ReactNode } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { Clock, FileText, FolderOpen, PencilLine, Users } from 'lucide-react'

import { LogoutButton } from '@/components/auth/LogoutButton'

type SidebarUser = {
  name: string
  email: string
  color?: string | null
}

type SidebarLinkItem = {
  href: string
  value: string
  label: string
  icon: ReactNode
}

const sidebarLinks: SidebarLinkItem[] = [
  {
    href: '/dashboard?filter=all',
    value: 'all',
    label: 'All Documents',
    icon: <FolderOpen className="h-5 w-5" />
  },
  {
    href: '/dashboard?filter=mine',
    value: 'mine',
    label: 'My Documents',
    icon: <FileText className="h-5 w-5" />
  },
  {
    href: '/dashboard?filter=shared',
    value: 'shared',
    label: 'Shared with me',
    icon: <Users className="h-5 w-5" />
  },
  {
    href: '/dashboard?filter=recent',
    value: 'recent',
    label: 'Recent',
    icon: <Clock className="h-5 w-5" />
  }
]

export function DashboardSidebar({ user }: { user: SidebarUser }) {
  const searchParams = useSearchParams()
  const filter = searchParams.get('filter') || 'all'
  const initial = user.name?.charAt(0)?.toUpperCase() || 'U'

  return (
    <>
      <aside className="hidden h-full w-72 shrink-0 flex-col border-r border-slate-800 bg-slate-900/70 lg:flex">
        <div className="flex h-20 shrink-0 items-center gap-3 border-b border-slate-800 px-6">
          <BrandLogo />

          <span className="text-2xl font-bold tracking-tight text-white">
            CoAuthor
          </span>
        </div>

        <nav className="min-h-0 flex-1 space-y-2 overflow-y-auto px-4 py-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {sidebarLinks.map((item) => (
            <DesktopSidebarLink
              key={item.value}
              href={item.href}
              active={filter === item.value}
              icon={item.icon}
              label={item.label}
            />
          ))}
        </nav>

        <div className="shrink-0 border-t border-slate-800 p-4">
          <UserCard user={user} initial={initial} />
        </div>
      </aside>

      <header className="w-full shrink-0 border-b border-slate-800 bg-slate-900/90 backdrop-blur lg:hidden">
        <div className="flex min-w-0 items-center justify-between gap-3 px-4 py-4 sm:px-5">
          <Link href="/dashboard?filter=all" className="flex min-w-0 items-center gap-3">
            <BrandLogo compact />

            <div className="min-w-0">
              <p className="truncate text-lg font-black tracking-tight text-white">
                CoAuthor
              </p>

              <p className="truncate text-xs text-slate-500">
                Collaborative writing
              </p>
            </div>
          </Link>

          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-black text-white"
            style={{ backgroundColor: user.color || '#ec4899' }}
            title={user.email}
          >
            {initial}
          </div>
        </div>

        <nav className="flex gap-2 overflow-x-auto border-t border-slate-800 px-4 py-3 [scrollbar-width:none] sm:px-5 [&::-webkit-scrollbar]:hidden">
          {sidebarLinks.map((item) => (
            <MobileSidebarLink
              key={item.value}
              href={item.href}
              active={filter === item.value}
              icon={item.icon}
              label={item.label}
            />
          ))}
        </nav>

        <div className="border-t border-slate-800 px-4 py-3 sm:px-5">
          <div className="flex min-w-0 items-center gap-3 rounded-2xl border border-slate-800 bg-slate-950/80 p-3">
            <div
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-black text-white"
              style={{ backgroundColor: user.color || '#ec4899' }}
            >
              {initial}
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-white">
                {user.name}
              </p>

              <p className="truncate text-xs text-slate-500">
                {user.email}
              </p>
            </div>

            <div className="shrink-0">
              <LogoutButton />
            </div>
          </div>
        </div>
      </header>
    </>
  )
}

function BrandLogo({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-2xl bg-indigo-600 shadow-lg shadow-indigo-600/20 ${
        compact ? 'h-10 w-10' : 'h-12 w-12'
      }`}
    >
      <PencilLine className={`${compact ? 'h-5 w-5' : 'h-6 w-6'} text-white`} />
    </div>
  )
}

function UserCard({
  user,
  initial
}: {
  user: SidebarUser
  initial: string
}) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4 shadow-lg">
      <div className="flex items-center gap-3">
        <div
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white"
          style={{ backgroundColor: user.color || '#ec4899' }}
        >
          {initial}
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-white">
            {user.name}
          </p>

          <p className="truncate text-xs text-slate-400">
            {user.email}
          </p>
        </div>
      </div>

      <LogoutButton />
    </div>
  )
}

function DesktopSidebarLink({
  href,
  active,
  icon,
  label
}: {
  href: string
  active: boolean
  icon: ReactNode
  label: string
}) {
  return (
    <Link
      href={href}
      className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition ${
        active
          ? 'bg-slate-800 font-semibold text-white'
          : 'font-medium text-slate-400 hover:bg-slate-800 hover:text-white'
      }`}
    >
      <span className="shrink-0">{icon}</span>
      <span className="truncate">{label}</span>
    </Link>
  )
}

function MobileSidebarLink({
  href,
  active,
  icon,
  label
}: {
  href: string
  active: boolean
  icon: ReactNode
  label: string
}) {
  return (
    <Link
      href={href}
      className={`flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm transition ${
        active
          ? 'bg-indigo-600 font-bold text-white shadow-lg shadow-indigo-600/20'
          : 'bg-slate-950 font-medium text-slate-400 hover:bg-slate-800 hover:text-white'
      }`}
    >
      <span className="shrink-0 [&_svg]:h-4 [&_svg]:w-4">{icon}</span>
      <span className="whitespace-nowrap">{label}</span>
    </Link>
  )
}