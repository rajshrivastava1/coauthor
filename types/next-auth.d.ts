import 'next-auth'
import 'next-auth/jwt'

declare module 'next-auth' {
  interface Session {
    user: {
      id: string
      name: string
      email: string
      color: string
      avatar?: string | null
    }
  }

  interface User {
    color?: string
    avatar?: string | null
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id?: string
    color?: string
    avatar?: string | null
  }
}
