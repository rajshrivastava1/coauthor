import { NextResponse } from 'next/server'
import jwt from 'jsonwebtoken'
import { requireUser } from '@/lib/auth/permissions'

export async function GET() {
  try {
    const user = await requireUser()
    const secret = process.env.NEXTAUTH_SECRET || process.env.AUTH_SECRET
    if (!secret) return NextResponse.json({ error: 'Missing auth secret' }, { status: 500 })

    const token = jwt.sign(
      { sub: user.id, name: user.name, email: user.email },
      secret,
      { expiresIn: '2h' }
    )

    return NextResponse.json({ token })
  } catch {
    return NextResponse.json({ error: 'Unauthenticated' }, { status: 401 })
  }
}
