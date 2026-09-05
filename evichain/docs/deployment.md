# Deployment

The app is a static-friendly Next.js 16 build with no server dependencies, no
environment variables, and no external network calls.

## Build

```bash
cd evichain
npm ci
npm run lint
npm run build
npm start          # serves the production build on :3000
```

`npm run build` runs TypeScript in strict mode and fails on type errors, so it
doubles as the typecheck step.

## Vercel

1. Import the repository.
2. Set **Root Directory** to `evichain`.
3. Framework preset: Next.js. Build command `npm run build`, install `npm ci`.
4. No environment variables are required.

## Container

```dockerfile
FROM node:20-alpine AS build
WORKDIR /app
COPY evichain/package*.json ./
RUN npm ci
COPY evichain/ ./
RUN npm run build

FROM node:20-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app ./
EXPOSE 3000
CMD ["npm", "start"]
```

## Behind a reverse proxy

`next.config.ts` already emits security headers (CSP, `X-Frame-Options`,
`Referrer-Policy`, `Permissions-Policy`, `X-Content-Type-Options`) and long
cache lifetimes for static images. If your proxy injects its own headers,
remove the duplicates in one place — duplicated CSP headers are intersected by
browsers and will break the app.

Terminate TLS at the proxy. WebCrypto (`crypto.subtle`) is only available in
secure contexts, so **hashing will not work over plain HTTP** on anything other
than `localhost`.

## Data note

There is nothing to back up: the registry, cases, and session live in each
visitor's browser storage. Clearing site data resets the prototype to its seed
records.
