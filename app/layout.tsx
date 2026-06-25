import type { Metadata } from 'next'
import type { ReactNode } from 'react'

import './globals.css'

import { Providers } from '@/components/providers'
import { AppToaster } from '@/components/ui/app-toast'

export const metadata: Metadata = {
  title: 'CoAuthor',
  description: 'Local-first collaborative document editor'
}

export default function RootLayout({
  children
}: {
  children: ReactNode
}) {
  return (
    <html lang="en" className="dark">
      <body>
        <Providers>{children}</Providers>
        <AppToaster />
      </body>
    </html>
  )
}