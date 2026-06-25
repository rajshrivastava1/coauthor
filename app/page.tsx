import Link from 'next/link'
import {
  ArrowRight,
  BrainCircuit,
  CheckCircle2,
  Clock3,
  FileText,
  History,
  Layers3,
  LockKeyhole,
  PenLine,
  ShieldCheck,
  Sparkles,
  Users,
  Wifi,
  Zap
} from 'lucide-react'

import { Footer } from '@/components/Footer'

const features = [
  {
    icon: Users,
    title: 'Real-time Collaboration',
    description:
      'Write together with teammates in the same document with live cursors and instant updates.'
  },
  {
    icon: BrainCircuit,
    title: 'AI Writing Assistant',
    description:
      'Summarize, improve, rewrite, expand, and polish your content without leaving the editor.'
  },
  {
    icon: Wifi,
    title: 'Offline-first Editing',
    description:
      'Keep writing even when your internet drops. Changes sync automatically when you are back online.'
  },
  {
    icon: History,
    title: 'Version History',
    description:
      'Save versions, preview old drafts, restore content, and never lose important ideas.'
  },
  {
    icon: ShieldCheck,
    title: 'Role-based Sharing',
    description:
      'Share documents as Owner, Editor, or Viewer with secure access control.'
  },
  {
    icon: FileText,
    title: 'Clean Document Workspace',
    description:
      'A distraction-free writing canvas built for teams, creators, students, and professionals.'
  }
]

const workflow = [
  'Create a private document',
  'Invite collaborators by email',
  'Write together in real time',
  'Use AI to improve content',
  'Save versions and restore anytime'
]

