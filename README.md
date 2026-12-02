# Ledgerlens

A fast, accessible EVM wallet explorer: type an address or ENS name and see its native balances on Ethereum, Base, Optimism and Arbitrum, plus its latest transactions.

**Live:** _coming soon_ <!-- TODO: Vercel URL -->

<!-- TODO: screenshot / GIF -->

## Features

- Search by address or ENS name, with recent searches saved locally
- Native balances across 4 chains, fetched in parallel — one slow or failing chain never blocks the others (per-chain timeout + retry)
- Latest transactions from Blockscout, streamed in with React Suspense so balances show first
- Copy hash / address with toast feedback, links to block explorer and to the counterparty's own page
- Loading skeletons that match the final layout, so nothing jumps

## Stack

Next.js (App Router, server components) · TypeScript (strict) · wagmi + viem · TanStack Query · Tailwind + shadcn/ui · Vitest + Testing Library · Playwright · GitHub Actions

## Decisions and tradeoffs

| Decision | Why |
|---|---|
| `Promise.allSettled` + `withTimeout` per chain | A dead RPC on one chain shows a retry button for that chain instead of failing the page |
| Amounts stay `bigint` until display; `formatBalance` works on strings | No float precision loss; balances always round **down**, never overstate what a wallet holds |
| Transactions fetched in a server component behind `<Suspense>` | Balances render immediately; history streams in when the indexer responds |
| One delegated click handler on the transaction list | One listener instead of two per row, which matters once the list scrolls forever |
| Timestamps rendered as fixed UTC strings | Identical on server and client, so no hydration mismatch |

## Run locally

```bash
pnpm install
pnpm dev        # http://localhost:3000
pnpm test       # unit tests
pnpm lint && pnpm typecheck
```

Optional: set `NEXT_PUBLIC_BASE_SEPOLIA_RPC_URL` in `.env.local` for a dedicated Base Sepolia RPC (dev only).

## Roadmap

- [ ] Infinite scroll + virtualized transaction history
- [ ] Connect wallet and send ETH / USDC on Base Sepolia, with every transaction state handled
- [ ] ERC-20 balances
- [ ] Sign in with Ethereum + watchlist
