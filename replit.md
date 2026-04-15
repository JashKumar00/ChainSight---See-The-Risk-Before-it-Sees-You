# ChainGuard

## Overview

ChainGuard is a full-stack on-chain wallet risk intelligence and trust scoring platform powered by GoldRush APIs (by Covalent). It analyzes any wallet across 10 blockchains with real live blockchain data.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend**: React + Vite (artifacts/chainguard) — served at `/`
- **Backend**: Node.js + Express 5 (artifacts/api-server) — served at `/api`
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM (not used by ChainGuard — no persistence needed)
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **3D Globe**: Three.js (with CSS fallback for no-WebGL environments)
- **Charts**: Recharts
- **Animations**: Framer Motion
- **Icons**: Lucide React
- **HTTP Client**: Axios (server-side GoldRush proxy)

## Blockchain Data

- **Provider**: GoldRush by Covalent
- **API Key**: Stored as GOLDRUSH_API_KEY secret
- **Auth**: HTTP Basic Auth (key as username, empty password)
- **Base URL**: https://api.covalenthq.com/v1

## Supported Chains

eth-mainnet, matic-mainnet, bsc-mainnet, avalanche-mainnet, optimism-mainnet, arbitrum-mainnet, base-mainnet, solana-mainnet, fantom-mainnet, moonbeam-mainnet

## Key Features

- Real-time wallet risk scoring algorithm (0-100)
- Token balance analysis across 10 chains
- Token approval scanner with UNLIMITED detection
- Transaction history with type classification
- 30-day portfolio history chart
- Multi-chain footprint grid (all 10 chains in parallel)
- Trust report with JSON export
- 3D animated globe hero (WebGL + CSS fallback)
- Glassmorphism dark cyberpunk UI

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/api-server run dev` — run API server locally

## File Structure

- `artifacts/chainguard/` — React+Vite frontend
  - `src/pages/HomePage.tsx` — main single-page app
  - `src/components/ThreeGlobe.tsx` — 3D globe (WebGL + CSS fallback)
  - `src/utils/riskScoring.ts` — risk score algorithm
  - `src/utils/formatters.ts` — formatting utilities
  - `src/utils/chains.ts` — chain definitions
- `artifacts/api-server/src/routes/blockchain.ts` — GoldRush proxy routes
- `lib/api-spec/openapi.yaml` — API contract
