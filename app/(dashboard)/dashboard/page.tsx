'use client'

import { Suspense, useCallback, useEffect, useMemo, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Search } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  DocumentCard,
  DocumentCardData
} from '@/components/dashboard/DocumentCard'
import { NewDocumentDialog } from '@/components/dashboard/NewDocumentDialog'

type DashboardFilter = 'all' | 'mine' | 'shared' | 'recent'

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardLoadingFallback />}>
      <DashboardPageContent />
    </Suspense>
  )
}

function DashboardPageContent() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const currentFilter = normalizeFilter(searchParams.get('filter'))

  const [documents, setDocuments] = useState<DocumentCardData[]>([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)

  const loadDocuments = useCallback(async () => {
    setLoading(true)

    try {
      const res = await fetch('/api/documents', {
        cache: 'no-store'
      })

      if (res.ok) {
        const data = await res.json()
        setDocuments(Array.isArray(data?.documents) ? data.documents : [])
      } else {
        setDocuments([])
      }
    } catch {
      setDocuments([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadDocuments()
  }, [loadDocuments])

  function changeFilter(filter: DashboardFilter) {
    router.push(`/dashboard?filter=${filter}`)
  }

  const filtered = useMemo(() => {
    const searchValue = query.trim().toLowerCase()

    let result = documents.filter((doc) => {
      const title = doc.title || 'Untitled Document'
      const matchesSearch = title.toLowerCase().includes(searchValue)

      if (!matchesSearch) return false

      if (currentFilter === 'mine') {
        return doc.role === 'OWNER'
      }

      if (currentFilter === 'shared') {
        return doc.role !== 'OWNER'
      }

      return true
    })

    if (currentFilter === 'recent') {
      result = [...result].sort(
        (a, b) =>
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      )
    }

    return result
  }, [documents, query, currentFilter])

  const pageTitle =
    currentFilter === 'shared'
      ? 'Shared with me'
      : currentFilter === 'recent'
        ? 'Recent Documents'
        : currentFilter === 'mine'
          ? 'My Documents'
          : 'Documents'

  const emptyTitle =
    currentFilter === 'shared'
      ? 'No shared documents'
      : currentFilter === 'recent'
        ? 'No recent documents'
        : currentFilter === 'mine'
          ? 'No documents owned by you'
          : 'No documents yet'

  const emptyText =
    currentFilter === 'shared'
      ? 'Documents shared with you will appear here.'
      : currentFilter === 'recent'
        ? 'Recently edited documents will appear here.'
        : 'Create your first collaborative document and invite your team.'

  return (
    <div className="h-full min-w-0 overflow-y-auto overflow-x-hidden bg-slate-950 [scrollbar-color:#475569_transparent] [scrollbar-width:thin]">
      <header className="sticky top-0 z-20 border-b border-slate-800 bg-slate-950/90 px-4 py-4 backdrop-blur sm:px-6 sm:py-6">
        <div className="flex min-w-0 flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="min-w-0">
            <h1 className="truncate text-2xl font-black tracking-tight text-white sm:text-3xl">
              {pageTitle}
            </h1>

            <p className="mt-1 text-sm leading-6 text-slate-500">
              Create, share and collaborate in real time.
            </p>
          </div>

          <div className="flex w-full min-w-0 flex-col gap-3 sm:flex-row xl:w-auto">
            <div className="relative w-full min-w-0 sm:min-w-[280px] xl:w-[360px]">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" />

              <Input
                placeholder="Search documents..."
                className="h-11 w-full rounded-2xl border-slate-700 bg-slate-900 pl-10 text-slate-100 placeholder:text-slate-500"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </div>

            <Button
              onClick={() => setOpen(true)}
              className="h-11 w-full rounded-2xl font-bold sm:w-auto"
            >
              New Document
            </Button>
          </div>
        </div>
      </header>

      <section className="min-w-0 px-4 py-5 sm:px-6 sm:py-6">
        <div className="mb-5 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] sm:mb-6 [&::-webkit-scrollbar]:hidden">
          {filterItems.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => changeFilter(item.value)}
              className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition ${
                currentFilter === item.value
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20'
                  : 'bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {loading ? (
          <DashboardSkeleton />
        ) : filtered.length === 0 ? (
          <EmptyState
            title={emptyTitle}
            text={emptyText}
            showCreateButton={currentFilter !== 'shared'}
            onCreate={() => setOpen(true)}
          />
        ) : (
          <div className="grid min-w-0 grid-cols-1 gap-4 md:grid-cols-2 2xl:grid-cols-3">
            {filtered.map((doc) => (
              <DocumentCard
                key={doc.id}
                document={doc}
                onChanged={loadDocuments}
              />
            ))}
          </div>
        )}
      </section>

      <NewDocumentDialog open={open} onOpenChange={setOpen} />
    </div>
  )
}

function DashboardLoadingFallback() {
  return (
    <div className="h-full min-w-0 overflow-hidden bg-slate-950">
      <div className="border-b border-slate-800 px-4 py-4 sm:px-6 sm:py-6">
        <div className="h-8 w-48 animate-pulse rounded-xl bg-slate-800" />
        <div className="mt-3 h-4 w-72 max-w-full animate-pulse rounded-lg bg-slate-900" />
      </div>

      <div className="px-4 py-5 sm:px-6 sm:py-6">
        <DashboardSkeleton />
      </div>
    </div>
  )
}

function DashboardSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 2xl:grid-cols-3">
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="h-48 animate-pulse rounded-3xl border border-slate-800 bg-slate-900"
        />
      ))}
    </div>
  )
}

function EmptyState({
  title,
  text,
  showCreateButton,
  onCreate
}: {
  title: string
  text: string
  showCreateButton: boolean
  onCreate: () => void
}) {
  return (
    <div className="flex min-h-[55vh] flex-col items-center justify-center px-4 text-center">
      <svg
        width="180"
        height="120"
        viewBox="0 0 180 120"
        className="mb-6 h-auto w-36 text-indigo-500 sm:w-44"
        aria-hidden="true"
      >
        <rect
          x="45"
          y="18"
          width="90"
          height="86"
          rx="12"
          fill="currentColor"
          opacity="0.16"
        />
        <rect
          x="60"
          y="36"
          width="60"
          height="7"
          rx="3"
          fill="currentColor"
        />
        <rect
          x="60"
          y="52"
          width="44"
          height="6"
          rx="3"
          fill="currentColor"
          opacity="0.7"
        />
        <rect
          x="60"
          y="67"
          width="52"
          height="6"
          rx="3"
          fill="currentColor"
          opacity="0.5"
        />
      </svg>

      <h2 className="text-xl font-black text-white sm:text-2xl">
        {title}
      </h2>

      <p className="mt-2 max-w-md text-sm leading-6 text-slate-500 sm:text-base">
        {text}
      </p>

      {showCreateButton && (
        <Button
          className="mt-6 h-11 rounded-2xl px-5 font-bold"
          onClick={onCreate}
        >
          Create Document
        </Button>
      )}
    </div>
  )
}

const filterItems: Array<{
  value: DashboardFilter
  label: string
}> = [
  {
    value: 'all',
    label: 'All'
  },
  {
    value: 'mine',
    label: 'Mine'
  },
  {
    value: 'shared',
    label: 'Shared'
  },
  {
    value: 'recent',
    label: 'Recent'
  }
]

function normalizeFilter(value: string | null): DashboardFilter {
  if (value === 'mine') return 'mine'
  if (value === 'shared') return 'shared'
  if (value === 'recent') return 'recent'

  return 'all'
}