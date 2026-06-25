'use client'

import Link from 'next/link'

type CreatorLink = {
  label: 'GitHub' | 'LinkedIn' | 'Portfolio'
  href: string
  display: string
}

const creatorLinks: CreatorLink[] = [
  {
    label: 'GitHub',
    href: 'https://github.com/rajshrivastava1',
    display: 'rajshrivastava1'
  },
  {
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/in/raj-shrivastava-77ba3319a',
    display: 'Raj Shrivastava'
  },
  {
    label: 'Portfolio',
    href: 'https://careershowcase.netlify.app',
    display: 'careershowcase.netlify.app'
  }
]

function ArrowUpRightIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4"
      aria-hidden="true"
    >
      <path d="M7 17L17 7" />
      <path d="M8 7h9v9" />
    </svg>
  )
}

function PenLineIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5"
      aria-hidden="true"
    >
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
    </svg>
  )
}

function SparklesIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-3.5 w-3.5"
      aria-hidden="true"
    >
      <path d="M9.9 4.24 12 2l2.1 2.24L17 5l-2.9.76L12 8l-2.1-2.24L7 5Z" />
      <path d="M16.5 14.5 18 13l1.5 1.5L22 15l-2.5.5L18 17l-1.5-1.5L14 15Z" />
      <path d="M5.5 14.5 7 13l1.5 1.5L11 15l-2.5.5L7 17l-1.5-1.5L3 15Z" />
    </svg>
  )
}

function UserIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5"
      aria-hidden="true"
    >
      <path d="M20 21a8 8 0 0 0-16 0" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  )
}

function GithubIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className="h-5 w-5"
      aria-hidden="true"
    >
      <path d="M12 .5A12 12 0 0 0 8.2 23.9c.6.1.8-.3.8-.6v-2.1c-3.3.7-4-1.4-4-1.4-.5-1.4-1.3-1.8-1.3-1.8-1.1-.7.1-.7.1-.7 1.2.1 1.9 1.3 1.9 1.3 1.1 1.9 2.9 1.3 3.6 1 .1-.8.4-1.3.8-1.6-2.6-.3-5.4-1.3-5.4-5.9 0-1.3.5-2.4 1.2-3.2-.1-.3-.5-1.6.1-3.2 0 0 1-.3 3.3 1.2a11.4 11.4 0 0 1 6 0C17.9 4.4 19 4.7 19 4.7c.6 1.6.2 2.9.1 3.2.8.8 1.2 1.9 1.2 3.2 0 4.6-2.8 5.6-5.4 5.9.4.4.8 1.1.8 2.2v3.2c0 .3.2.7.8.6A12 12 0 0 0 12 .5Z" />
    </svg>
  )
}

function LinkedinIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className="h-5 w-5"
      aria-hidden="true"
    >
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.85 0-2.13 1.45-2.13 2.94v5.67H9.35V9h3.41v1.56h.05a3.74 3.74 0 0 1 3.37-1.85c3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12ZM7.12 20.45H3.56V9h3.56v11.45ZM22.23 0H1.77C.79 0 0 .77 0 1.72v20.56C0 23.23.79 24 1.77 24h20.46c.98 0 1.77-.77 1.77-1.72V1.72C24 .77 23.21 0 22.23 0Z" />
    </svg>
  )
}

function GlobeIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="10" />
      <path d="M2 12h20" />
      <path d="M12 2a15.3 15.3 0 0 1 0 20" />
      <path d="M12 2a15.3 15.3 0 0 0 0 20" />
    </svg>
  )
}

function CreatorIcon({ label }: { label: CreatorLink['label'] }) {
  if (label === 'GitHub') return <GithubIcon />
  if (label === 'LinkedIn') return <LinkedinIcon />
  return <GlobeIcon />
}

export function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-white/10 bg-slate-950 px-6 py-14 text-white lg:px-8">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-0 h-56 w-[620px] -translate-x-1/2 rounded-full bg-indigo-500/10 blur-[90px]" />
        <div className="absolute bottom-[-120px] right-[-80px] h-64 w-64 rounded-full bg-fuchsia-500/10 blur-[90px]" />
      </div>

      <div className="relative mx-auto max-w-7xl rounded-[32px] border border-white/10 bg-white/[0.035] p-6 shadow-2xl shadow-black/20 backdrop-blur-xl">
        <div className="grid gap-8 lg:grid-cols-[1fr_1.25fr] lg:items-center">
          <div>
            <Link href="/" className="inline-flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-fuchsia-500 text-white shadow-lg shadow-indigo-500/25">
                <PenLineIcon />
              </div>

              <div>
                <p className="text-xl font-black tracking-tight text-white">
                  CoAuthor
                </p>
                <p className="text-xs font-medium text-slate-500">
                  Collaborative AI Writing Platform
                </p>
              </div>
            </Link>

            <p className="mt-4 max-w-md text-sm leading-6 text-slate-400">
              Real-time collaborative document editing with AI assistance,
              offline sync, secure sharing, and version history.
            </p>

            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-indigo-400/20 bg-indigo-500/10 px-4 py-2 text-xs font-semibold text-indigo-200">
              <SparklesIcon />
              Built for modern writing teams
            </div>
          </div>

          <div className="rounded-[28px] border border-white/10 bg-slate-950/70 p-5">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/5 text-indigo-300 ring-1 ring-white/10">
                <UserIcon />
              </div>

              <div>
                <p className="text-sm text-slate-500">
                  Designed & Developed by
                </p>
                <h3 className="text-xl font-black text-white">
                  Raj Shrivastava
                </h3>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              {creatorLinks.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="group rounded-2xl border border-white/10 bg-white/[0.03] p-4 transition hover:-translate-y-1 hover:border-indigo-400/40 hover:bg-white/[0.06]"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-300 ring-1 ring-indigo-400/20 transition group-hover:bg-indigo-500 group-hover:text-white">
                      <CreatorIcon label={item.label} />
                    </div>

                    <div className="text-slate-600 transition group-hover:text-white">
                      <ArrowUpRightIcon />
                    </div>
                  </div>

                  <p className="text-sm font-bold text-white">
                    {item.label}
                  </p>

                  <p className="mt-1 truncate text-xs text-slate-500">
                    {item.display}
                  </p>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}