'use client'

import { Suspense, useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { signIn } from 'next-auth/react'
import { Lock, Mail, PenLine } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

function LoginLoadingFallback() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900/90 p-8 shadow-2xl shadow-indigo-950/30">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 h-14 w-14 animate-pulse rounded-2xl bg-slate-800" />
          <div className="mx-auto h-8 w-40 animate-pulse rounded-lg bg-slate-800" />
          <div className="mx-auto mt-3 h-4 w-64 animate-pulse rounded-lg bg-slate-800" />
        </div>

        <div className="space-y-4">
          <div className="h-11 animate-pulse rounded-xl bg-slate-800" />
          <div className="h-11 animate-pulse rounded-xl bg-slate-800" />
          <div className="h-11 animate-pulse rounded-xl bg-slate-800" />
        </div>
      </div>
    </main>
  )
}

function LoginFormContent() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    setLoading(true)
    setError('')

    const result = await signIn('credentials', {
      email,
      password,
      redirect: false
    })

    setLoading(false)

    if (result?.error) {
      setError('Invalid email or password')
      return
    }

    router.push(searchParams.get('callbackUrl') || '/dashboard')
    router.refresh()
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900/90 p-8 shadow-2xl shadow-indigo-950/30"
      >
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-600">
            <PenLine className="h-7 w-7 text-white" />
          </div>

          <h1 className="text-3xl font-bold text-white">CoAuthor</h1>

          <p className="mt-2 text-sm text-slate-400">
            Sign in to continue writing together.
          </p>
        </div>

        <div className="space-y-4">
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-300">
              Email
            </label>

            <div className="relative">
              <Mail className="absolute left-3 top-2.5 h-5 w-5 text-slate-500" />

              <Input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="pl-10"
                autoComplete="email"
                required
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-300">
              Password
            </label>

            <div className="relative">
              <Lock className="absolute left-3 top-2.5 h-5 w-5 text-slate-500" />

              <Input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="pl-10"
                autoComplete="current-password"
                required
              />
            </div>
          </div>
        </div>

        {error && (
          <p className="mt-4 rounded-lg border border-red-900/60 bg-red-950/50 p-3 text-sm text-red-300">
            {error}
          </p>
        )}

        <Button type="submit" className="mt-6 w-full" disabled={loading}>
          {loading ? 'Signing in...' : 'Sign In'}
        </Button>

        <p className="mt-6 text-center text-sm text-slate-400">
          No account?{' '}
          <Link
            href="/register"
            className="font-medium text-indigo-400 hover:text-indigo-300"
          >
            Create one
          </Link>
        </p>
      </form>
    </main>
  )
}

export default function LoginPage() {
  return (
    <Suspense fallback={<LoginLoadingFallback />}>
      <LoginFormContent />
    </Suspense>
  )
}