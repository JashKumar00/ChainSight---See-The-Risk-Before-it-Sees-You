import React, { useState } from 'react';
import { useLocation } from 'wouter';
import { motion } from 'framer-motion';
import { Shield, Search, Activity, Layers, Globe, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import ThreeGlobe from '@/components/ThreeGlobe';
import { detectChain, isSolanaAddress } from '@/utils/chains';

const EXAMPLES = [
  {
    label: "Vitalik (ETH)",
    address: "0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045",
    tag: "EVM",
    emoji: "⟠",
    color: "#627EEA",
  },
  {
    label: "Binance Hot Wallet",
    address: "0xBE0eB53F46cd790Cd13851d5EFf43D12404d33E8",
    tag: "EVM",
    emoji: "⟠",
    color: "#F3BA2F",
  },
];

export default function HomePage() {
  const [address, setAddress] = useState("");
  const [, navigate] = useLocation();

  const handleAnalyze = () => {
    const trimmed = address.trim();
    if (!trimmed) return;
    navigate(`/wallet/${trimmed}`);
  };

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleAnalyze();
  };

  const handleExample = (addr: string) => {
    navigate(`/wallet/${addr}`);
  };

  const isSolana = isSolanaAddress(address.trim());
  const isEVM = address.trim().startsWith("0x") && address.trim().length === 42;
  const isValid = isSolana || isEVM;

  return (
    <div className="min-h-[100dvh] w-full text-foreground relative overflow-x-hidden font-sans">

      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-40 bg-background/80 backdrop-blur-md border-b border-white/5 h-16">
        <div className="max-w-7xl mx-auto px-6 h-full flex items-center justify-between">
          <div className="flex items-center gap-2">
            <img src="/logo.png" alt="ChainSight" className="w-8 h-8 rounded-full object-cover" style={{ filter: 'drop-shadow(0 0 8px rgba(0,245,255,0.5))' }} />
            <span className="text-xl font-bold tracking-tight gradient-text">ChainSight</span>
          </div>
          <div className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-full border border-primary/30 bg-primary/5">
            <div className="w-2 h-2 rounded-full bg-primary pulse" />
            <span className="text-xs font-mono text-primary/90">Powered by GoldRush</span>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative w-full min-h-[100dvh] flex items-center justify-center pt-16">
        <ThreeGlobe />
        <div className="relative z-10 max-w-4xl mx-auto px-6 text-center w-full">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-primary/30 bg-primary/5 mb-8 text-xs font-mono text-primary/80 uppercase tracking-widest"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-primary pulse" />
            39+ Chains · Live On-Chain Data
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-5xl md:text-8xl font-black tracking-tighter gradient-text mb-4 leading-none"
          >
            CHAINSIGHT
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.8 }}
            className="text-lg md:text-xl text-muted-foreground font-mono mb-12"
          >
            On-Chain Trust Intelligence. Know Any Wallet Before You Trust It.
          </motion.p>

          {/* Search */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.6 }}
            className="glass-card p-2 md:p-3 flex flex-col md:flex-row gap-3 max-w-3xl mx-auto mb-4"
          >
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                onKeyDown={handleKey}
                placeholder="Paste EVM (0x…) or Solana wallet address…"
                className="pl-10 h-12 bg-background border-white/10 font-mono text-sm"
              />
              {address.trim() && (
                <div className="absolute right-3 top-1/2 -translate-y-1/2">
                  {isSolana ? (
                    <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-[#9945FF]/20 text-[#9945FF] border border-[#9945FF]/30">SOL</span>
                  ) : isEVM ? (
                    <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-primary/20 text-primary border border-primary/30">EVM</span>
                  ) : (
                    <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-destructive/20 text-destructive border border-destructive/30">Invalid</span>
                  )}
                </div>
              )}
            </div>
            <Button
              onClick={handleAnalyze}
              disabled={!isValid}
              className="h-12 px-8 font-bold tracking-wide bg-gradient-to-r from-primary to-secondary hover:opacity-90 text-primary-foreground border-0 transition-all shadow-[0_0_20px_rgba(0,245,255,0.3)] hover:shadow-[0_0_30px_rgba(0,245,255,0.5)] flex items-center gap-2"
            >
              ANALYZE <ArrowRight className="w-4 h-4" />
            </Button>
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.65 }}
            className="text-xs text-muted-foreground font-mono mb-8"
          >
            Supports 38 EVM chains (Ethereum, Base, Arbitrum, Optimism, BNB, Polygon, Avalanche, Sonic, zkSync, Linea, Blast, Scroll, Mantle + more) and Solana
          </motion.p>

          {/* Example Wallets */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="flex flex-wrap justify-center gap-3 mb-12"
          >
            {EXAMPLES.map((ex) => (
              <button
                key={ex.address}
                onClick={() => handleExample(ex.address)}
                className="px-4 py-2 rounded-full border border-white/10 bg-white/5 hover:bg-white/10 transition-colors text-sm font-mono flex items-center gap-2"
              >
                <span style={{ color: ex.color }}>{ex.emoji}</span>
                <span>{ex.label}</span>
                <span
                  className="text-xs px-1.5 py-0.5 rounded-sm"
                  style={{ backgroundColor: `${ex.color}20`, color: ex.color }}
                >
                  {ex.tag}
                </span>
              </button>
            ))}
          </motion.div>

          <div className="flex justify-center gap-8 text-sm text-muted-foreground font-mono">
            <span className="flex items-center gap-2"><Globe className="w-4 h-4" /> 39+ chains</span>
            <span className="flex items-center gap-2"><Activity className="w-4 h-4" /> Live data</span>
            <span className="flex items-center gap-2"><Layers className="w-4 h-4" /> GoldRush powered</span>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 bg-background/50 py-8">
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
