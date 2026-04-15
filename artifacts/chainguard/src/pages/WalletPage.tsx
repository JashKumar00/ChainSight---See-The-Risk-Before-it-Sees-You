import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { useLocation, useParams } from 'wouter';
import { motion, AnimatePresence } from 'framer-motion';
import CryptoBg from '@/components/CryptoBg';
import {
  Shield, CheckCircle, AlertTriangle, AlertOctagon, Activity,
  Copy, Download, ExternalLink, Wallet, History,
  Lock, Layers, ArrowLeft, Search, ChevronRight, Calendar,
  TrendingUp, TrendingDown, Zap, Star, MoveHorizontal,
  X, TrendingDown as TrendDown, BarChart3, Droplets, DollarSign,
  ChevronUp, ChevronDown, Globe, Link2
} from 'lucide-react';
import {
  useGetBalances, getGetBalancesQueryKey,
  useGetTransactions, getGetTransactionsQueryKey,
  useGetApprovals, getGetApprovalsQueryKey,
  useGetMultichain, getGetMultichainQueryKey
} from "@workspace/api-client-react";
import { useQuery } from "@tanstack/react-query";
import {
  AreaChart, Area, XAxis, YAxis, Tooltip as RechartsTooltip,
  ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts';

import { CHAINS, EVM_CHAINS, isSolanaAddress, detectChain } from '@/utils/chains';
import { formatUSD, formatCompact, shortAddress, formatDate, classifyTx, explorerUrl, addressExplorerUrl } from '@/utils/formatters';
import { computeRiskScore } from '@/utils/riskScoring';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';

const PIE_COLORS = ['#00f5ff', '#8b5cf6', '#00ff88', '#ffaa00', '#ff3366', '#3b82f6', '#f59e0b', '#10b981'];

const TRUSTWALLET_CHAIN: Record<string, string> = {
  'eth-mainnet': 'ethereum',
  'matic-mainnet': 'polygon',
  'bsc-mainnet': 'smartchain',
  'avalanche-mainnet': 'avalanchec',
  'arbitrum-mainnet': 'arbitrum',
  'optimism-mainnet': 'optimism',
  'base-mainnet': 'base',
  'fantom-mainnet': 'fantom',
  'moonbeam-mainnet': 'moonbeam',
  'solana-mainnet': 'solana',
};

function GlassCard({ children, className = "", glow = "" }: { children: React.ReactNode; className?: string; glow?: string }) {
  return (
    <div className={`glass-card p-6 ${glow} ${className}`}>
      {children}
    </div>
  );
}

function RiskRing({ score, color }: { score: number; color: string }) {
  const [display, setDisplay] = useState(0);
  const radius = 60, circ = 2 * Math.PI * radius;
  const [offset, setOffset] = useState(circ);
  useEffect(() => {
    const dur = 1500, t0 = performance.now();
    const tick = (t: number) => {
      const p = Math.min((t - t0) / dur, 1);
      const ease = 1 - Math.pow(1 - p, 4);
      const s = Math.floor(ease * score);
      setDisplay(s); setOffset(circ - (s / 100) * circ);
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [score, circ]);
  return (
    <div className="relative flex items-center justify-center">
      <svg width="160" height="160" className="transform -rotate-90">
        <circle cx="80" cy="80" r={radius} stroke="rgba(255,255,255,0.05)" strokeWidth="12" fill="none" />
        <circle cx="80" cy="80" r={radius} stroke={color} strokeWidth="12" fill="none"
          strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 0.1s ease-out' }} />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-4xl font-bold font-mono" style={{ color }}>{display}</span>
        <span className="text-xs text-muted-foreground uppercase tracking-widest">Score</span>
      </div>
    </div>
  );
}

function ChainLogo({ chain, size = 24 }: { chain: typeof CHAINS[0]; size?: number }) {
  const [err, setErr] = useState(false);
  if (err) return (
    <div className="rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
      style={{ width: size, height: size, backgroundColor: chain.color, minWidth: size }}>
      {chain.symbol.charAt(0)}
    </div>
  );
  return <img src={chain.logo} alt={chain.name} width={size} height={size}
    className="rounded-full object-cover flex-shrink-0" style={{ minWidth: size }}
    onError={() => setErr(true)} />;
}

// Map token symbol → CoinGecko small image (reliable CDN, no API key needed)
const COINGECKO_LOGOS: Record<string, string> = {
  BNB:   'https://assets.coingecko.com/coins/images/825/small/bnb-icon2_2x.png',
  ETH:   'https://assets.coingecko.com/coins/images/279/small/ethereum.png',
  BTC:   'https://assets.coingecko.com/coins/images/1/small/bitcoin.png',
  SOL:   'https://assets.coingecko.com/coins/images/4128/small/solana.png',
  MATIC: 'https://assets.coingecko.com/coins/images/4713/small/matic-token-icon.png',
  AVAX:  'https://assets.coingecko.com/coins/images/12559/small/Avalanche_Circle_RedWhite_Trans.png',
  FTM:   'https://assets.coingecko.com/coins/images/4001/small/Fantom.png',
  ARB:   'https://assets.coingecko.com/coins/images/16547/small/photo_2023-03-29_21.47.00.jpeg',
  OP:    'https://assets.coingecko.com/coins/images/25244/small/Optimism.png',
  USDC:  'https://assets.coingecko.com/coins/images/6319/small/usdc.png',
  USDT:  'https://assets.coingecko.com/coins/images/325/small/Tether.png',
  DAI:   'https://assets.coingecko.com/coins/images/9956/small/4943.png',
  WBTC:  'https://assets.coingecko.com/coins/images/7598/small/wrapped_bitcoin_wbtc.png',
  WETH:  'https://assets.coingecko.com/coins/images/2518/small/weth.png',
  LINK:  'https://assets.coingecko.com/coins/images/877/small/chainlink-new-logo.png',
  UNI:   'https://assets.coingecko.com/coins/images/12504/small/uniswap-uni.png',
  AAVE:  'https://assets.coingecko.com/coins/images/12645/small/AAVE.png',
  BONK:  'https://assets.coingecko.com/coins/images/28600/small/bonk.jpg',
  SHIB:  'https://assets.coingecko.com/coins/images/11939/small/shiba.png',
  DOGE:  'https://assets.coingecko.com/coins/images/5/small/dogecoin.png',
  PEPE:  'https://assets.coingecko.com/coins/images/29850/small/pepe-token.jpeg',
};

const NATIVE_ADDR = '0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee';

function TokenLogo({ token, chainId, chainInfo, size = 28 }: {
  token: any;
  chainId?: string;
  chainInfo?: typeof CHAINS[0];
  size?: number;
}) {
  const [level, setLevel] = useState(0);
  const sym = (token.contract_ticker_symbol || '').toUpperCase();
  const letter = (sym || token.contract_address?.slice(0, 1) || '?').charAt(0);

  const addr = token.contract_address;
  const isNative = addr === NATIVE_ADDR;
  const slug = TRUSTWALLET_CHAIN[chainId || 'eth-mainnet'] || 'ethereum';

  // Build fallback chain: GoldRush → TrustWallet ERC20 → CoinGecko known → Chain logo (for native)
  const sources: string[] = [];
  if (token.logo_urls?.token_logo_url) sources.push(token.logo_urls.token_logo_url);
  if (token.logo_url) sources.push(token.logo_url);
  if (!isNative && addr) {
    sources.push(`https://raw.githubusercontent.com/trustwallet/assets/master/blockchains/${slug}/assets/${addr}/logo.png`);
  }
  if (COINGECKO_LOGOS[sym]) sources.push(COINGECKO_LOGOS[sym]);
  if (isNative && chainInfo?.logo) sources.push(chainInfo.logo);
  if (!isNative && chainInfo?.logo && sym === chainInfo.symbol) sources.push(chainInfo.logo);

  // Deduplicate
  const unique = [...new Set(sources)];
  const current = unique[level];

  if (!current || level >= unique.length) {
    return (
      <div className="rounded-full bg-primary/20 flex items-center justify-center text-xs font-bold text-primary flex-shrink-0"
        style={{ width: size, height: size, minWidth: size }}>
        {letter}
      </div>
    );
  }
  return (
    <img src={current} alt={sym || 'token'}
      className="rounded-full object-cover flex-shrink-0"
      style={{ width: size, height: size, minWidth: size }}
      onError={() => setLevel(l => Math.min(l + 1, unique.length))} />
  );
}

// ─── Token Detail Modal ───────────────────────────────────────────────────────
interface SelectedToken {
  token: any;
  chainId: string;
  chainInfo: typeof CHAINS[0];
  portfolioTotal: number;
}

const TV_SYMBOL: Record<string, string> = {
  BNB: 'BINANCE:BNBUSDT', WBNB: 'BINANCE:BNBUSDT',
  ETH: 'BINANCE:ETHUSDT', WETH: 'BINANCE:ETHUSDT',
  BTC: 'BINANCE:BTCUSDT', WBTC: 'BINANCE:WBTCUSDT', CBBTC: 'BINANCE:BTCUSDT',
  SOL: 'BINANCE:SOLUSDT', WSOL: 'BINANCE:SOLUSDT',
  MATIC: 'BINANCE:MATICUSDT', POL: 'BINANCE:MATICUSDT',
  AVAX: 'BINANCE:AVAXUSDT', WAVAX: 'BINANCE:AVAXUSDT',
  FTM: 'BINANCE:FTMUSDT', WFTM: 'BINANCE:FTMUSDT',
  ARB: 'BINANCE:ARBUSDT', OP: 'BINANCE:OPUSDT',
  LINK: 'BINANCE:LINKUSDT', UNI: 'BINANCE:UNIUSDT',
  AAVE: 'BINANCE:AAVEUSDT', CRV: 'BINANCE:CRVUSDT',
  USDC: 'BINANCE:USDCUSDT', USDT: 'BINANCE:USDTBUSD',
  DAI: 'BINANCE:DAIUSDT', SHIB: 'BINANCE:SHIBUSDT',
  DOGE: 'BINANCE:DOGEUSDT', PEPE: 'BINANCE:PEPEUSDT',
  BONK: 'BINANCE:BONKUSDT', WIF: 'BINANCE:WIFUSDT',
  JUP: 'BINANCE:JUPUSDT', PYTH: 'BINANCE:PYTHUSDT',
  JTO: 'BINANCE:JTOUSDT', POPCAT: 'MEXC:POPCATUSDT',
};

function TokenDetailModal({ sel, onClose }: { sel: SelectedToken; onClose: () => void }) {
  const { token, chainId, chainInfo } = sel;
  const [market, setMarket] = useState<any>(null);
  const [loadingMarket, setLoadingMarket] = useState(true);
  const [chartError, setChartError] = useState(false);
  const [copied, setCopied] = useState(false);

  const sym = token.contract_ticker_symbol || token.contract_address?.slice(0, 8) + '…' || '—';
  const name = token.contract_name || sym;
  const isNative = token.contract_address === NATIVE_ADDR;
  const addr = token.contract_address;
  const price = token.quote_rate ?? 0;

  useEffect(() => {
    if (isNative || !addr || addr === NATIVE_ADDR) { setLoadingMarket(false); return; }
    setLoadingMarket(true);
    fetch(`/api/token-market?chain=${encodeURIComponent(chainId)}&address=${encodeURIComponent(addr)}`)
      .then(r => r.json())
      .then(d => { setMarket(d); setLoadingMarket(false); })
      .catch(() => setLoadingMarket(false));
  }, [addr, chainId, isNative]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  const copy = (text: string) => navigator.clipboard.writeText(text);

  const priceChg = market?.priceChange24h;
  const isPositive = priceChg != null && priceChg >= 0;

  const explorerLink = (() => {
    const base: Record<string, string> = {
      'eth-mainnet': 'https://etherscan.io/token/',
      'bsc-mainnet': 'https://bscscan.com/token/',
      'matic-mainnet': 'https://polygonscan.com/token/',
      'avalanche-mainnet': 'https://snowtrace.io/token/',
      'arbitrum-mainnet': 'https://arbiscan.io/token/',
      'optimism-mainnet': 'https://optimistic.etherscan.io/token/',
      'base-mainnet': 'https://basescan.org/token/',
      'fantom-mainnet': 'https://ftmscan.com/token/',
      'solana-mainnet': 'https://solscan.io/token/',
    };
    return addr ? `${base[chainId] || 'https://etherscan.io/token/'}${addr}` : null;
  })();

  /* ---- Chart src ---- */
  const tvSym = TV_SYMBOL[sym.toUpperCase()];
  const chartSrc = (() => {
    if (!isNative && market?.dexUrl && !chartError) {
      return `${market.dexUrl}?embed=1&theme=dark&info=0`;
    }
    if (tvSym) {
      const params = new URLSearchParams({
        symbol: tvSym, interval: 'D', theme: 'dark', style: '1',
        locale: 'en', hide_top_toolbar: '0', hide_side_toolbar: '1',
        allow_symbol_change: '0', save_image: '0', backgroundColor: 'rgba(10,10,15,1)',
        gridColor: 'rgba(255,255,255,0.04)',
      });
      return `https://s.tradingview.com/widgetembed/?${params}`;
    }
    return null;
  })();

  const displayPrice = market?.priceUsd != null
    ? (Number(market.priceUsd) >= 0.0001 ? `$${Number(market.priceUsd).toLocaleString(undefined, { maximumFractionDigits: 6 })}` : `$${Number(market.priceUsd).toExponential(4)}`)
    : price > 0 ? (price >= 0.0001 ? formatUSD(price) : `$${price.toExponential(4)}`) : null;

  const copyAddr = () => { navigator.clipboard.writeText(addr || ''); setCopied(true); setTimeout(() => setCopied(false), 2000); };

  const STAT_ROWS = [
    { label: '24h Volume',  val: market?.volume24h  != null ? formatCompact(market.volume24h)  : null },
    { label: 'Liquidity',   val: market?.liquidity  != null ? formatCompact(market.liquidity)  : null },
    { label: 'Market Cap',  val: market?.marketCap  != null ? formatCompact(market.marketCap)  : market?.fdv != null ? formatCompact(market.fdv) : null },
    { label: 'FDV',         val: market?.fdv        != null ? formatCompact(market.fdv)        : null },
    { label: 'Pairs',       val: market?.pairCount  != null ? `${market.pairCount}` : null },
  ].filter(r => r.val != null);

  return (
    <AnimatePresence>
      <motion.div
        key="modal-overlay"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center"
        style={{ backgroundColor: 'rgba(0,0,0,0.88)', backdropFilter: 'blur(16px)', padding: '12px' }}
        onClick={onClose}
      >
        <motion.div
          key="modal-panel"
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          transition={{ type: 'spring', stiffness: 280, damping: 30 }}
          className="relative overflow-hidden flex flex-col md:flex-row"
          style={{
            width: '100%', maxWidth: 1200, height: '100%', maxHeight: '94vh',
            background: 'rgba(8,8,16,0.97)',
            border: '1px solid rgba(0,245,255,0.15)',
            borderRadius: 20,
            boxShadow: '0 0 80px rgba(0,245,255,0.06), 0 0 160px rgba(139,92,246,0.04)',
          }}
          onClick={e => e.stopPropagation()}
        >
          {/* ── Close button ── */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-20 flex items-center justify-center w-8 h-8 rounded-full transition-all duration-200"
            style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)' }}
            onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.15)')}
            onMouseLeave={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.08)')}
          >
            <X className="w-4 h-4" />
          </button>

          {/* ── LEFT: Chart ── */}
          <div className="flex-1 min-w-0 flex flex-col" style={{ minHeight: 260 }}>
            {loadingMarket && !isNative && !tvSym ? (
              <div className="w-full h-full flex flex-col items-center justify-center gap-4 bg-black/20" style={{ minHeight: 300 }}>
                <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
                <span className="text-xs font-mono text-muted-foreground tracking-widest uppercase">Loading chart…</span>
              </div>
            ) : chartSrc ? (
              <iframe
                key={chartSrc}
                src={chartSrc}
                className="w-full border-0"
                style={{ flex: 1, minHeight: 260, backgroundColor: '#08080f' }}
                sandbox="allow-scripts allow-same-origin allow-popups"
                referrerPolicy="no-referrer"
                onError={() => setChartError(true)}
                title={`${sym} chart`}
              />
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center gap-3 bg-black/20" style={{ minHeight: 300 }}>
                <BarChart3 className="w-10 h-10" style={{ color: 'rgba(255,255,255,0.15)' }} />
                <p className="text-sm font-mono text-muted-foreground">
                  {isNative ? 'No chart for native token' : 'No chart available'}
                </p>
                {market?.dexUrl && (
                  <a href={market.dexUrl} target="_blank" rel="noreferrer"
                    className="text-xs font-mono flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors"
                    style={{ color: '#00f5ff', background: 'rgba(0,245,255,0.08)', border: '1px solid rgba(0,245,255,0.2)' }}>
                    <ExternalLink className="w-3 h-3" /> View on DexScreener
                  </a>
                )}
              </div>
            )}
          </div>

          {/* ── RIGHT: Info panel ── */}
          <div
            className="flex flex-col overflow-y-auto shrink-0"
            style={{
              width: '100%', maxWidth: 320,
              borderLeft: '1px solid rgba(255,255,255,0.06)',
              background: 'linear-gradient(180deg, rgba(0,245,255,0.03) 0%, rgba(139,92,246,0.03) 100%)',
            }}
          >
            {/* Token identity */}
            <div className="px-5 pt-5 pb-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
              <div className="flex items-center gap-3 mb-3 pr-8">
                <div className="relative shrink-0">
                  <TokenLogo token={token} chainId={chainId} chainInfo={chainInfo} size={60} />
                  <div className="absolute -bottom-1 -right-1 rounded-full p-0.5" style={{ background: '#08080f' }}>
                    <ChainLogo chain={chainInfo} size={16} />
                  </div>
                </div>
                <div className="min-w-0">
                  <h2 className="text-2xl font-bold font-mono leading-none">{sym}</h2>
                  <p className="text-sm mt-0.5 truncate" style={{ color: 'rgba(255,255,255,0.45)' }}>{name}</p>
                  <div className="flex items-center gap-1.5 mt-1.5">
                    <span className="text-xs font-mono px-2 py-0.5 rounded-full"
                      style={{ background: 'rgba(255,255,255,0.07)', color: 'rgba(255,255,255,0.5)', border: '1px solid rgba(255,255,255,0.08)' }}>
                      {chainInfo.name}
                    </span>
                  </div>
                </div>
              </div>

              {/* Price + 24h change */}
              <div className="flex items-end gap-3 mt-2">
                {displayPrice ? (
                  <span className="text-3xl font-bold font-mono" style={{ color: '#00f5ff', lineHeight: 1 }}>
                    {displayPrice}
                  </span>
                ) : (
                  <span className="text-xl font-mono" style={{ color: 'rgba(255,255,255,0.3)' }}>No price data</span>
                )}
                {priceChg != null && (
                  <span
                    className="text-sm font-mono font-bold px-2.5 py-1 rounded-lg flex items-center gap-1 mb-0.5"
                    style={isPositive
                      ? { color: '#4ade80', background: 'rgba(74,222,128,0.12)', border: '1px solid rgba(74,222,128,0.2)' }
                      : { color: '#f87171', background: 'rgba(248,113,113,0.12)', border: '1px solid rgba(248,113,113,0.2)' }
                    }
                  >
                    {isPositive ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    {Math.abs(priceChg).toFixed(2)}%
                  </span>
                )}
              </div>
              {priceChg != null && (
                <p className="text-xs font-mono mt-1" style={{ color: 'rgba(255,255,255,0.3)' }}>24h change</p>
              )}
            </div>

            {/* Market stats */}
            {loadingMarket && !isNative ? (
              <div className="px-5 py-4 space-y-3">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="h-10 rounded-xl animate-pulse" style={{ background: 'rgba(255,255,255,0.05)' }} />
                ))}
              </div>
            ) : STAT_ROWS.length > 0 ? (
              <div className="px-5 py-4 space-y-1" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                <p className="text-[10px] font-mono uppercase tracking-widest mb-3" style={{ color: 'rgba(255,255,255,0.3)' }}>
                  Market Data
                </p>
                {STAT_ROWS.map(({ label, val }) => (
                  <div key={label} className="flex items-center justify-between py-2"
                    style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                    <span className="text-xs font-mono" style={{ color: 'rgba(255,255,255,0.45)' }}>{label}</span>
                    <span className="text-sm font-bold font-mono">{val}</span>
                  </div>
                ))}
              </div>
            ) : null}

            {/* Contract address */}
            {addr && addr !== NATIVE_ADDR && (
              <div className="px-5 py-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                <p className="text-[10px] font-mono uppercase tracking-widest mb-2" style={{ color: 'rgba(255,255,255,0.3)' }}>
                  Contract
                </p>
                <button
                  onClick={copyAddr}
                  className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl transition-all text-left group"
                  style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
                  onMouseEnter={e => (e.currentTarget.style.borderColor = 'rgba(0,245,255,0.3)')}
                  onMouseLeave={e => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)')}
                  title="Click to copy"
                >
                  <code className="text-xs font-mono flex-1 min-w-0 truncate" style={{ color: 'rgba(255,255,255,0.6)' }}>
                    {addr}
                  </code>
                  {copied
                    ? <Check className="w-3.5 h-3.5 shrink-0" style={{ color: '#4ade80' }} />
                    : <Copy className="w-3.5 h-3.5 shrink-0" style={{ color: 'rgba(0,245,255,0.6)' }} />
                  }
                </button>
              </div>
            )}

            {/* Action links */}
            <div className="px-5 py-4 mt-auto space-y-2.5">
              {explorerLink && (
                <a href={explorerLink} target="_blank" rel="noreferrer"
                  className="flex items-center justify-center gap-2 w-full py-3 rounded-xl font-mono text-sm font-medium transition-all"
                  style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.8)' }}
                  onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.1)')}
                  onMouseLeave={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.06)')}
                >
                  <ExternalLink className="w-4 h-4" /> Block Explorer
                </a>
              )}
              {market?.dexUrl && (
                <a href={market.dexUrl} target="_blank" rel="noreferrer"
                  className="flex items-center justify-center gap-2 w-full py-3 rounded-xl font-mono text-sm font-bold transition-all"
                  style={{ background: 'rgba(0,245,255,0.08)', border: '1px solid rgba(0,245,255,0.25)', color: '#00f5ff' }}
                  onMouseEnter={e => (e.currentTarget.style.background = 'rgba(0,245,255,0.15)')}
                  onMouseLeave={e => (e.currentTarget.style.background = 'rgba(0,245,255,0.08)')}
                >
                  <Link2 className="w-4 h-4" /> Open on DexScreener
                </a>
              )}
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

function walletCreated(txns: any[]): string {
  if (!txns?.length) return 'Unknown';
  const first = new Date(txns[txns.length - 1]?.block_signed_at);
  if (isNaN(first.getTime())) return 'Unknown';
  return first.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

function walletAge(txns: any[]): string {
  if (!txns?.length) return 'Unknown';
  const first = new Date(txns[txns.length - 1]?.block_signed_at);
  const days = Math.floor((Date.now() - first.getTime()) / 86400000);
  if (days > 365) return `${Math.floor(days / 365)}y ${Math.floor((days % 365) / 30)}m`;
  if (days > 30) return `${Math.floor(days / 30)}mo`;
  return `${days}d`;
}

const SEVERITY_STYLE: Record<string, { icon: React.ReactNode; bg: string; text: string }> = {
  critical: { icon: <AlertOctagon className="w-4 h-4" />, bg: '#ff336615', text: '#ff3366' },
  high:     { icon: <AlertTriangle className="w-4 h-4" />, bg: '#ff663315', text: '#ff6633' },
  medium:   { icon: <AlertTriangle className="w-4 h-4" />, bg: '#ffaa0015', text: '#ffaa00' },
  low:      { icon: <AlertTriangle className="w-4 h-4" />, bg: '#ffffff08', text: '#94a3b8' },
  positive: { icon: <CheckCircle className="w-4 h-4" />, bg: '#00ff8815', text: '#00ff88' },
};

export default function WalletPage() {
  const [, navigate] = useLocation();
  const params = useParams() as { address: string };
  const address = params.address || '';
  const chain = detectChain(address);
  const isSolana = isSolanaAddress(address);
  const chainInfo = CHAINS.find(c => c.id === chain) || CHAINS[0];
  const [loadingText, setLoadingText] = useState("Connecting to blockchain…");
  const [loadingStep, setLoadingStep] = useState(0);
  const [resultsReady, setResultsReady] = useState(false);
  const [searchInput, setSearchInput] = useState("");
  const [showAllTokens, setShowAllTokens] = useState(false);
  const [selectedToken, setSelectedToken] = useState<SelectedToken | null>(null);
  const [showEmptyChains, setShowEmptyChains] = useState(false);

  const balancesOpts = { query: { enabled: !!address, queryKey: getGetBalancesQueryKey({ chain, address }), staleTime: 5 * 60 * 1000 } };
  const txnsOpts = { query: { enabled: !!address, queryKey: getGetTransactionsQueryKey({ chain, address }), staleTime: 5 * 60 * 1000 } };
  const approvalsOpts = { query: { enabled: !!address && !isSolana, queryKey: getGetApprovalsQueryKey({ chain, address }), staleTime: 5 * 60 * 1000, retry: 0 } };
  const multichainOpts = { query: { enabled: !!address, queryKey: getGetMultichainQueryKey({ address }), staleTime: 5 * 60 * 1000 } };

  const { data: balancesRes, isFetching: isFetchingBalances } = useGetBalances({ chain, address }, balancesOpts);
  const { data: txnsRes, isFetching: isFetchingTxns } = useGetTransactions({ chain, address }, txnsOpts);
  const { data: approvalsRes, isFetching: isFetchingApprovals } = useGetApprovals({ chain, address }, approvalsOpts);
  const { data: multichainRes, isFetching: isFetchingMultichain } = useGetMultichain({ address }, multichainOpts);

  // Compute active EVM chains from multichainRes (chains that have any USD value)
  const portfolioChains = useMemo(() => {
    if (!multichainRes) return null;
    const active = EVM_CHAINS
      .filter(c => {
        const items: any[] = (multichainRes as any)?.[c.id]?.data?.items || [];
        return items.some((t: any) => (t.quote || 0) > 0.01);
      })
      .map(c => c.id)
      .slice(0, 8); // max 8 chains to keep latency reasonable
    return active.length > 0 ? active : [chain];
  }, [multichainRes, chain]);

  // Portfolio history — waits for multichainRes so we know ALL active chains, then fetches once
  const { data: portfolioRes, isFetching: isFetchingPortfolio } = useQuery({
    queryKey: ['portfolio-multichain', address, portfolioChains?.join(',')],
    queryFn: async () => {
      const chainsParam = portfolioChains!.join(',');
      const url = `/api/portfolio?chain=${encodeURIComponent(chain)}&address=${encodeURIComponent(address)}&chains=${encodeURIComponent(chainsParam)}&days=365`;
      const r = await fetch(url);
      return r.json();
    },
    enabled: !!address && !!portfolioChains,
    staleTime: 10 * 60 * 1000,
    retry: 0,
  });

  // Real wallet creation date — fetches the very first tx (ascending order, page-size=1)
  const { data: walletCreatedRes } = useQuery({
    queryKey: ['wallet-created', chain, address],
    queryFn: async () => {
      const r = await fetch(`/api/wallet-created?chain=${encodeURIComponent(chain)}&address=${encodeURIComponent(address)}`);
      return r.json() as Promise<{ firstTxDate: string | null; firstTxHash: string | null }>;
    },
    enabled: !!address,
    staleTime: 60 * 60 * 1000, // creation date never changes — cache 1 hour
    retry: 1,
  });

  const isCoreLoading = isFetchingBalances || isFetchingTxns || (!isSolana && isFetchingApprovals);

  const LOADING_TEXTS = [
    "Connecting to blockchain…",
    "Fetching token balances…",
    "Scanning approvals…",
    "Analyzing transactions…",
    "Computing trust score…",
    "Building your report…",
  ];
  const LOADING_PROGRESS = [8, 22, 40, 60, 80, 100];

  useEffect(() => {
    if (isCoreLoading) {
      setResultsReady(false);
      let i = 0;
      setLoadingText(LOADING_TEXTS[0]);
      setLoadingStep(0);
      const iv = setInterval(() => {
        i = Math.min(i + 1, LOADING_TEXTS.length - 1);
        setLoadingText(LOADING_TEXTS[i]);
        setLoadingStep(i);
      }, 1400);
      return () => clearInterval(iv);
    } else {
      // Snap to final step (100%) and hold briefly so the user sees it complete
      setLoadingStep(LOADING_TEXTS.length - 1);
      setLoadingText("Building your report…");
      const t = setTimeout(() => setResultsReady(true), 500);
      return () => clearTimeout(t);
    }
  }, [isCoreLoading]);

  // Derive first-tx date early — needed by both riskResult and createdDate/age
  const txnItems: any[] = txnsRes?.data?.items || [];
  const firstTxDateStr: string | null =
    walletCreatedRes?.firstTxDate ??
    txnItems[txnItems.length - 1]?.block_signed_at ??
    null;

  const riskResult = useMemo(() => {
    if (isCoreLoading) return null;
    return computeRiskScore(balancesRes, txnsRes, approvalsRes, firstTxDateStr);
  }, [balancesRes, txnsRes, approvalsRes, isCoreLoading, firstTxDateStr]);

  const allTokens = useMemo(() => {
    if (!multichainRes) return [];
    const tokens: Array<{ chainId: string; chainInfo: typeof CHAINS[0]; token: any }> = [];
    CHAINS.forEach(ci => {
      const chainData = (multichainRes as any)?.[ci.id];
      const items: any[] = chainData?.data?.items || [];
      items.forEach(token => tokens.push({ chainId: ci.id, chainInfo: ci, token }));
    });
    return tokens.sort((a, b) => (b.token.quote || 0) - (a.token.quote || 0));
  }, [multichainRes]);

  const totalValue = useMemo(() =>
    allTokens.reduce((s, { token }) => s + (token.quote || 0), 0), [allTokens]);

  const tokenAllocations = useMemo(() =>
    allTokens.filter(t => t.token.quote > 0).slice(0, 6)
      .map(t => ({
        name: t.token.contract_ticker_symbol || (t.token.contract_address ? t.token.contract_address.slice(0, 5) + '…' : '?'),
        value: t.token.quote,
        token: t.token,
      })),
    [allTokens]);

  const portfolioHistory = useMemo(() => {
    if (!portfolioRes?.data?.items) return [];
    const tl: Record<string, number> = {};
    (portfolioRes.data.items as any[]).forEach(item => {
      (item.holdings || []).forEach((h: any) => {
        const d = new Date(h.timestamp).toISOString().split('T')[0];
        tl[d] = (tl[d] || 0) + (h.close?.quote || 0);
      });
    });
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setDate(sixMonthsAgo.getDate() - 180);
    const cutoff = sixMonthsAgo.toISOString().split('T')[0];
    return Object.entries(tl)
      .filter(([date]) => date >= cutoff)
      .map(([date, value]) => ({ date, value }))
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [portfolioRes]);

  const createdDate = useMemo(() => {
    if (!firstTxDateStr) return 'Unknown';
    const d = new Date(firstTxDateStr);
    if (isNaN(d.getTime())) return 'Unknown';
    return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  }, [firstTxDateStr]);

  const age = useMemo(() => {
    if (!firstTxDateStr) return 'Unknown';
    const d = new Date(firstTxDateStr);
    if (isNaN(d.getTime())) return 'Unknown';
    const days = Math.floor((Date.now() - d.getTime()) / 86400000);
    if (days > 365) return `${Math.floor(days / 365)}y ${Math.floor((days % 365) / 30)}m`;
    if (days > 30) return `${Math.floor(days / 30)}mo`;
    return `${days}d`;
  }, [firstTxDateStr]);

  const tokensWithValue = useMemo(() => allTokens.filter(t => t.token.quote > 0), [allTokens]);
  const displayedTokens = showAllTokens
    ? [...allTokens.filter(t => t.token.quote > 0), ...allTokens.filter(t => !t.token.quote)].slice(0, 200)
    : allTokens.slice(0, 12);

  const copyToClipboard = (text: string) => navigator.clipboard.writeText(text);

  const exportJSON = () => {
    if (!riskResult) return;
    const blob = new Blob([JSON.stringify({
      address, chain, generatedAt: new Date().toISOString(),
      score: riskResult.score, tier: riskResult.tier,
      breakdown: riskResult.breakdown,
      tokens: allTokens.map(t => ({ ...t.token, chain: t.chainId })),
      approvals: approvalsRes?.data?.items,
      transactions: txnItems,
    }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `chainguard-${address.slice(0, 8)}.json`; a.click();
    URL.revokeObjectURL(url);
  };

  const handleNewSearch = () => {
    const t = searchInput.trim();
    if (!t) return;
    navigate(`/wallet/${t}`);
    setSearchInput("");
  };

  const TICKER_ITEMS = [
    { sym: 'ETH',  price: '$3,241', chg: '+2.4%',  up: true },
    { sym: 'BTC',  price: '$67,890', chg: '+1.8%', up: true },
    { sym: 'SOL',  price: '$142.5',  chg: '-0.9%',  up: false },
    { sym: 'BNB',  price: '$612',    chg: '+3.1%',  up: true },
    { sym: 'AVAX', price: '$38.2',   chg: '-1.4%',  up: false },
    { sym: 'MATIC',price: '$0.89',   chg: '+0.6%',  up: true },
    { sym: 'ARB',  price: '$1.24',   chg: '-2.1%',  up: false },
    { sym: 'OP',   price: '$2.87',   chg: '+4.3%',  up: true },
  ];

  return (
    <div className="min-h-[100dvh] w-full text-foreground relative overflow-x-hidden font-sans">
      <CryptoBg />

      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-40 backdrop-blur-md border-b h-16"
        style={{ background: 'rgba(5,5,12,0.92)', borderColor: 'rgba(0,245,255,0.08)' }}>
        {/* Live ticker strip */}
        <div className="overflow-hidden h-6 border-b flex items-center"
          style={{ background: 'rgba(0,245,255,0.03)', borderColor: 'rgba(0,245,255,0.06)' }}>
          <div className="flex items-center shrink-0 px-3 gap-1 border-r h-full"
            style={{ borderColor: 'rgba(0,245,255,0.1)' }}>
            <div className="w-1.5 h-1.5 rounded-full bg-primary data-blink" />
            <span className="text-[9px] font-mono uppercase tracking-widest" style={{ color: 'rgba(0,245,255,0.6)' }}>LIVE</span>
          </div>
          <div className="overflow-hidden flex-1">
            <div className="ticker-track">
              {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, i) => (
                <span key={i} className="inline-flex items-center gap-1.5 px-4 text-[10px] font-mono shrink-0">
                  <span style={{ color: 'rgba(255,255,255,0.5)' }}>{item.sym}</span>
                  <span style={{ color: 'rgba(255,255,255,0.8)' }}>{item.price}</span>
                  <span style={{ color: item.up ? '#00ff88' : '#ff3366' }}>{item.chg}</span>
                  <span style={{ color: 'rgba(255,255,255,0.1)' }}>·</span>
                </span>
              ))}
            </div>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 h-10 flex items-center gap-3">
          <button onClick={() => navigate('/')} className="flex items-center gap-1.5 text-muted-foreground hover:text-foreground transition-colors shrink-0">
            <ArrowLeft className="w-4 h-4" />
            <img src="/logo.png" alt="ChainSight" className="w-5 h-5 rounded-full object-cover" style={{ filter: 'drop-shadow(0 0 6px rgba(0,245,255,0.5))' }} />
            <span className="font-bold tracking-tight gradient-text hidden sm:block text-sm">ChainSight</span>
          </button>
          <ChevronRight className="w-3 h-3 text-white/20 shrink-0" />
          <div className="flex-1 flex gap-2 max-w-xl">
            <div className="relative flex-1">
              <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
              <Input value={searchInput} onChange={e => setSearchInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleNewSearch()}
                placeholder={address}
                className="pl-7 h-8 bg-white/5 border-white/10 font-mono text-xs" />
            </div>
            <Button onClick={handleNewSearch} size="sm" className="h-8 px-4 text-xs bg-primary/20 hover:bg-primary/30 text-primary border border-primary/30">
              Analyze
            </Button>
          </div>
          <div className="ml-auto hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-primary/20 bg-primary/5 shrink-0">
            <div className="w-1.5 h-1.5 rounded-full bg-primary pulse" />
            <span className="text-[10px] font-mono text-primary/80">GoldRush</span>
          </div>
        </div>
      </nav>

      {/* Loading Overlay */}
      <AnimatePresence>
        {!resultsReady && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 0.97 }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center"
            style={{ background: 'radial-gradient(ellipse 100% 80% at 50% 50%, rgba(0,5,15,0.98) 0%, rgba(0,0,8,1) 100%)' }}>
            {/* Grid bg */}
            <div className="absolute inset-0 pointer-events-none" style={{
              backgroundImage: 'linear-gradient(rgba(0,245,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(0,245,255,0.03) 1px, transparent 1px)',
              backgroundSize: '40px 40px',
            }} />
            {/* Logo animation */}
            <div className="w-32 h-32 mb-8 relative flex items-center justify-center">
              {/* Outer spinning ring */}
              <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full animate-spin" style={{ animationDuration: '4s' }}>
                <circle cx="50" cy="50" r="47" fill="none" stroke="rgba(0,245,255,0.15)" strokeWidth="1" strokeDasharray="8 4" />
              </svg>
              {/* Inner spinning ring */}
              <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full animate-spin" style={{ animationDuration: '2s', animationDirection: 'reverse' }}>
                <circle cx="50" cy="50" r="38" fill="none" stroke="rgba(139,92,246,0.25)" strokeWidth="1.5" strokeDasharray="12 6" />
              </svg>
              {/* Logo center */}
              <div className="relative w-16 h-16 rounded-full overflow-hidden flex items-center justify-center"
                style={{ background: 'radial-gradient(circle, rgba(0,245,255,0.1), transparent)', boxShadow: '0 0 30px rgba(0,245,255,0.4), 0 0 60px rgba(0,245,255,0.1)' }}>
                <img src="/logo.png" alt="" className="w-14 h-14 rounded-full object-cover" />
              </div>
            </div>
            <h3 className="text-lg font-mono font-bold tracking-widest mb-1 neon-cyan">{loadingText}</h3>
            <p className="font-mono text-xs text-muted-foreground/60 mb-6 tracking-widest uppercase">{shortAddress(address)}</p>
            <div className="w-72 h-1 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
              <div
                className="h-full rounded-full"
                style={{
                  width: `${LOADING_PROGRESS[loadingStep]}%`,
                  background: 'linear-gradient(90deg, #00f5ff, #8b5cf6)',
                  boxShadow: '0 0 10px rgba(0,245,255,0.5)',
                  transition: 'width 0.8s cubic-bezier(0.4,0,0.2,1)',
                }}
              />
            </div>
            <p className="text-[10px] font-mono mt-2" style={{ color: 'rgba(0,245,255,0.3)' }}>
              {LOADING_PROGRESS[loadingStep]}% · step {loadingStep + 1}/{LOADING_TEXTS.length}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Results */}
      {resultsReady && riskResult && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
          className="max-w-7xl mx-auto px-4 md:px-6 pt-24 pb-24 space-y-6">

          {/* ── Row 1: Wallet Profile + Trust Score ── */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

            {/* Wallet Profile Card */}
            <GlassCard className="lg:col-span-2">
              {/* Top: address + chain badge */}
              <div className="flex flex-wrap justify-between items-start gap-4 mb-5">
                <div>
                  <p className="text-xs font-mono mb-1 uppercase tracking-widest section-header" style={{ color: 'rgba(0,245,255,0.6)' }}>Wallet Profile</p>
                  <div className="flex items-center gap-2 flex-wrap mt-2">
                    <h2 className="text-2xl md:text-3xl font-bold font-mono">{shortAddress(address)}</h2>
                    <button onClick={() => copyToClipboard(address)} className="text-muted-foreground hover:text-primary transition-colors">
                      <Copy className="w-4 h-4" />
                    </button>
                    <a href={explorerUrl(chain, address)} target="_blank" rel="noreferrer"
                      className="text-muted-foreground hover:text-primary transition-colors">
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>
                  <p className="font-mono text-xs text-muted-foreground mt-0.5 break-all">{address}</p>
                </div>
                <div className="flex items-center gap-2">
                  <ChainLogo chain={chainInfo} size={18} />
                  <Badge variant="outline" className="px-3 py-1 bg-white/5 border-white/10 text-xs font-mono">
                    {isSolana ? 'Solana' : 'Multi-Chain EVM'}
                  </Badge>
                </div>
              </div>

              {/* Total Value — prominent, own row */}
              <div className="border-t pt-4 mb-4" style={{ borderColor: 'rgba(0,245,255,0.08)' }}>
                <p className="text-xs font-mono uppercase tracking-widest mb-2" style={{ color: 'rgba(0,245,255,0.5)' }}>Total Portfolio Value</p>
                <p className="text-3xl md:text-4xl font-black leading-none neon-cyan font-mono">
                  {isFetchingMultichain
                    ? <span className="text-muted-foreground text-2xl animate-pulse font-normal">Calculating…</span>
                    : formatUSD(totalValue)}
                </p>
              </div>

              {/* Stats row below value */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 border-t border-white/5 pt-4">
                <div>
                  <p className="text-muted-foreground text-xs font-mono uppercase tracking-wider">Tokens</p>
                  <p className="text-xl font-bold mt-1">
                    {isFetchingMultichain
                      ? <span className="text-muted-foreground text-sm animate-pulse">—</span>
                      : allTokens.length.toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground text-xs font-mono uppercase tracking-wider">Transactions</p>
                  <p className="text-xl font-bold mt-1">{txnItems.length}</p>
                </div>
                <div>
                  <p className="text-muted-foreground text-xs font-mono uppercase tracking-wider">Wallet Age</p>
                  <p className="text-xl font-bold mt-1">{age}</p>
                </div>
                <div>
                  <p className="text-muted-foreground text-xs font-mono uppercase tracking-wider flex items-center gap-1">
                    <Calendar className="w-3 h-3" /> Created
                  </p>
                  <p className="text-sm font-bold mt-1 font-mono text-primary">{createdDate}</p>
                </div>
              </div>
            </GlassCard>

            {/* Trust Score Card */}
            <GlassCard className={`relative overflow-hidden ${riskResult.score >= 65 ? 'glow-green' : riskResult.score >= 45 ? 'glow-amber' : 'glow-red'}`}>
              <div className="absolute top-0 right-0 p-4 opacity-10"><img src="/logo.png" alt="" className="w-32 h-32 rounded-full object-cover" /></div>
              <p className="text-xs font-mono mb-4 uppercase tracking-widest relative z-10 section-header" style={{ color: 'rgba(0,245,255,0.7)' }}>Trust Score</p>
              <div className="flex flex-col items-center relative z-10 pb-2">
                <RiskRing score={riskResult.score} color={riskResult.color} />
                <Badge className="mt-4 text-sm px-4 py-1 font-bold tracking-widest border-0"
                  style={{ backgroundColor: `${riskResult.color}20`, color: riskResult.color }}>
                  {riskResult.tier}
                </Badge>
                <div className="flex gap-3 mt-3 text-xs font-mono">
                  {riskResult.summary.criticalCount > 0 && (
                    <span style={{ color: '#ff3366' }}>{riskResult.summary.criticalCount} critical</span>
                  )}
                  {riskResult.summary.highCount > 0 && (
                    <span style={{ color: '#ff6633' }}>{riskResult.summary.highCount} high</span>
                  )}
                  {riskResult.summary.positiveCount > 0 && (
                    <span style={{ color: '#00ff88' }}>{riskResult.summary.positiveCount} positive</span>
                  )}
                </div>
              </div>
            </GlassCard>
          </div>

          {/* ── Row 2: Risk Analysis + Intelligence Summary ── */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <GlassCard className="lg:col-span-2">
              <div className="flex items-center gap-3 mb-5">
                <AlertOctagon className="w-5 h-5 neon-cyan" />
                <h3 className="text-lg font-bold font-mono uppercase section-header" style={{ color: '#00f5ff' }}>Risk Analysis</h3>
                <span className="text-xs font-mono text-muted-foreground ml-auto px-2 py-0.5 rounded"
                  style={{ background: 'rgba(0,245,255,0.06)', border: '1px solid rgba(0,245,255,0.15)' }}>
                  Score: <span className="text-primary font-bold">{riskResult.score}</span>/100
                </span>
              </div>
              <div className="space-y-2">
                {riskResult.breakdown.length === 0 ? (
                  <div className="p-4 rounded-lg bg-white/5 border border-white/10 text-center font-mono text-sm text-green-400">
                    No risk factors detected — clean wallet.
                  </div>
                ) : riskResult.breakdown.map((item, i) => {
                  const style = SEVERITY_STYLE[item.severity] || SEVERITY_STYLE.low;
                  return (
                    <div key={i} className="flex items-start justify-between p-3 rounded-lg border"
                      style={{ backgroundColor: style.bg, borderColor: `${style.text}25` }}>
                      <div className="flex items-start gap-3 min-w-0">
                        <span style={{ color: style.text }} className="shrink-0 mt-0.5">{style.icon}</span>
                        <div className="min-w-0">
                          <span className="font-mono text-xs text-muted-foreground uppercase tracking-wider">{item.category}</span>
                          <p className="font-mono text-sm mt-0.5 text-foreground">{item.reason}</p>
                        </div>
                      </div>
                      <span className="font-mono font-bold shrink-0 ml-4 text-sm"
                        style={{ color: style.text }}>
                        {item.points > 0 ? '+' : ''}{item.points}
                      </span>
                    </div>
                  );
                })}
              </div>
            </GlassCard>

            <GlassCard className="flex flex-col justify-between">
              <div>
                <h3 className="text-lg font-bold font-mono uppercase mb-4 gradient-text">Intelligence Summary</h3>
                <p className="text-sm text-muted-foreground leading-relaxed font-mono">
                  Wallet <span className="text-foreground">{shortAddress(address)}</span> holds{' '}
                  <span className="text-primary font-bold">{formatUSD(totalValue)}</span> across{' '}
                  <span className="text-foreground">{allTokens.length.toLocaleString()} tokens</span> on{' '}
                  {isSolana ? 'Solana' : `${EVM_CHAINS.length} EVM chains`}. First activity{' '}
                  <span className="text-foreground">{createdDate}</span> ({age} ago).
                </p>
                <p className="text-sm text-muted-foreground leading-relaxed font-mono mt-3">
                  Trust classification:{' '}
                  <strong style={{ color: riskResult.color }}>{riskResult.tier}</strong>{' '}
                  with {riskResult.summary.positiveCount} positive signal{riskResult.summary.positiveCount !== 1 ? 's' : ''} and{' '}
                  {riskResult.summary.criticalCount + riskResult.summary.highCount} high-severity risk{riskResult.summary.criticalCount + riskResult.summary.highCount !== 1 ? 's' : ''}.
                </p>
              </div>
              <Button onClick={exportJSON} className="w-full mt-6 bg-white/10 hover:bg-white/20 text-foreground border border-white/10 font-mono">
                <Download className="w-4 h-4 mr-2" /> EXPORT JSON REPORT
              </Button>
            </GlassCard>
          </div>

          {/* ── Row 3: All Tokens ── */}
          <GlassCard>
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-3">
                <Wallet className="w-5 h-5 neon-cyan" />
                <h3 className="text-lg font-bold font-mono uppercase section-header" style={{ color: '#00f5ff' }}>All Tokens</h3>
                {isFetchingMultichain && <div className="w-4 h-4 border border-primary/40 border-t-primary rounded-full animate-spin" />}
                {!isFetchingMultichain && allTokens.length > 0 && (
                  <span className="text-xs font-mono text-muted-foreground">
                    {tokensWithValue.length} with value · {allTokens.length.toLocaleString()} total
                  </span>
                )}
              </div>
              {allTokens.length > 12 && (
                <button onClick={() => setShowAllTokens(v => !v)}
                  className="text-xs font-mono text-primary hover:text-primary/80 border border-primary/20 px-2 py-1 rounded transition-colors">
                  {showAllTokens ? 'Collapse' : `Show top ${Math.min(200, allTokens.length)}`}
                </button>
              )}
            </div>
            {isFetchingMultichain ? (
              <div className="flex flex-col gap-2 py-4">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="h-10 rounded bg-white/5 animate-pulse" style={{ opacity: 1 - i * 0.15 }} />
                ))}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm font-mono">
                  <thead>
                    <tr className="border-b border-white/10 text-muted-foreground">
                      <th className="text-left py-2 font-normal">Asset</th>
                      <th className="text-left py-2 font-normal hidden md:table-cell">Chain</th>
                      <th className="text-right py-2 font-normal">Balance</th>
                      <th className="text-right py-2 font-normal hidden sm:table-cell">Price</th>
                      <th className="text-right py-2 font-normal">Value</th>
                    </tr>
                  </thead>
                  <tbody>
                    {displayedTokens.length === 0 ? (
                      <tr><td colSpan={5} className="text-center py-8 text-muted-foreground">No tokens found</td></tr>
                    ) : displayedTokens.map(({ chainId, chainInfo: ci, token }, i) => {
                      const dec = token.contract_decimals ?? 18;
                      const bal = Number(token.balance) / (10 ** dec);
                      return (
                        <tr
                          key={`${chainId}-${i}`}
                          className="border-b border-white/5 hover:bg-white/8 transition-colors cursor-pointer group"
                          onClick={() => setSelectedToken({ token, chainId, chainInfo: ci, portfolioTotal: totalValue })}
                        >
                          <td className="py-2.5">
                            <div className="flex items-center gap-2">
                              <TokenLogo token={token} chainId={chainId} chainInfo={ci} size={26} />
                              <div>
                                <div className="font-medium group-hover:text-primary transition-colors">
                                  {token.contract_ticker_symbol
                                    || (token.contract_address ? token.contract_address.slice(0, 6) + '…' : '?')}
                                </div>
                                <div className="text-xs text-muted-foreground hidden md:block">
                                  {token.contract_name
                                    || (token.contract_address ? token.contract_address.slice(0, 14) + '…' : '')}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="py-2.5 hidden md:table-cell">
                            <div className="flex items-center gap-1.5">
                              <ChainLogo chain={ci} size={14} />
                              <span className="text-xs text-muted-foreground">{ci.name}</span>
                            </div>
                          </td>
                          <td className="text-right py-2.5 text-xs">
                            {bal.toLocaleString(undefined, { maximumFractionDigits: 4 })}
                          </td>
                          <td className="text-right py-2.5 hidden sm:table-cell">{formatUSD(token.quote_rate)}</td>
                          <td className="text-right py-2.5 text-primary font-medium">{formatUSD(token.quote)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                {!showAllTokens && allTokens.length > 12 && (
                  <div className="text-center mt-3 border-t border-white/5 pt-3">
                    <button onClick={() => setShowAllTokens(true)}
                      className="text-xs font-mono text-primary/70 hover:text-primary transition-colors">
                      + {allTokens.length - 12} more tokens (sorted by value)
                    </button>
                  </div>
                )}
                {showAllTokens && allTokens.length > 200 && (
                  <div className="text-center mt-3 border-t border-white/5 pt-3">
                    <span className="text-xs font-mono text-muted-foreground">
                      Showing top 200 of {allTokens.length} · Export JSON for full list
                    </span>
                  </div>
                )}
              </div>
            )}
          </GlassCard>

          {/* ── Row 4: Portfolio History + Allocation ── */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <GlassCard>
              <div className="flex items-center gap-3 mb-3">
                <TrendingUp className="w-5 h-5 neon-cyan" />
                <h3 className="text-lg font-bold font-mono uppercase section-header" style={{ color: '#00f5ff' }}>Portfolio History</h3>
                {isFetchingPortfolio && <div className="w-4 h-4 border border-primary/40 border-t-primary rounded-full animate-spin" />}
                {!isFetchingPortfolio && portfolioHistory.length > 0 && (
                  <span className="text-xs font-mono text-muted-foreground ml-auto hidden sm:block">
                    Last 6 Months
                  </span>
                )}
              </div>
              {!isFetchingPortfolio && portfolioHistory.length > 0 && (
                <div className="flex items-center gap-1.5 mb-3">
                  <MoveHorizontal className="w-3 h-3 text-muted-foreground/40" />
                  <span className="text-xs font-mono text-muted-foreground/40">Scroll to explore history</span>
                </div>
              )}
              <div className="h-[220px] w-full">
                {isFetchingPortfolio ? (
                  <div className="w-full h-full flex flex-col items-center justify-center gap-3 border border-white/5 rounded-lg border-dashed">
                    <div className="w-5 h-5 border-2 border-primary/40 border-t-primary rounded-full animate-spin" />
                    <span className="text-xs font-mono text-muted-foreground">Loading portfolio history…</span>
                  </div>
                ) : portfolioHistory.length > 0 ? (
                  <div
                    className="overflow-x-auto h-full"
                    style={{ cursor: 'grab', WebkitOverflowScrolling: 'touch' }}
                    onMouseDown={e => { (e.currentTarget as HTMLElement).style.cursor = 'grabbing'; }}
                    onMouseUp={e => { (e.currentTarget as HTMLElement).style.cursor = 'grab'; }}
                  >
                    {(() => {
                      const PX_PER_POINT = 28;
                      const MIN_W = 600;
                      const chartW = Math.max(MIN_W, portfolioHistory.length * PX_PER_POINT);
                      return (
                        <AreaChart width={chartW} height={215} data={portfolioHistory}
                          margin={{ top: 5, right: 16, bottom: 5, left: 5 }}>
                          <defs>
                            <linearGradient id="cgHist" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                              <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                            </linearGradient>
                          </defs>
                          <XAxis dataKey="date"
                            tick={{ fontSize: 9, fill: '#64748b', fontFamily: 'monospace' }}
                            tickFormatter={(d) => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                            interval={Math.floor(portfolioHistory.length / 10)}
                            tickLine={false} axisLine={false}
                          />
                          <YAxis hide domain={['dataMin * 0.97', 'dataMax * 1.03']} />
                          <RechartsTooltip
                            contentStyle={{ backgroundColor: '#0f0f1a', borderColor: 'rgba(0,245,255,0.2)', borderRadius: '8px', color: '#e2e8f0', fontFamily: 'monospace', fontSize: 12 }}
                            formatter={(v: number) => [formatUSD(v), 'Portfolio']}
                            labelFormatter={(l) => new Date(l).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                          />
                          <Area type="monotone" dataKey="value" stroke="hsl(var(--primary))" strokeWidth={2}
                            fillOpacity={1} fill="url(#cgHist)" dot={false} activeDot={{ r: 4, fill: 'hsl(var(--primary))' }} />
                        </AreaChart>
                      );
                    })()}
                  </div>
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center gap-2 border border-white/5 rounded-lg border-dashed text-center px-6">
                    <TrendingDown className="w-8 h-8 text-muted-foreground/40" />
                    <span className="text-muted-foreground font-mono text-sm">Portfolio history unavailable</span>
                    <span className="text-muted-foreground/50 font-mono text-xs">GoldRush API timed out for this wallet</span>
                  </div>
                )}
              </div>
            </GlassCard>

            <GlassCard>
              <div className="flex items-center gap-3 mb-5">
                <Activity className="w-5 h-5 neon-purple" />
                <h3 className="text-lg font-bold font-mono uppercase section-header" style={{ color: '#8b5cf6' }}>Allocation</h3>
              </div>
              {tokenAllocations.length > 0 ? (
                <div className="flex items-center gap-6">
                  <div className="w-[140px] h-[140px] shrink-0">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={tokenAllocations} cx="50%" cy="50%" innerRadius={40} outerRadius={65}
                          dataKey="value" paddingAngle={3}>
                          {tokenAllocations.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                        </Pie>
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="space-y-2 flex-1 min-w-0">
                    {tokenAllocations.map((t, i) => (
                      <div key={i} className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <div className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }} />
                          <span className="font-mono text-sm truncate">{t.name}</span>
                        </div>
                        <span className="font-mono text-xs text-muted-foreground shrink-0">
                          {totalValue > 0 ? `${((t.value / totalValue) * 100).toFixed(1)}%` : '—'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="h-[140px] flex items-center justify-center text-muted-foreground font-mono text-sm">
                  {isFetchingMultichain
                    ? <div className="w-5 h-5 border-2 border-primary/40 border-t-primary rounded-full animate-spin" />
                    : 'No allocation data'}
                </div>
              )}
            </GlassCard>
          </div>

          {/* ── Row 5: Approvals + Transactions ── */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Token Approvals */}
            {!isSolana && (
              <GlassCard>
                <div className="flex items-center gap-3 mb-5">
                  <Lock className="w-5 h-5 neon-cyan" />
                  <h3 className="text-lg font-bold font-mono uppercase section-header" style={{ color: '#00f5ff' }}>Token Approvals</h3>
                  {(approvalsRes?.data?.items as any[])?.length > 0 && (
                    <span className="text-xs font-mono text-muted-foreground">{(approvalsRes?.data?.items as any[]).length} active</span>
                  )}
                </div>
                <div className="overflow-y-auto max-h-[260px]">
                  <table className="w-full text-sm font-mono">
                    <thead className="sticky top-0 bg-[#0f0f1a]">
                      <tr className="border-b border-white/10 text-muted-foreground">
                        <th className="text-left py-2 font-normal">Token</th>
                        <th className="text-left py-2 font-normal">Spender</th>
                        <th className="text-right py-2 font-normal">Risk</th>
                      </tr>
                    </thead>
                    <tbody>
                      {!(approvalsRes?.data?.items as any[])?.length ? (
                        <tr><td colSpan={3} className="text-center py-8 text-muted-foreground text-sm">No active approvals</td></tr>
                      ) : (approvalsRes?.data?.items as any[]).slice(0, 15).map((a, i) => {
                        const unlimited = a.allowance === MAX_UINT;
                        return (
                          <tr key={i} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                            <td className="py-2">{a.contract_ticker_symbol || shortAddress(a.token_address)}</td>
                            <td className="py-2 text-muted-foreground">{shortAddress(a.spender_address)}</td>
                            <td className="text-right py-2">
                              <Badge className="text-xs border-0"
                                style={unlimited ? { backgroundColor: '#ff336620', color: '#ff3366' } : { backgroundColor: '#00ff8820', color: '#00ff88' }}>
                                {unlimited ? 'UNLIMITED' : 'LIMITED'}
                              </Badge>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </GlassCard>
            )}

            {/* Recent Transactions */}
            <GlassCard className={isSolana ? 'lg:col-span-2' : ''}>
              <div className="flex items-center gap-3 mb-5">
                <History className="w-5 h-5 neon-cyan" />
                <h3 className="text-lg font-bold font-mono uppercase section-header" style={{ color: '#00f5ff' }}>Recent Transactions</h3>
                {txnItems.length > 0 && <span className="text-xs font-mono text-muted-foreground">Recent 30</span>}
              </div>
              <div className="overflow-y-auto max-h-[280px]">
                <table className="w-full text-sm font-mono">
                  <thead className="sticky top-0 bg-[#0f0f1a]">
                    <tr className="border-b border-white/10 text-muted-foreground">
                      <th className="text-left py-2 font-normal">Type</th>
                      <th className="text-left py-2 font-normal hidden md:table-cell">Date</th>
                      <th className="text-center py-2 font-normal">Status</th>
                      <th className="text-right py-2 font-normal">Link</th>
                    </tr>
                  </thead>
                  <tbody>
                    {!txnItems.length ? (
                      <tr><td colSpan={4} className="text-center py-8 text-muted-foreground">No transactions found</td></tr>
                    ) : txnItems.slice(0, 30).map((tx, i) => {
                      const { label, color } = classifyTx(tx, address);
                      return (
                        <tr key={i} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                          <td className="py-2.5">
                            <span className="px-2 py-0.5 rounded text-xs font-bold"
                              style={{ backgroundColor: `${color}15`, color }}>
                              {label}
                            </span>
                          </td>
                          <td className="py-2.5 text-muted-foreground hidden md:table-cell">{formatDate(tx.block_signed_at)}</td>
                          <td className="text-center py-2.5">
                            {tx.successful
                              ? <span className="inline-block w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_#00ff88]" />
                              : <span className="inline-block w-2 h-2 rounded-full bg-destructive shadow-[0_0_8px_#ff3366]" />}
                          </td>
                          <td className="text-right py-2.5">
                            <a href={explorerUrl(chain, tx.tx_hash)} target="_blank" rel="noreferrer"
                              className="text-primary hover:text-primary/80 inline-flex items-center">
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              {txnItems.length > 0 && (
                <div className="mt-3 pt-3 border-t border-white/5 flex justify-center">
                  <a
                    href={addressExplorerUrl(chain, address)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 text-xs font-mono px-4 py-2 rounded-lg border transition-all hover:bg-white/5"
                    style={{ color: '#00f5ff', borderColor: 'rgba(0,245,255,0.2)' }}
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    View all transactions on Explorer
                  </a>
                </div>
              )}
            </GlassCard>
          </div>

          {/* ── Row 6: Cross-Chain Footprint ── */}
          {!isSolana && (
            <div>
              <div className="flex items-center gap-3 mb-5 mt-4">
                <Layers className="w-5 h-5 neon-purple" />
                <h3 className="text-2xl font-bold font-mono uppercase tracking-tight section-header" style={{ color: '#8b5cf6' }}>Cross-Chain Footprint</h3>
                {isFetchingMultichain
                  ? <div className="w-4 h-4 border border-primary/40 border-t-primary rounded-full animate-spin" />
                  : <span className="text-xs font-mono px-2 py-0.5 rounded-full border" style={{ color: 'rgba(139,92,246,0.8)', borderColor: 'rgba(139,92,246,0.2)', background: 'rgba(139,92,246,0.05)' }}>
                      {EVM_CHAINS.length} chains scanned
                    </span>
                }
              </div>

              {/* Active chains — displayed prominently */}
              {(() => {
                const evmChains = CHAINS.filter(c => c.id !== 'solana-mainnet');
                const active = evmChains.filter(c => {
                  const items: any[] = (multichainRes as any)?.[c.id]?.data?.items || [];
                  return !isFetchingMultichain && items.some((t: any) => (t.quote || 0) > 0);
                });
                const inactive = evmChains.filter(c => !active.includes(c));

                return (
                  <>
                    {active.length === 0 && !isFetchingMultichain && (
                      <p className="text-muted-foreground font-mono text-sm mb-4">No non-zero balances found across any EVM chain.</p>
                    )}

                    {/* Active chains grid */}
                    {(active.length > 0 || isFetchingMultichain) && (
                      <>
                        {active.length > 0 && (
                          <p className="text-xs font-mono mb-3" style={{ color: 'rgba(0,245,255,0.5)' }}>
                            Active on {active.length} chain{active.length !== 1 ? 's' : ''}
                          </p>
                        )}
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 mb-4">
                          {(active.length > 0 ? active : evmChains.slice(0, 8)).map(c => {
                            const items: any[] = (multichainRes as any)?.[c.id]?.data?.items || [];
                            const value = items.reduce((s: number, t: any) => s + (t.quote || 0), 0);
                            const tokenCount = items.filter((t: any) => (t.quote || 0) > 0).length;
                            return (
                              <motion.div key={c.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                                className="p-3 rounded-xl border transition-all"
                                style={{ background: 'rgba(0,245,255,0.03)', borderColor: 'rgba(0,245,255,0.2)' }}>
                                <div className="flex items-center justify-between mb-2">
                                  <ChainLogo chain={c} size={22} />
                                  {isFetchingMultichain
                                    ? <div className="w-3 h-3 border border-primary/30 border-t-primary rounded-full animate-spin" />
                                    : <span className="w-2 h-2 rounded-full" style={{ background: '#00f5ff', boxShadow: '0 0 6px #00f5ff' }} />
                                  }
                                </div>
                                <p className="font-mono font-bold text-sm truncate">{c.name}</p>
                                <p className="text-xs font-mono mt-0.5 neon-cyan">{isFetchingMultichain ? '—' : formatUSD(value)}</p>
                                {!isFetchingMultichain && tokenCount > 0 && (
                                  <p className="text-[10px] font-mono mt-0.5 text-muted-foreground">{tokenCount} token{tokenCount !== 1 ? 's' : ''}</p>
                                )}
                              </motion.div>
                            );
                          })}
                        </div>
                      </>
                    )}

                    {/* Inactive chains — collapsed by default */}
                    {!isFetchingMultichain && inactive.length > 0 && (
                      <div>
                        <button
                          onClick={() => setShowEmptyChains(s => !s)}
                          className="flex items-center gap-2 text-xs font-mono text-muted-foreground hover:text-foreground transition-colors mb-3"
                        >
                          <span className={`transition-transform inline-block ${showEmptyChains ? 'rotate-90' : ''}`}>▶</span>
                          {showEmptyChains ? 'Hide' : 'Show'} {inactive.length} chains with no activity
                        </button>
                        {showEmptyChains && (
                          <div className="grid grid-cols-3 md:grid-cols-5 lg:grid-cols-7 xl:grid-cols-9 gap-2">
                            {inactive.map(c => (
                              <div key={c.id} className="p-2 rounded-lg border flex flex-col items-center gap-1 opacity-35"
                                style={{ borderColor: 'rgba(255,255,255,0.06)', background: 'transparent' }}>
                                <ChainLogo chain={c} size={18} />
                                <p className="font-mono text-[10px] text-center leading-tight truncate w-full text-center">{c.name}</p>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </>
                );
              })()}
            </div>
          )}

        </motion.div>
      )}

      {/* Token Detail Modal */}
      {selectedToken && (
        <TokenDetailModal sel={selectedToken} onClose={() => setSelectedToken(null)} />
      )}

      {/* Footer */}
      <footer className="border-t border-white/10 bg-background/50 py-8 mt-12">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <img src="/logo.png" alt="ChainSight" className="w-4 h-4 rounded-full object-cover opacity-50" />
            <span className="font-mono text-sm text-muted-foreground">© 2025 ChainSight Intelligence</span>
          </div>
          <span className="font-mono text-xs text-muted-foreground">Powered by GoldRush (Covalent) API</span>
        </div>
      </footer>
    </div>
  );
}

const MAX_UINT = "115792089237316195423570985008687907853269984665640564039457584007913129639935";