export default function HomePage() {
  return (
    <main className="min-h-screen overflow-hidden bg-slate-950 text-white">
      <div className="pointer-events-none fixed inset-0 -z-10">
        <div className="absolute left-1/2 top-0 h-[520px] w-[720px] -translate-x-1/2 rounded-full bg-indigo-600/20 blur-[120px]" />
        <div className="absolute right-[-160px] top-[260px] h-[420px] w-[420px] rounded-full bg-fuchsia-600/10 blur-[100px]" />
        <div className="absolute bottom-[-180px] left-[-120px] h-[480px] w-[480px] rounded-full bg-cyan-500/10 blur-[110px]" />
      </div>

      <header className="sticky top-0 z-50 border-b border-white/10 bg-slate-950/75 backdrop-blur-xl">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-fuchsia-500 shadow-lg shadow-indigo-500/25">
              <PenLine className="h-5 w-5 text-white" />
            </div>

            <div>
              <p className="text-lg font-bold tracking-tight">CoAuthor</p>
              <p className="text-xs text-slate-500">
                Collaborative AI Writing
              </p>
            </div>
          </Link>

          <nav className="hidden items-center gap-8 text-sm text-slate-400 md:flex">
            <a href="#features" className="transition hover:text-white">
              Features
            </a>
            <a href="#workflow" className="transition hover:text-white">
              Workflow
            </a>
            <a href="#security" className="transition hover:text-white">
              Security
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="hidden rounded-xl px-4 py-2 text-sm font-medium text-slate-300 transition hover:bg-white/5 hover:text-white sm:inline-flex"
            >
              Login
            </Link>

            <Link
              href="/register"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-sm font-semibold text-slate-950 shadow-lg shadow-white/10 transition hover:bg-slate-200"
            >
              Start free
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </header>

      <section className="relative">
        <div className="mx-auto grid max-w-7xl items-center gap-14 px-6 py-20 lg:grid-cols-[1fr_0.95fr] lg:px-8 lg:py-28">
          <div>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-indigo-400/20 bg-indigo-500/10 px-4 py-2 text-sm text-indigo-200">
              <Sparkles className="h-4 w-4" />
              AI-powered collaborative document editor
            </div>

            <h1 className="max-w-4xl text-5xl font-black tracking-tight text-white sm:text-6xl lg:text-7xl">
              Write better documents,{' '}
              <span className="bg-gradient-to-r from-indigo-300 via-fuchsia-300 to-cyan-300 bg-clip-text text-transparent">
                together.
              </span>
            </h1>

            <p className="mt-7 max-w-2xl text-lg leading-8 text-slate-400 sm:text-xl">
              CoAuthor helps teams create, edit, share, and improve documents
              in real time with AI assistance, offline sync, version history,
              and secure collaboration roles.
            </p>

            <div className="mt-10 flex flex-col gap-4 sm:flex-row">
              <Link
                href="/register"
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-500 to-fuchsia-500 px-7 py-4 text-base font-bold text-white shadow-2xl shadow-indigo-500/25 transition hover:scale-[1.02]"
              >
                Create your first document
                <ArrowRight className="h-5 w-5" />
              </Link>

              <Link
                href="/login"
                className="inline-flex items-center justify-center rounded-2xl border border-white/10 bg-white/5 px-7 py-4 text-base font-semibold text-white transition hover:border-white/20 hover:bg-white/10"
              >
                Open dashboard
              </Link>
            </div>

            <div className="mt-10 grid max-w-xl grid-cols-3 gap-4">
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                <p className="text-2xl font-black">Live</p>
                <p className="mt-1 text-sm text-slate-500">Collaboration</p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                <p className="text-2xl font-black">AI</p>
                <p className="mt-1 text-sm text-slate-500">Assistance</p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                <p className="text-2xl font-black">Safe</p>
                <p className="mt-1 text-sm text-slate-500">Sharing</p>
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="absolute -inset-6 rounded-[40px] bg-gradient-to-br from-indigo-500/20 via-fuchsia-500/10 to-cyan-500/20 blur-2xl" />

            <div className="relative overflow-hidden rounded-[32px] border border-white/10 bg-slate-900/90 shadow-2xl shadow-black/40">
              <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full bg-red-400" />
                  <span className="h-3 w-3 rounded-full bg-yellow-400" />
                  <span className="h-3 w-3 rounded-full bg-emerald-400" />
                </div>

                <div className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-xs font-semibold text-emerald-300">
                  Live
                </div>
              </div>

              <div className="grid min-h-[520px] lg:grid-cols-[1fr_220px]">
                <div className="p-6">
                  <div className="mb-5 flex items-center justify-between">
                    <div>
                      <div className="h-4 w-44 rounded-full bg-slate-700" />
                      <div className="mt-3 h-3 w-28 rounded-full bg-slate-800" />
                    </div>

                    <div className="flex -space-x-2">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-slate-900 bg-fuchsia-500 text-xs font-bold">
                        J
                      </div>
                      <div className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-slate-900 bg-indigo-500 text-xs font-bold">
                        T
                      </div>
                      <div className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-slate-900 bg-cyan-500 text-xs font-bold">
                        A
                      </div>
                    </div>
                  </div>

                  <div className="rounded-3xl border border-white/10 bg-slate-950/70 p-7">
                    <div className="mb-6 inline-flex rounded-full border border-indigo-400/20 bg-indigo-400/10 px-3 py-1 text-xs font-semibold text-indigo-300">
                      Document Canvas
                    </div>

                    <div className="space-y-4">
                      <div className="h-7 w-3/4 rounded-xl bg-slate-700" />
                      <div className="h-4 w-full rounded-xl bg-slate-800" />
                      <div className="h-4 w-11/12 rounded-xl bg-slate-800" />
                      <div className="h-4 w-10/12 rounded-xl bg-slate-800" />

                      <div className="my-7 rounded-2xl border border-fuchsia-400/20 bg-fuchsia-400/10 p-4">
                        <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-fuchsia-200">
                          <Sparkles className="h-4 w-4" />
                          AI Suggestion
                        </div>
                        <div className="h-3 w-full rounded-xl bg-fuchsia-300/30" />
                        <div className="mt-2 h-3 w-4/5 rounded-xl bg-fuchsia-300/20" />
                      </div>

                      <div className="h-4 w-full rounded-xl bg-slate-800" />
                      <div className="h-4 w-9/12 rounded-xl bg-slate-800" />
                    </div>
                  </div>
                </div>

                <aside className="hidden border-l border-white/10 bg-slate-950/60 p-5 lg:block">
                  <div className="mb-5 flex items-center gap-2 text-sm font-bold">
                    <History className="h-4 w-4 text-indigo-300" />
                    Versions
                  </div>

                  <div className="space-y-3">
                    {[1, 2, 3].map((item) => (
                      <div
                        key={item}
                        className="rounded-2xl border border-white/10 bg-white/[0.03] p-4"
                      >
                        <div className="h-3 w-24 rounded-full bg-slate-700" />
                        <div className="mt-3 h-2 w-16 rounded-full bg-slate-800" />
                      </div>
                    ))}
                  </div>

                  <div className="mt-6 rounded-2xl border border-cyan-400/20 bg-cyan-400/10 p-4">
                    <div className="mb-2 flex items-center gap-2 text-xs font-bold text-cyan-200">
                      <Zap className="h-4 w-4" />
                      Auto Sync
                    </div>
                    <p className="text-xs leading-5 text-cyan-100/70">
                      Offline edits are saved and synced automatically.
                    </p>
                  </div>
                </aside>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="mx-auto max-w-7xl px-6 py-20 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-bold uppercase tracking-[0.25em] text-indigo-300">
            Everything in one workspace
          </p>

          <h2 className="mt-4 text-4xl font-black tracking-tight sm:text-5xl">
            Built for modern writing teams
          </h2>

          <p className="mt-5 text-lg leading-8 text-slate-400">
            From first draft to final version, CoAuthor keeps your writing,
            team, AI tools, and document history in one clean place.
          </p>
        </div>

        <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon

            return (
              <div
                key={feature.title}
                className="group rounded-[28px] border border-white/10 bg-white/[0.03] p-6 transition hover:-translate-y-1 hover:border-indigo-400/30 hover:bg-white/[0.06]"
              >
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-500/10 text-indigo-300 ring-1 ring-indigo-400/20 transition group-hover:bg-indigo-500 group-hover:text-white">
                  <Icon className="h-5 w-5" />
                </div>

                <h3 className="text-xl font-bold">{feature.title}</h3>

                <p className="mt-3 leading-7 text-slate-400">
                  {feature.description}
                </p>
              </div>
            )
          })}
        </div>
      </section>

      <section
        id="workflow"
        className="mx-auto grid max-w-7xl gap-10 px-6 py-20 lg:grid-cols-[0.9fr_1.1fr] lg:px-8"
      >
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.25em] text-fuchsia-300">
            Simple workflow
          </p>

          <h2 className="mt-4 text-4xl font-black tracking-tight sm:text-5xl">
            Create, collaborate, improve, restore.
          </h2>

          <p className="mt-5 text-lg leading-8 text-slate-400">
            CoAuthor is designed to feel simple for users but powerful enough
            for real collaborative work.
          </p>

          <div className="mt-8">
            <Link
              href="/register"
              className="inline-flex items-center gap-2 rounded-2xl bg-white px-6 py-3 font-bold text-slate-950 transition hover:bg-slate-200"
            >
              Try CoAuthor now
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <div className="rounded-[32px] border border-white/10 bg-white/[0.03] p-5">
          <div className="space-y-4">
            {workflow.map((item, index) => (
              <div
                key={item}
                className="flex items-center gap-4 rounded-2xl border border-white/10 bg-slate-950/50 p-5"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-fuchsia-500 text-sm font-black">
                  {index + 1}
                </div>

                <div>
                  <p className="font-bold text-white">{item}</p>
                  <p className="mt-1 text-sm text-slate-500">
                    Fast, clean, and secure document workflow.
                  </p>
                </div>

                <CheckCircle2 className="ml-auto h-5 w-5 shrink-0 text-emerald-400" />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="security" className="mx-auto max-w-7xl px-6 py-20 lg:px-8">
        <div className="overflow-hidden rounded-[36px] border border-white/10 bg-gradient-to-br from-slate-900 to-slate-950">
          <div className="grid gap-10 p-8 lg:grid-cols-[1fr_0.9fr] lg:p-12">
            <div>
              <div className="mb-6 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-300 ring-1 ring-emerald-400/20">
                <LockKeyhole className="h-6 w-6" />
              </div>

              <h2 className="text-4xl font-black tracking-tight">
                Designed with access control and reliability.
              </h2>

              <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-400">
                Your workspace supports secure authentication, role-based
                sharing, document membership checks, and reliable sync for
                collaborative editing.
              </p>
            </div>

            <div className="grid gap-4">
              <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-6">
                <div className="mb-3 flex items-center gap-3 font-bold">
                  <Users className="h-5 w-5 text-indigo-300" />
                  Team roles
                </div>
                <p className="leading-7 text-slate-400">
                  Owner, Editor, and Viewer roles keep collaboration controlled.
                </p>
              </div>

              <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-6">
                <div className="mb-3 flex items-center gap-3 font-bold">
                  <Layers3 className="h-5 w-5 text-fuchsia-300" />
                  Version safety
                </div>
                <p className="leading-7 text-slate-400">
                  Save document versions and restore previous content anytime.
                </p>
              </div>

              <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-6">
                <div className="mb-3 flex items-center gap-3 font-bold">
                  <Clock3 className="h-5 w-5 text-cyan-300" />
                  Offline recovery
                </div>
                <p className="leading-7 text-slate-400">
                  Local persistence helps protect work when internet is unstable.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-6 py-20 text-center lg:px-8">
        <div className="rounded-[36px] border border-indigo-400/20 bg-indigo-500/10 p-10 shadow-2xl shadow-indigo-500/10">
          <p className="text-sm font-bold uppercase tracking-[0.25em] text-indigo-200">
            Start writing smarter
          </p>

          <h2 className="mt-4 text-4xl font-black tracking-tight sm:text-5xl">
            Bring your team into one live document.
          </h2>

          <p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-indigo-100/70">
            Create your first workspace document and experience real-time
            collaboration with AI-powered writing support.
          </p>

          <div className="mt-9 flex flex-col justify-center gap-4 sm:flex-row">
            <Link
              href="/register"
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-7 py-4 font-bold text-slate-950 transition hover:bg-slate-200"
            >
              Get started free
              <ArrowRight className="h-5 w-5" />
            </Link>

            <Link
              href="/login"
              className="inline-flex items-center justify-center rounded-2xl border border-white/15 bg-white/5 px-7 py-4 font-bold text-white transition hover:bg-white/10"
            >
              Login to dashboard
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  )
}