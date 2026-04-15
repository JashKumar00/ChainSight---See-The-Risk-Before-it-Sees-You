<div align="center">

# ChainSight — See The Risk, Before It Sees You

**On-Chain Trust Intelligence. Know Any Wallet Before You Trust It.**

[![Powered by GoldRush](https://img.shields.io/badge/Powered%20by-GoldRush%20API-ff6b35?style=for-the-badge)](https://goldrush.dev)
[![39+ Chains](https://img.shields.io/badge/Chains-39%2B%20Supported-blueviolet?style=for-the-badge)](https://github.com/JashKumar00/ChainSight---See-The-Risk-Before-it-Sees-You)
[![TypeScript](https://img.shields.io/badge/Built%20With-TypeScript-3178c6?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![pnpm](https://img.shields.io/badge/Package%20Manager-pnpm-f69220?style=for-the-badge&logo=pnpm)](https://pnpm.io)

</div>

---

## Screenshots

### ChainGuard — Main Application
![ChainGuard Home](https://raw.githubusercontent.com/JashKumar00/ChainSight---See-The-Risk-Before-it-Sees-You/main/screenshots/chainguard-home.jpg)

### ChainSight Investor Pitch Deck
![ChainSight Pitch Deck](https://raw.githubusercontent.com/JashKumar00/ChainSight---See-The-Risk-Before-it-Sees-You/main/screenshots/chainsight-deck.jpg)

---

## What Is ChainSight?

ChainSight is a **real-time blockchain risk intelligence platform** that analyzes any wallet address across 39+ blockchain networks and produces a comprehensive **Trust Score (0–100)**. It gives users, DeFi protocols, and investors a clear picture of wallet safety, suspicious approval patterns, and on-chain behavior — all before committing to a transaction or a deal.

> *"On-Chain Trust Intelligence. Know Any Wallet Before You Trust It."*

The platform is built as a production-ready, TypeScript monorepo consisting of three main products:

| Product | Description |
|---------|-------------|
| **ChainGuard** | The primary web dashboard — paste any wallet address, get an instant risk report |
| **API Server** | Secure Express backend proxying GoldRush & DexScreener APIs with business logic |
| **ChainSight Deck** | Animated React-based investor pitch deck |

---

## Core Features

### Trust Scoring Engine
- Automated **0–100 Trust Score** for any EVM or Solana wallet
- Four scoring dimensions: approval risk, transaction health, wallet age, portfolio diversity
- Color-coded risk labels: **Safe** / **Moderate** / **Risky** / **High Risk**

### Wallet Intelligence
- Full **transaction history** (last 25 txns) with success/failure breakdown
- **Wallet age** detection via the very first on-chain transaction date
- Experience classification: *New Wallet → Active → Experienced → Expert*
- Smart contract interaction analysis

### Token Approval Scanner
- Detects **infinite-spend (unlimited) approvals** that could drain a wallet
- Flags **stale approvals** — permissions granted long ago to potentially abandoned protocols
- Provides clear revocation guidance to reduce attack surface

### Portfolio Analytics
- Live **token balances** across all supported chains
- Portfolio value over time: **7, 30, 90, 180, 365, 730-day** historical charts
- Token allocation breakdown (pie chart)
- Token metadata enriched via **DexScreener** (logos, prices, liquidity, volume)

### Cross-Chain Footprint
- **Parallel scan across all 39+ chains** to discover where a wallet holds assets
- Single unified cross-chain dashboard
- Supports both EVM wallets (`0x…`) and **Solana** addresses

---

## Supported Chains (39+)

| Tier | Networks |
|------|---------|
| **Tier 1 — Major EVM** | Ethereum, BNB Chain, Polygon, Avalanche, Arbitrum, Optimism, Base, Fantom |
| **Tier 2 — L2s & Rollups** | Linea, zkSync Era, Scroll, Mantle, Blast, Taiko, Arbitrum Nova, Unichain, Ink, opBNB |
| **Tier 3 — Alt-L1s** | Gnosis, Celo, Moonbeam, Moonriver, Sonic, Canto, Berachain, Sei, ZetaChain, Cronos zkEVM, Viction, Ronin |
| **Tier 4 — Emerging** | ApeChain, Monad, HyperEVM, Oasis Sapphire, Oasis Emerald, Redstone, Plasma |
| **Non-EVM** | **Solana** |

---

## Tech Stack

### Frontend — ChainGuard (`artifacts/chainguard`)
| Technology | Purpose |
|-----------|---------|
| **React 18 + Vite** | UI framework & lightning-fast build tool |
| **TypeScript** | Full type safety |
| **Tailwind CSS** | Utility-first styling |
| **shadcn/ui** | Accessible, composable component library |
| **Three.js / @react-three/fiber** | Interactive animated 3D globe background |
| **Framer Motion** | Smooth UI animations and transitions |
| **Recharts** | Portfolio charts and data visualizations |
| **Lucide React** | Icon library |

### Backend — API Server (`artifacts/api-server`)
| Technology | Purpose |
|-----------|---------|
| **Node.js + Express** | HTTP server |
| **TypeScript** | Type safety throughout |
| **GoldRush API (Covalent)** | Primary engine for live blockchain data |
| **DexScreener API** | Token market data, logos, and metadata |
| **Drizzle ORM** | Type-safe database schema layer |

### Shared Libraries (`lib/`)
| Package | Purpose |
|---------|---------|
| `@chainsight/api-spec` | OpenAPI specification |
| `@chainsight/api-zod` | Zod request/response validation schemas |
| `@chainsight/db` | Shared Drizzle database schema |

---

## API Reference

All endpoints are served by the backend at `/api`.

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/health` | Health check |
| `GET` | `/api/balances` | Token balances for a chain + address, DexScreener-enriched |
| `GET` | `/api/transactions` | Last 25 transactions for a wallet |
| `GET` | `/api/approvals` | Active ERC-20 token spending permissions (allowances) |
| `GET` | `/api/portfolio` | Aggregated portfolio value over time (7–730 days) |
| `GET` | `/api/multichain` | Parallel scan across all 40+ chains for wallet activity |
| `GET` | `/api/wallet-created` | Date of the wallet's first-ever on-chain transaction |
| `GET` | `/api/token-market` | Live price, liquidity, and volume data via DexScreener |

### Example Request
```bash
# Get token balances for a wallet on Ethereum
GET /api/balances?chain=eth-mainnet&address=0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045
```

---

## How the Trust Score Works

The Trust Score (0–100) is calculated from four weighted dimensions:

| Dimension | Weight | What It Measures |
|-----------|--------|-----------------|
| **Approval Risk** | 30% | Presence of risky / unlimited ERC-20 approvals |
| **Transaction Health** | 25% | Historical transaction success rate |
| **Wallet Age** | 25% | How long the wallet has been active on-chain |
| **Portfolio Diversity** | 20% | Number and breadth of distinct assets held |

**Score Interpretation:**

| Score | Label | Meaning |
|-------|-------|---------|
| 80 – 100 | ✅ Safe | Low risk, healthy wallet |
| 60 – 79 | 🟡 Moderate | Some risk factors present |
| 40 – 59 | 🟠 Risky | Multiple risk factors, proceed with caution |
| 0 – 39 | 🔴 High Risk | Significant risk signals detected |

---

## Project Structure

```
ChainSight/
├── artifacts/
│   ├── chainguard/              # Main React web dashboard
│   │   ├── src/
│   │   │   ├── components/      # UI components (shadcn + custom)
│   │   │   │   └── ui/          # shadcn/ui primitives
│   │   │   ├── pages/           # Route-based pages
│   │   │   └── App.tsx
│   │   ├── public/              # Static assets
│   │   └── package.json
│   │
│   ├── api-server/              # Express REST API backend
│   │   ├── src/
│   │   │   ├── routes/          # API route handlers
│   │   │   │   ├── blockchain.ts
│   │   │   │   ├── health.ts
│   │   │   │   └── index.ts
│   │   │   ├── lib/             # Utility libraries
│   │   │   └── app.ts
│   │   └── package.json
│   │
│   └── chainsight-deck/         # React investor pitch deck
│       ├── src/
│       │   └── pages/slides/    # Individual slide components
│       ├── public/              # Slide background images
│       └── package.json
│
├── lib/
│   ├── api-spec/                # OpenAPI specification
│   ├── api-zod/                 # Zod validation schemas
│   └── db/                     # Drizzle ORM schema
│
├── scripts/
│   ├── verify-github-push.mjs   # GitHub repo verification tool
│   └── github-push-verification.json
│
├── screenshots/                 # App screenshots
├── .replit                      # Replit configuration
├── pnpm-workspace.yaml          # pnpm workspace config
├── package.json                 # Workspace root
└── README.md
```

---

## Getting Started

### Prerequisites
- **Node.js** 18+
- **pnpm** 8+
- A free **GoldRush API key** from [goldrush.dev](https://goldrush.dev)

### Installation

```bash
git clone https://github.com/JashKumar00/ChainSight---See-The-Risk-Before-it-Sees-You.git
cd "ChainSight---See-The-Risk-Before-it-Sees-You"
pnpm install
```

### Environment Variables

Create a `.env` file inside `artifacts/api-server/`:

```env
GOLDRUSH_API_KEY=your_goldrush_api_key_here
PORT=3001
```

### Running Locally

```bash
# Terminal 1 — Start the API server
pnpm --filter api-server dev

# Terminal 2 — Start the ChainGuard web app
pnpm --filter chainguard dev

# Terminal 3 — (Optional) Start the pitch deck
pnpm --filter chainsight-deck dev
```

Then open `http://localhost:5173` to access ChainGuard.

---

## The Pitch Deck

The `artifacts/chainsight-deck` directory contains a fully animated, React-based investor presentation covering:

- Problem: The trust crisis in DeFi & on-chain interactions
- Market opportunity & TAM
- Live product demo (ChainGuard)
- Business model & go-to-market strategy
- Competitive landscape
- Team, traction & roadmap
- Funding ask

---

## Roadmap

- [ ] Wallet watchlist & alert notifications
- [ ] ENS / SNS domain resolution
- [ ] Risk score history & trend tracking
- [ ] API access for third-party integrations
- [ ] Browser extension for inline wallet risk scoring
- [ ] Team / DAO wallet monitoring dashboard

---

## License

This project is proprietary. All rights reserved © 2026 ChainSight.

---

<div align="center">

Built with passion for a safer on-chain world.

**[GitHub](https://github.com/JashKumar00/ChainSight---See-The-Risk-Before-it-Sees-You)**

</div>
