# EviChain — Digital Evidence Chain of Custody

A SIH-level chain-of-custody system for digital evidence. Every file uploaded is SHA-256 fingerprinted server-side, every custody transfer is immutably logged, and the full audit ledger is exportable.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 15, React 19, Tailwind CSS v4 |
| Backend | Node.js v24, Express 5, TypeScript |
| ORM | Prisma 5 |
| Database | PostgreSQL (Neon serverless) |
| Auth | JWT (access + refresh tokens), bcryptjs |
| File handling | Multer (memory storage) |
| Runtime dev | tsx watch (Node v24 compatible) |

---

## Project Structure

```
evichain/                  ← Next.js frontend
├── app/
│   ├── page.tsx           ← Main evidence workspace
│   ├── auth-context.tsx   ← JWT auth context + localStorage session
│   ├── case/page.tsx      ← Case intelligence view
│   └── verify/page.tsx    ← Public verification portal
├── lib/
│   └── api.ts             ← Typed fetch wrappers for all API endpoints
└── .env.local             ← NEXT_PUBLIC_API_URL

server/                    ← Express backend
├── src/
│   ├── index.ts           ← App entry, route mounting
│   ├── auth.ts            ← JWT sign/verify, bcrypt helpers
│   ├── db.ts              ← Prisma client singleton
│   ├── middleware.ts       ← requireAuth, requireRole
│   └── routes/
│       ├── auth.routes.ts      ← POST /auth/register, /auth/login
│       ├── evidence.routes.ts  ← GET/POST /evidence, GET /evidence/:id
│       ├── cases.routes.ts     ← CRUD /cases, POST /cases/:id/evidence/:id
│       ├── audit.routes.ts     ← GET /audit, GET /audit/export
│       └── public.routes.ts    ← POST /public/verify, GET /public/verify/:sha256
├── prisma/
│   └── schema.prisma      ← User, Case, Evidence, CustodyEvent, AuditLog
└── .env                   ← DATABASE_URL, JWT secrets, PORT
```

---

## Prerequisites

- Node.js v18+ (tested on v24.14.0)
- npm v9+
- PostgreSQL database — [Neon](https://neon.tech) (free tier works fine)

---

## Quick Start

### 1. Clone and install

```bash
git clone <repo-url>
cd evichain

# Frontend deps
npm install

# Backend deps
cd server
npm install
```

### 2. Configure environment variables

**`server/.env`**
```env
DATABASE_URL="postgresql://user:password@ep-xxx.region.aws.neon.tech/evichain?sslmode=require"
JWT_SECRET="your-very-long-random-string-at-least-32-chars"
JWT_EXPIRES_IN="15m"
REFRESH_SECRET="another-very-long-random-string"
REFRESH_EXPIRES_IN="7d"
PORT=4000
```

**`evichain/.env.local`**
```env
NEXT_PUBLIC_API_URL=http://localhost:4000
```

### 3. Set up the database

```bash
cd server
npx prisma migrate dev --name init
```

### 4. Run both servers

Open two terminals:

```bash
# Terminal 1 — backend (from server/)
npm run dev

# Terminal 2 — frontend (from evichain/)
npm run dev
```

- Backend: http://localhost:4000
- Frontend: http://localhost:3000

---

## API Reference

### Auth

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/auth/register` | — | Register a new operator |
| POST | `/auth/login` | — | Login, returns access + refresh tokens |

**Register body**
```json
{
  "email": "investigator@example.com",
  "password": "securepassword",
  "name": "A. Sharma",
  "role": "INVESTIGATOR"
}
```

**Roles:** `ADMINISTRATOR` · `INVESTIGATOR` · `AUDITOR` · `CUSTODIAN`

---

### Evidence

| Method | Endpoint | Auth | Roles | Description |
|---|---|---|---|---|
| POST | `/evidence` | ✓ | ADMIN, INVESTIGATOR, CUSTODIAN | Upload file, compute SHA-256, register |
| GET | `/evidence` | ✓ | All | List evidence (filter: `?caseId=`, `?status=`) |
| GET | `/evidence/:id` | ✓ | All | Get evidence with full custody chain |

**POST `/evidence`** — multipart/form-data

| Field | Type | Required |
|---|---|---|
| `file` | File | ✓ |
| `name` | string | ✓ |
| `type` | string | ✓ |
| `ownerOrg` | string | ✓ |
| `caseId` | UUID | — |

---

### Cases

| Method | Endpoint | Auth | Roles | Description |
|---|---|---|---|---|
| GET | `/cases` | ✓ | All | List cases |
| GET | `/cases/:id` | ✓ | All | Get case with all evidence |
| POST | `/cases` | ✓ | ADMIN, INVESTIGATOR | Create case |
| PATCH | `/cases/:id` | ✓ | ADMIN, INVESTIGATOR | Update case status/priority |
| POST | `/cases/:caseId/evidence/:evidenceId` | ✓ | ADMIN, INVESTIGATOR | Link evidence to case |

---

### Audit

| Method | Endpoint | Auth | Roles | Description |
|---|---|---|---|---|
| GET | `/audit` | ✓ | All | Query logs (`?resourceType=`, `?resourceId=`, `?action=`, `?limit=`) |
| GET | `/audit/export` | ✓ | ADMIN, AUDITOR | Download full audit log as JSON |

---

### Public (no auth)

| Method | Endpoint | Description |
|---|---|---|
| POST | `/public/verify` | Upload a file, get its SHA-256 and registry match |
| GET | `/public/verify/:sha256` | Look up a known hash in the registry |

---

## Database Schema

```
User          id, email, passwordHash, name, role, createdAt
Case          id, title, description, status, priority, leadUserId
Evidence      id, caseId, name, type, ownerOrg, status, sizeBytes,
              mimeType, sha256, storageKey, collectedById
CustodyEvent  id, evidenceId, action, actorUserId, fromLocation,
              toLocation, note, timestamp
AuditLog      id, actorUserId, action, resourceType, resourceId,
              detailJson, ipAddress, userAgent, timestamp
```

---

## Role Permissions

| Action | ADMINISTRATOR | INVESTIGATOR | AUDITOR | CUSTODIAN |
|---|:---:|:---:|:---:|:---:|
| Register evidence | ✓ | ✓ | — | ✓ |
| View evidence | ✓ | ✓ | ✓ | ✓ |
| Create / update case | ✓ | ✓ | — | — |
| View cases | ✓ | ✓ | ✓ | ✓ |
| Export audit log | ✓ | — | ✓ | — |
| View audit log | ✓ | ✓ | ✓ | ✓ |

---

## Health Check

```bash
curl http://localhost:4000/health
# {"status":"ok","timestamp":"2026-08-27T..."}
```

---

## Useful Commands

```bash
# Regenerate Prisma client after schema changes
cd server && npx prisma generate

# Create a new migration
cd server && npx prisma migrate dev --name <description>

# Open Prisma Studio (database GUI)
cd server && npx prisma studio

# Type-check everything
cd server && npx tsc --noEmit
cd evichain && npx tsc --noEmit

# Production build
cd server && npm run build && npm start
cd evichain && npm run build && npm start
```
