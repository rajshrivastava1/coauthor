import 'dotenv/config'

import { Server } from '@hocuspocus/server'
import { Database } from '@hocuspocus/extension-database'
import jwt from 'jsonwebtoken'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

type TokenPayload = {
  sub?: string
  userId?: string
  id?: string
  email?: string
}

const server = Server.configure({
  port: Number(process.env.PORT || 1234),

  async onAuthenticate({ token, documentName }) {
    try {
      if (!token) {
        throw new Error('Missing token')
      }

      const payload = jwt.verify(
        token,
        process.env.NEXTAUTH_SECRET || process.env.AUTH_SECRET || ''
      ) as TokenPayload

      const userId = payload.sub || payload.userId || payload.id
      const docId = documentName

      if (!userId) {
        throw new Error('Invalid token payload')
      }

      const member = await prisma.documentMember.findUnique({
        where: {
          documentId_userId: {
            documentId: docId,
            userId
          }
        },
        include: {
          user: true
        }
      })

      if (!member) {
        throw new Error('Not authorized')
      }

      console.log(
        `[auth] ${member.user.email} connected to ${docId} as ${member.role}`
      )

      return {
        userId,
        userName: member.user.name,
        userEmail: member.user.email,
        userColor: member.user.color,
        userRole: member.role,
        documentId: docId
      }
    } catch (error) {
      console.error('[auth failed]', error)
      throw new Error('Authentication failed')
    }
  },

  extensions: [
    new Database({
      async fetch({ documentName }) {
        const document = await prisma.document.findUnique({
          where: {
            id: documentName
          },
          select: {
            yjsState: true
          }
        })

        if (!document?.yjsState) {
          return null
        }

        return document.yjsState
      },

      async store({ documentName, state }) {
        await prisma.document.update({
          where: {
            id: documentName
          },
          data: {
            yjsState: state,
            updatedAt: new Date()
          }
        })
      }
    })
  ],

  async onConnect({ documentName, context }) {
    console.log(
      `[connect] document=${documentName}, user=${context.userEmail}, role=${context.userRole}`
    )
  },

  async onDisconnect({ documentName, context }) {
    console.log(
      `[disconnect] document=${documentName}, user=${context?.userEmail || 'unknown'}`
    )
  },

  async onChange({ documentName, context }) {
    console.log(
      `[change] document=${documentName}, user=${context.userEmail}, role=${context.userRole}`
    )
  }
})

server.listen()

console.log('Hocuspocus running on port', process.env.PORT || 1234)

process.on('SIGINT', async () => {
  console.log('Stopping Hocuspocus server...')
  await prisma.$disconnect()
  process.exit(0)
})

process.on('SIGTERM', async () => {
  console.log('Stopping Hocuspocus server...')
  await prisma.$disconnect()
  process.exit(0)
})