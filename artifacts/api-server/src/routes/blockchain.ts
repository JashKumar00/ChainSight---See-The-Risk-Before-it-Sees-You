import { Router, type IRouter } from "express";
import axios from "axios";
import {
  GetBalancesQueryParams,
  GetTransactionsQueryParams,
  GetApprovalsQueryParams,
  GetPortfolioQueryParams,
  GetMultichainQueryParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

const BASE_URL = "https://api.covalenthq.com/v1";

const goldrush = (url: string, params: Record<string, unknown> = {}, timeout = 12000) => {
  const apiKey = process.env.GOLDRUSH_API_KEY;
  if (!apiKey) throw new Error("GOLDRUSH_API_KEY is not set");
  return axios.get(`${BASE_URL}${url}`, {
    auth: { username: apiKey, password: "" },
    params,
    timeout,
  });
};

const EVM_CHAINS = [
  // Tier 1 — Major chains (fastest, most likely to have balances)
  "eth-mainnet",
  "bsc-mainnet",
  "matic-mainnet",
  "avalanche-mainnet",
  "arbitrum-mainnet",
  "optimism-mainnet",
  "base-mainnet",
  "fantom-mainnet",
  // Tier 2 — L2s & Rollups
  "linea-mainnet",
  "zksync-mainnet",
  "scroll-mainnet",
  "mantle-mainnet",
  "blast-mainnet",
  "taiko-mainnet",
  "arbitrum-nova-mainnet",
  "unichain-mainnet",
  "ink-mainnet",
  "bnb-opbnb-mainnet",
  // Tier 3 — Alt-L1s
  "gnosis-mainnet",
  "celo-mainnet",
  "moonbeam-mainnet",
  "moonbeam-moonriver",
  "sonic-mainnet",
  "canto-mainnet",
  "berachain-mainnet",
  "sei-mainnet",
  "zetachain-mainnet",
  "cronos-zkevm-mainnet",
  "viction-mainnet",
  "axie-mainnet",
  // Tier 4 — Emerging
  "apechain-mainnet",
  "monad-mainnet",
  "hyperevm-mainnet",
  "oasis-sapphire-mainnet",
  "emerald-paratime-mainnet",
  "redstone-mainnet",
  "plasma-mainnet",
  "adi-mainnet",
];

// Concurrency-limited Promise.allSettled — avoids overwhelming the GoldRush API
async function allSettledLimited<T>(
  tasks: (() => Promise<T>)[],
  limit = 10,
): Promise<PromiseSettledResult<T>[]> {
  const results: PromiseSettledResult<T>[] = new Array(tasks.length);
  let idx = 0;

  async function worker() {
    while (idx < tasks.length) {
      const i = idx++;
      try {
        results[i] = { status: "fulfilled", value: await tasks[i]() };
      } catch (reason) {
        results[i] = { status: "rejected", reason };
      }
    }
  }

  await Promise.all(Array.from({ length: Math.min(limit, tasks.length) }, worker));
  return results;
}

// ─────────────────────────────────────────────────────────────────────────────
// Token metadata cache (DexScreener enrichment for missing names/logos)
// ─────────────────────────────────────────────────────────────────────────────
interface TokenMeta { name: string; symbol: string; logoUrl?: string }
const tokenMetaCache = new Map<string, TokenMeta>();
let cacheTs = Date.now();

async function enrichMissingTokens(items: any[], chainSlug: "solana" | "ethereum" | "bsc" | string): Promise<void> {
  // Reset cache every hour
  if (Date.now() - cacheTs > 3_600_000) { tokenMetaCache.clear(); cacheTs = Date.now(); }

  // Only enrich top 150 tokens by value — the rest are typically spam/dust
  const sortedByValue = [...items]
    .filter(t => t.contract_address && t.contract_address !== "0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee")
    .sort((a, b) => (b.quote || 0) - (a.quote || 0))
    .slice(0, 150);

  // Enrich tokens that are missing symbol OR missing a logo URL
  const missing = sortedByValue.filter(t =>
    !t.contract_ticker_symbol || t.contract_ticker_symbol === "?" || !t.logo_urls?.token_logo_url
  );
  if (!missing.length) return;

  const uncached = missing.filter(t => !tokenMetaCache.has(t.contract_address.toLowerCase()));
  if (uncached.length) {
    // DexScreener supports up to 30 addresses per call
    const BATCH = 30;
    const batches: string[][] = [];
    for (let i = 0; i < uncached.length; i += BATCH) {
      batches.push(uncached.slice(i, i + BATCH).map(t => t.contract_address));
    }

    await Promise.allSettled(batches.map(async (batch) => {
      try {
        const r = await axios.get(
          `https://api.dexscreener.com/tokens/v1/${chainSlug}/${batch.join(",")}`,
          { timeout: 6000 }
        );
        for (const pair of (r.data || [])) {
          const bt = pair.baseToken;
          if (bt?.address && bt?.symbol) {
            const key = bt.address.toLowerCase();
            if (!tokenMetaCache.has(key)) {
              tokenMetaCache.set(key, {
                name: bt.name || bt.symbol,
                symbol: bt.symbol,
                logoUrl: pair.info?.imageUrl || undefined,
              });
            }
          }
        }
      } catch { /* best-effort */ }
    }));
  }

  // Apply cached metadata to items
  for (const item of items) {
    const key = item.contract_address?.toLowerCase();
    if (!key) continue;
    const meta = tokenMetaCache.get(key);
    if (!meta) continue;
    if (!item.contract_ticker_symbol || item.contract_ticker_symbol === "?") {
      item.contract_ticker_symbol = meta.symbol;
    }
    if (!item.contract_name) {
      item.contract_name = meta.name;
    }
    if (meta.logoUrl && (!item.logo_urls?.token_logo_url)) {
      if (!item.logo_urls) item.logo_urls = {};
      item.logo_urls.token_logo_url = meta.logoUrl;
    }
  }
}

// Map GoldRush chain IDs to DexScreener chain slugs
const DEXSCREENER_CHAIN: Record<string, string> = {
  "solana-mainnet":           "solana",
  "eth-mainnet":              "ethereum",
  "bsc-mainnet":              "bsc",
  "matic-mainnet":            "polygon",
  "avalanche-mainnet":        "avalanche",
  "arbitrum-mainnet":         "arbitrum",
  "optimism-mainnet":         "optimism",
  "base-mainnet":             "base",
  "fantom-mainnet":           "fantom",
  "linea-mainnet":            "linea",
  "zksync-mainnet":           "zksync",
  "scroll-mainnet":           "scroll",
  "mantle-mainnet":           "mantle",
  "blast-mainnet":            "blast",
  "taiko-mainnet":            "taiko",
  "arbitrum-nova-mainnet":    "arbitrum",
  "unichain-mainnet":         "unichain",
  "ink-mainnet":              "ink",
  "bnb-opbnb-mainnet":        "opbnb",
  "gnosis-mainnet":           "xdai",
  "celo-mainnet":             "celo",
  "moonbeam-mainnet":         "moonbeam",
  "moonbeam-moonriver":       "moonriver",
  "sonic-mainnet":            "sonic",
  "canto-mainnet":            "canto",
  "berachain-mainnet":        "berachain",
  "sei-mainnet":              "sei",
  "zetachain-mainnet":        "zetachain",
  "cronos-zkevm-mainnet":     "cronos",
  "viction-mainnet":          "tomochain",
  "axie-mainnet":             "ronin",
  "apechain-mainnet":         "apechain",
  "monad-mainnet":            "monad",
  "hyperevm-mainnet":         "hyperliquid",
  "oasis-sapphire-mainnet":   "oasis",
  "emerald-paratime-mainnet": "oasis",
  "redstone-mainnet":         "redstone",
};

// ─────────────────────────────────────────────────────────────────────────────
// Routes
// ─────────────────────────────────────────────────────────────────────────────

// Returns the wallet's FIRST ever transaction date.
// Uses transactions_v2 which supports block-signed-at-asc=true (page-size=1 → only the oldest tx).
// Falls back to address_activity summary endpoint if v2 fails.
router.get("/wallet-created", async (req, res): Promise<void> => {
  const { chain, address } = req.query as { chain: string; address: string };
  if (!chain || !address) { res.status(400).json({ error: "Missing chain or address" }); return; }

  // Solana: no v2 endpoint — return null; frontend will fall back to txn page data
  if (chain === "solana-mainnet") {
    res.json({ firstTxDate: null });
    return;
  }

  try {
    // transactions_v2 supports block-signed-at-asc → first page = earliest tx
    const r = await goldrush(`/${chain}/address/${address}/transactions_v2/`, {
      "page-size": 1,
      "page-number": 0,
      "block-signed-at-asc": true,
      "no-logs": true,
    }, 15000);
    const items: any[] = r.data?.data?.items || [];
    const first = items[0] ?? null;
    res.json({
      firstTxDate: first?.block_signed_at ?? null,
      firstTxHash: first?.tx_hash ?? null,
      firstBlockHeight: first?.block_height ?? null,
    });
  } catch (e: unknown) {
    req.log.warn({ err: e }, "wallet-created error");
    res.json({ firstTxDate: null, error: e instanceof Error ? e.message : "Unknown" });
  }
});

router.get("/balances", async (req, res): Promise<void> => {
  const parsed = GetBalancesQueryParams.safeParse(req.query);
  if (!parsed.success) { res.status(400).json({ data: null, error: parsed.error.message }); return; }
  try {
    const { chain, address } = parsed.data;
    const r = await goldrush(`/${chain}/address/${address}/balances_v2/`, {
      "quote-currency": "USD",
      "no-spam": true,
    });
    // Enrich missing token metadata
    const items: any[] = r.data?.data?.items || [];
    const dsChain = DEXSCREENER_CHAIN[chain] || "ethereum";
    await enrichMissingTokens(items, dsChain);
    res.json(r.data);
  } catch (e: unknown) {
    req.log.warn({ err: e }, "GoldRush balances error");
    res.json({ data: null, error: e instanceof Error ? e.message : "Unknown error" });
  }
});

router.get("/transactions", async (req, res): Promise<void> => {
  const parsed = GetTransactionsQueryParams.safeParse(req.query);
  if (!parsed.success) { res.status(400).json({ data: null, error: parsed.error.message }); return; }
  try {
    const { chain, address } = parsed.data;
    const r = await goldrush(`/${chain}/address/${address}/transactions_v3/`, {
      "page-size": 25,
    });
    res.json(r.data);
  } catch (e: unknown) {
    req.log.warn({ err: e }, "GoldRush transactions error");
    res.json({ data: null, error: e instanceof Error ? e.message : "Unknown error" });
  }
});

router.get("/approvals", async (req, res): Promise<void> => {
  const parsed = GetApprovalsQueryParams.safeParse(req.query);
  if (!parsed.success) { res.status(400).json({ data: null, error: parsed.error.message }); return; }
  try {
    const { chain, address } = parsed.data;
    const r = await goldrush(`/${chain}/address/${address}/approvals/`);
    res.json(r.data);
  } catch (e: unknown) {
    req.log.warn({ err: e }, "GoldRush approvals error");
    res.json({ data: null, error: e instanceof Error ? e.message : "Unknown error" });
  }
});

// Fetch chain balances with one automatic retry on failure
async function fetchChainBalances(chain: string, address: string): Promise<any> {
  const doFetch = () => goldrush(`/${chain}/address/${address}/balances_v2/`, {
    "quote-currency": "USD",
    "no-spam": true,
  }, 14000);
  try {
    return await doFetch();
  } catch {
    await new Promise(r => setTimeout(r, 1000));
    return await doFetch();
  }
}

// Helper: compute daily portfolio totals for a single chain
async function buildChainDailyTotals(
  chainId: string,
  address: string,
  dates: string[],
  fromDate: string,
  to: string,
  logger: any
): Promise<Record<string, number>> {
  const totals: Record<string, number> = {};
  for (const d of dates) totals[d] = 0;

  const NATIVE = "0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee";
  const isSolana = !address.startsWith("0x");

  // Fetch balances for this chain (with auto-retry)
  let items: any[] = [];
  try {
    const balances = await fetchChainBalances(chainId, address);
    items = balances.data?.data?.items || [];
  } catch {
    return totals; // chain unavailable after retry — return zeros
  }

  // Skip chains with no value
  const chainTotal = items.reduce((s: number, t: any) => s + (t.quote || 0), 0);
  if (chainTotal === 0) return totals;

  const top = items
    .filter((t: any) => t.quote > 0 && t.contract_address && t.contract_address !== NATIVE)
    .sort((a: any, b: any) => (b.quote || 0) - (a.quote || 0))
    .slice(0, 8);

  const nativeToken = items.find((t: any) =>
    isSolana
      ? t.native_token === true || t.contract_ticker_symbol === "SOL"
      : t.contract_address === NATIVE
  );

  // Fetch price history for top ERC-20/BEP-20 tokens
  const priceMap: Record<string, Record<string, number>> = {};
  if (top.length > 0 && !isSolana) {
    const addrs = top.map((t: any) => t.contract_address).join(",");
    const ph = await goldrush(
      `/pricing/historical_by_addresses_v2/${chainId}/USD/${addrs}/`,
      { from: fromDate, to }, 20000
    ).catch(() => null);
    if (ph?.data?.data) {
      for (const td of ph.data.data) {
        const addr = td.contract_address?.toLowerCase();
        if (!addr) continue;
        priceMap[addr] = {};
        for (const entry of td.items || []) {
          if (entry.date && entry.price != null) priceMap[addr][entry.date] = entry.price;
        }
      }
    }
  }

  // Accumulate ERC-20 / BEP-20 token values
  for (const token of top) {
    const addr = token.contract_address?.toLowerCase();
    const dec = token.contract_decimals ?? 18;
    const balance = Number(token.balance) / Math.pow(10, dec);
    const prices = priceMap[addr] || {};
    let lastPrice = token.quote_rate ?? 0;
    for (const d of dates) {
      if (prices[d] != null) lastPrice = prices[d];
      totals[d] += balance * lastPrice;
    }
  }

  // Native token (ETH / BNB / MATIC / etc.)
  if (nativeToken) {
    const dec = nativeToken.contract_decimals ?? (isSolana ? 9 : 18);
    const nativeBal = Number(nativeToken.balance) / Math.pow(10, dec);
    const nativeRate = nativeToken.quote_rate ?? 0;

    // Native token price history via the chain's native pricing endpoint
    let nativePrices: Record<string, number> = {};
    if (!isSolana) {
      // Use native token pricing — GoldRush supports this via the native address on some chains
      const nativeHistory = await goldrush(
        `/pricing/historical_by_addresses_v2/${chainId}/USD/${NATIVE}/`,
        { from: fromDate, to }, 12000
      ).catch(() => null);
      if (nativeHistory?.data?.data?.[0]?.items) {
        for (const entry of nativeHistory.data.data[0].items) {
          if (entry.date && entry.price != null) nativePrices[entry.date] = entry.price;
        }
      }
    }

    let lastNativePrice = nativeRate;
    for (const d of dates) {
      if (nativePrices[d] != null) lastNativePrice = nativePrices[d];
      totals[d] += nativeBal * lastNativePrice;
    }
  }

  return totals;
}

router.get("/portfolio", async (req, res): Promise<void> => {
  const parsed = GetPortfolioQueryParams.safeParse(req.query);
  if (!parsed.success) { res.status(400).json({ data: null, error: parsed.error.message }); return; }
  try {
    const { chain, address } = parsed.data;
    const rawDays = parseInt(String(req.query.days || "365"), 10);
    const days = Math.min(Math.max(isNaN(rawDays) ? 365 : rawDays, 7), 730);

    // `chains` param: comma-separated list of chain IDs to include in total
    // Falls back to single `chain` if not provided
    const chainsParam = req.query.chains as string | undefined;
    const chainIds: string[] = chainsParam
      ? chainsParam.split(",").map(c => c.trim()).filter(Boolean).slice(0, 8)
      : [chain];

    const to = new Date().toISOString().split("T")[0];
    const fromDate = new Date(Date.now() - days * 86400000).toISOString().split("T")[0];

    // Build date range
    const dates: string[] = [];
    for (let i = days - 1; i >= 0; i--) {
      dates.push(new Date(Date.now() - i * 86400000).toISOString().split("T")[0]);
    }

    // Fetch + aggregate all chains in parallel (limit concurrency to 4)
    const dailyTotals: Record<string, number> = {};
    for (const d of dates) dailyTotals[d] = 0;

    const BATCH = 4;
    for (let i = 0; i < chainIds.length; i += BATCH) {
      const batch = chainIds.slice(i, i + BATCH);
      const results = await Promise.all(
        batch.map(c => buildChainDailyTotals(c, address, dates, fromDate, to, req.log))
      );
      for (const chainTotals of results) {
        for (const d of dates) dailyTotals[d] += chainTotals[d] ?? 0;
      }
    }

    const holdings = dates.map(d => ({
      timestamp: `${d}T00:00:00Z`,
      close: { quote: dailyTotals[d] },
    }));

    res.json({
      data: {
        items: [{ holdings }],
        pagination: null,
        days,
        fromDate,
        toDate: to,
        chains: chainIds,
      },
      error: false,
    });
  } catch (e: unknown) {
    req.log.warn({ err: e }, "GoldRush portfolio error");
    res.json({ data: null, error: e instanceof Error ? e.message : "Unknown error" });
  }
});

router.get("/token-market", async (req, res): Promise<void> => {
  const { chain, address } = req.query as { chain: string; address: string };
  if (!chain || !address) { res.status(400).json({ error: "Missing chain or address" }); return; }
  try {
    const dsChain = DEXSCREENER_CHAIN[chain] || "ethereum";
    const r = await axios.get(
      `https://api.dexscreener.com/tokens/v1/${dsChain}/${address}`,
      { timeout: 7000 }
    );
    const pairs: any[] = r.data || [];
    // Best pair = highest liquidity
    const sorted = pairs.sort((a, b) => (b.liquidity?.usd || 0) - (a.liquidity?.usd || 0));
    const best = sorted[0] || null;
    res.json({
      pair: best,
      pairCount: pairs.length,
      // Extract key metrics from best pair
      priceUsd: best?.priceUsd ? parseFloat(best.priceUsd) : null,
      priceChange24h: best?.priceChange?.h24 ?? null,
      priceChange6h: best?.priceChange?.h6 ?? null,
      volume24h: best?.volume?.h24 ?? null,
      liquidity: best?.liquidity?.usd ?? null,
      fdv: best?.fdv ?? null,
      marketCap: best?.marketCap ?? null,
      dexUrl: best?.url ?? null,
      baseToken: best?.baseToken ?? null,
      logoUrl: best?.info?.imageUrl ?? null,
    });
  } catch {
    res.json({ pair: null, pairCount: 0, priceUsd: null, priceChange24h: null, volume24h: null, liquidity: null });
  }
});

router.get("/multichain", async (req, res): Promise<void> => {
  const parsed = GetMultichainQueryParams.safeParse(req.query);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const { address } = parsed.data;

  const isSolana = !address.startsWith("0x");
  const chains = isSolana ? ["solana-mainnet"] : [...EVM_CHAINS];

  const results = await allSettledLimited(
    chains.map((chain) => async () => {
      const r = await fetchChainBalances(chain, address);
      // Enrich missing token metadata per chain
      const items: any[] = r.data?.data?.items || [];
      const dsChain = DEXSCREENER_CHAIN[chain] || "ethereum";
      await enrichMissingTokens(items, dsChain);
      return { chain, data: r.data };
    }),
    10, // max 10 concurrent GoldRush requests
  );

  const formatted: Record<string, unknown> = {};
  results.forEach((r, i) => {
    formatted[chains[i]] = r.status === "fulfilled" ? r.value.data : null;
  });
  res.json(formatted);
});

export default router;
