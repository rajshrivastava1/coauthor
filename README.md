# CoAuthor

CoAuthor is a local-first collaborative writing platform built for real-time document editing, offline persistence, version history, role-based sharing, and AI-assisted writing.

The project combines a modern Next.js application with a dedicated Hocuspocus WebSocket server. Documents are edited with Tiptap, synchronized with Yjs, persisted locally through IndexedDB, and stored in PostgreSQL through Prisma.

---

## Table of Contents

* [Overview](#overview)
* [Core Features](#core-features)
* [Tech Stack](#tech-stack)
* [Architecture](#architecture)
* [Project Structure](#project-structure)
* [Local Setup](#local-setup)
* [Environment Variables](#environment-variables)
* [Database Setup](#database-setup)
* [Running the App](#running-the-app)
* [Hocuspocus Server](#hocuspocus-server)
* [Useful Commands](#useful-commands)
* [Collaboration Roles](#collaboration-roles)
* [AI Writing Assistant](#ai-writing-assistant)
* [Offline Sync](#offline-sync)
* [Version History](#version-history)
* [Deployment](#deployment)
* [Security Notes](#security-notes)
* [Troubleshooting](#troubleshooting)
* [Author](#author)

---

## Overview

CoAuthor is designed for teams and writers who need a fast, clean, and collaborative document editor.

The app supports:

* real-time editing,
* document sharing,
* owner/editor/viewer permissions,
* offline-first local persistence,
* queued sync,
* version snapshots,
* AI summarization,
* AI rewriting,
* responsive dashboard and editor UI.

The frontend and API routes run on Next.js. Real-time collaboration runs through a separate Hocuspocus WebSocket server. PostgreSQL is used as the primary database.

---

## Core Features

### Authentication

* Email/password authentication
* NextAuth-based session handling
* Protected dashboard and editor routes
* Authenticated WebSocket token generation for collaboration

### Dashboard

* Document grid
* Search documents
* Filter by:

  * All documents
  * My documents
  * Shared documents
  * Recent documents
* Create new documents
* Rename documents
* Delete owned documents
* Share documents with registered users

### Document Editor

* Tiptap rich text editor
* Real-time collaborative editing
* Yjs document synchronization
* Hocuspocus WebSocket provider
* Live connection status
* Word and character count
* Responsive editor layout for mobile, tablet, and desktop

### Collaboration

* Add collaborators by registered email
* Assign roles:

  * Owner
  * Editor
  * Viewer
* Change collaborator role
* Remove collaborator
* Restrict actions based on role

### Offline Support

* IndexedDB document persistence
* Local-first editing behavior
* Offline queue for pending sync operations
* Sync status display

### Version History

* Save manual document snapshots
* Preview saved versions
* Restore previous versions
* Delete saved versions
* Readable timestamp labels

### AI Assistant

* Summarize full document
* Improve selected text
* Make selected text concise
* Fix grammar
* Expand selected text
* Copy AI output
* Insert summary into document
* Accept or reject AI rewrite

### Responsive UI

* Mobile-friendly dashboard
* Tablet-friendly document grid
* Desktop sidebar layout
* Responsive editor toolbar
* Mobile drawer for AI panel and version history
* Scroll-safe dialog layouts

---

## Tech Stack

### Frontend

* Next.js App Router
* TypeScript
* Tailwind CSS
* shadcn-style UI components
* Lucide React icons

### Editor and Collaboration

* Tiptap
* Yjs
* Hocuspocus
* y-indexeddb

### Backend

* Next.js Route Handlers
* Prisma ORM
* PostgreSQL
* NextAuth

### AI

* OpenAI API
* Streaming AI response support

### Deployment

* Vercel for Next.js frontend and API routes
* Render for Hocuspocus WebSocket server
* Neon or PostgreSQL for database

---

## Architecture

CoAuthor is split into two main services.

### 1. Next.js App

The Next.js app handles:

* frontend pages,
* authentication,
* dashboard,
* document APIs,
* collaborator APIs,
* version history APIs,
* offline sync API,
* AI API routes.

### 2. Hocuspocus WebSocket Server

The Hocuspocus server handles:

* real-time Yjs collaboration,
* WebSocket authentication,
* document permission checks,
* loading Yjs state from database,
* saving Yjs state back to database.

### Basic Flow

```txt
User
 ↓
Next.js App
 ↓
NextAuth Session
 ↓
Dashboard / Editor
 ↓
WebSocket Token API
 ↓
Hocuspocus Server
 ↓
Yjs Collaboration
 ↓
PostgreSQL via Prisma
```

---

## Project Structure

```txt
coauthor_full/
├─ app/
│  ├─ api/
│  │  ├─ ai/
│  │  ├─ auth/
│  │  ├─ collaborators/
│  │  ├─ documents/
│  │  └─ sync/
│  ├─ (auth)/
│  │  ├─ login/
│  │  └─ register/
│  ├─ (dashboard)/
│  │  └─ dashboard/
│  ├─ editor/
│  │  └─ [docId]/
│  ├─ globals.css
│  ├─ layout.tsx
│  └─ page.tsx
│
├─ components/
│  ├─ auth/
│  ├─ dashboard/
│  ├─ editor/
│  ├─ providers/
│  └─ ui/
│
├─ hooks/
│  ├─ useAIPanel.ts
│  └─ useOfflineSync.ts
│
├─ lib/
│  ├─ auth/
│  ├─ prisma.ts
│  └─ utils.ts
│
├─ prisma/
│  └─ schema.prisma
│
├─ hocuspocus-server/
│  ├─ server.ts
│  ├─ package.json
│  ├─ tsconfig.json
│  └─ Dockerfile
│
├─ public/
├─ README.md
├─ package.json
├─ render.yaml
└─ vercel.json
```

---

## Local Setup

### 1. Clone the project

```bash
git clone <your-repository-url>
cd coauthor_full
```

### 2. Install root dependencies

```bash
npm install
```

### 3. Create environment files

Create these files:

```txt
.env
.env.local
hocuspocus-server/.env
```

The root `.env` is used by Prisma commands.

The root `.env.local` is used by the Next.js app.

The `hocuspocus-server/.env` file is used by the WebSocket server.

---

## Environment Variables

### Root `.env` and `.env.local`

```env
DATABASE_URL="your_postgresql_or_neon_pooled_database_url"

NEXTAUTH_SECRET="your_auth_secret"
AUTH_SECRET="your_auth_secret"

NEXTAUTH_URL="http://localhost:3000"
AUTH_URL="http://localhost:3000"

OPENAI_API_KEY="your_openai_api_key"

NEXT_PUBLIC_HOCUSPOCUS_URL="ws://localhost:1234"
```

### Hocuspocus Server `.env`

```env
DATABASE_URL="your_postgresql_or_neon_pooled_database_url"

NEXTAUTH_SECRET="your_auth_secret"
AUTH_SECRET="your_auth_secret"

PORT=1234
```

### Important Environment Notes

Use the same value for:

```env
NEXTAUTH_SECRET
AUTH_SECRET
```

Use the same auth secret in:

```txt
.env.local
.env
hocuspocus-server/.env
Vercel environment variables
Render environment variables
```

For Neon, prefer the pooled database connection URL for production and hosted deployments.

---

## Database Setup

Generate Prisma client:

```bash
npx prisma generate
```

Push schema to database:

```bash
npx prisma db push
```

Open Prisma Studio:

```bash
npx prisma studio
```

For a fresh local development database, migrations can also be used:

```bash
npx prisma migrate dev --name init
```

For Neon or remote PostgreSQL, `db push` is usually simpler during active development:

```bash
npx prisma db push
```

---

## Running the App

### Terminal 1: Start Next.js

```bash
npm run dev
```

App will run on:

```txt
http://localhost:3000
```

### Terminal 2: Start Hocuspocus Server

```bash
cd hocuspocus-server
npm install
npm run dev
```

WebSocket server will run on:

```txt
ws://localhost:1234
```

---

## Hocuspocus Server

The Hocuspocus server is responsible for real-time document collaboration.

It verifies the WebSocket token, checks document membership, loads existing Yjs state from the database, and stores updates back into PostgreSQL.

### Local Commands

```bash
cd hocuspocus-server
npm install
npm run dev
```

### Build Command

```bash
npm run build
```

### Production Notes

When deployed to Render, the WebSocket URL should use `wss://`.

Example:

```env
NEXT_PUBLIC_HOCUSPOCUS_URL="wss://your-hocuspocus-service.onrender.com"
```

---

## Useful Commands

### Root App

```bash
npm run dev
npm run build
npm run type-check
```

### Prisma

```bash
npx prisma generate
npx prisma db push
npx prisma studio
```

### Hocuspocus Server

```bash
cd hocuspocus-server
npm run dev
npm run build
```

### Kill Node Processes on Windows

```powershell
taskkill /F /IM node.exe
```

### Check WebSocket Port on Windows

```powershell
netstat -ano | findstr :1234
```

---

## Collaboration Roles

CoAuthor uses role-based permissions for every document.

### Owner

Owner can:

* edit document,
* rename document,
* delete document,
* share document,
* add collaborators,
* remove collaborators,
* change collaborator roles,
* save versions,
* restore versions.

### Editor

Editor can:

* edit document,
* rename document,
* use AI tools,
* save versions.

Editor cannot:

* delete document,
* manage collaborators unless explicitly allowed by API rules.

### Viewer

Viewer can:

* open document,
* read document,
* view shared content.

Viewer cannot:

* edit document,
* rename document,
* delete document,
* sync offline changes,
* share document.

---

## AI Writing Assistant

The AI assistant supports two main workflows.

### Summarize

Summarize uses the full document text and generates a summary.

Available action:

```txt
Generate Summary
```

After generation, the summary can be inserted directly into the document.

### Improve Writing

Improve mode works on selected text.

Available actions:

```txt
Improve Quality
Make Concise
Fix Grammar
Expand
```

The user can review the AI output before applying it.

Available actions:

```txt
Copy
Accept Rewrite
Reject
```

### AI Environment Variable

A valid OpenAI API key is required for real AI responses:

```env
OPENAI_API_KEY="your_openai_api_key"
```

Never commit this key to GitHub.

---

## Offline Sync

CoAuthor includes local-first behavior through IndexedDB and Yjs.

The editor stores document updates locally using:

```txt
y-indexeddb
```

When offline, changes remain available locally. Pending changes can be queued and synced once the connection is restored.

Viewer users do not push offline sync changes.

---

## Version History

The version history panel supports:

* saving a manual snapshot,
* previewing a saved version,
* restoring an older version,
* deleting a version.

Version labels are shown in a readable format.

Example:

```txt
Manual snapshot - 26 Jun 2026, 11:44 pm
```

Before restoring a version, the app confirms the action through a custom dialog.

---

## Deployment

CoAuthor uses two deployment targets.

### 1. Vercel

Deploy the main Next.js app to Vercel.

Vercel handles:

* frontend pages,
* API routes,
* authentication,
* AI route,
* dashboard,
* document APIs.

Required Vercel environment variables:

```env
DATABASE_URL="your_neon_pooled_database_url"

NEXTAUTH_SECRET="your_auth_secret"
AUTH_SECRET="your_auth_secret"

NEXTAUTH_URL="https://your-vercel-domain.vercel.app"
AUTH_URL="https://your-vercel-domain.vercel.app"

OPENAI_API_KEY="your_openai_api_key"

NEXT_PUBLIC_HOCUSPOCUS_URL="wss://your-render-hocuspocus-url"
```

### 2. Render

Deploy the Hocuspocus WebSocket server to Render.

Render handles:

* WebSocket connection,
* real-time collaboration,
* Yjs state load/store,
* document membership validation.

Required Render environment variables:

```env
DATABASE_URL="your_neon_pooled_database_url"

NEXTAUTH_SECRET="your_auth_secret"
AUTH_SECRET="your_auth_secret"

PORT=1234
```

### Production WebSocket URL

Local:

```env
NEXT_PUBLIC_HOCUSPOCUS_URL="ws://localhost:1234"
```

Production:

```env
NEXT_PUBLIC_HOCUSPOCUS_URL="wss://your-render-service.onrender.com"
```

---

## Deployment Checklist

Before production deployment:

```txt
1. Rotate database password if it was ever shared.
2. Update DATABASE_URL in local env files.
3. Update DATABASE_URL in Vercel.
4. Update DATABASE_URL in Render.
5. Confirm NEXTAUTH_SECRET and AUTH_SECRET match.
6. Set NEXTAUTH_URL and AUTH_URL to production domain.
7. Set NEXT_PUBLIC_HOCUSPOCUS_URL to Render WebSocket URL.
8. Add real OPENAI_API_KEY.
9. Run Prisma db push.
10. Run root build.
11. Run Hocuspocus build.
12. Test login, register, dashboard, editor, sharing, roles, AI, and version restore.
```

Recommended final local checks:

```bash
npm run type-check
npm run build
```

Hocuspocus build check:

```bash
cd hocuspocus-server
npm run build
```

---

## Security Notes

Do not commit these files:

```txt
.env
.env.local
hocuspocus-server/.env
```

Keep all secrets private:

```txt
DATABASE_URL
NEXTAUTH_SECRET
AUTH_SECRET
OPENAI_API_KEY
```

If a database URL or password has been shared publicly or in chat, rotate the database password before deploying.

Recommended production security improvements:

* add stricter API rate limits,
* add request logging and monitoring,
* add Sentry or similar error tracking,
* review WebSocket CORS and origin rules,
* review all role-based permissions,
* add automated tests for critical flows,
* add database backup policy.

---

## Troubleshooting

### Prisma cannot connect to database

Check:

```txt
DATABASE_URL is correct
Database password is valid
Neon database is active
SSL mode is included if required
```

Then run:

```bash
npx prisma generate
npx prisma db push
```

### Hocuspocus port already in use

On Windows:

```powershell
netstat -ano | findstr :1234
taskkill /F /PID <PID>
```

Or kill all Node processes:

```powershell
taskkill /F /IM node.exe
```

### WebSocket shows disconnected

Check:

```txt
Hocuspocus server is running
NEXT_PUBLIC_HOCUSPOCUS_URL is correct
NEXTAUTH_SECRET matches in both services
User has document membership
Database URL works in Hocuspocus server
```

### AI is not responding

Check:

```txt
OPENAI_API_KEY is set
API key is valid
The selected text is long enough
The document has enough content for summary
```

### Viewer cannot edit

This is expected.

Viewer role is read-only.

### Shared user cannot open document

Check:

```txt
User is registered
Owner added the exact email
Collaborator role exists in database
Session user email matches shared email
```

---

## Current Status

Core application features are implemented:

```txt
Authentication
Dashboard
Document CRUD
Real-time editor
Hocuspocus collaboration
Role-based sharing
Offline persistence
Version history
AI assistant
Responsive dashboard
Responsive editor
Custom toast notifications
Custom confirmation dialogs
```

Production readiness depends on final environment setup, secret rotation, deployment configuration, and manual verification.

---

## Author

Designed and developed by Raj Shrivastava.

```txt
GitHub:   https://github.com/rajshrivastava1
LinkedIn: https://www.linkedin.com/in/raj-shrivastava-77ba3319a
Portfolio: https://careershowcase.netlify.app
```

---

## License

This project is intended for portfolio, learning, and product experimentation.

Add a license file before open-source distribution.
