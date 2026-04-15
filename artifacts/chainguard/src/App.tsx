import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import HomePage from "@/pages/HomePage";
import WalletPage from "@/pages/WalletPage";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Copy, Check, Heart } from "lucide-react";

const EVM_ADDR  = "0x44b3A9D938fbA6f0E4D545e1FC35dF3767d46eF4";
const SOL_ADDR  = "FifvwoGhAtiNgJFjd86JHBVWZhQVwBC3W2rvMfVr53U7";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

function AddressCopy({ addr, accent }: { addr: string; accent: string }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(addr).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };
  return (
    <button
      onClick={copy}
      title="Click to copy"
      className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl transition-all duration-200 group"
      style={{
        background: 'rgba(255,255,255,0.04)',
        border: `1px solid ${accent}33`,
      }}
    >
      <code className="text-xs font-mono flex-1 min-w-0 truncate text-left" style={{ color: accent }}>
        {addr}
      </code>
      <span className="shrink-0 transition-colors" style={{ color: copied ? '#00ff88' : accent }}>
        {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
      </span>
    </button>
  );
}

function DonateCard({
  label, accent, addr, qr, icons,
}: {
  label: string;
  accent: string;
  addr: string;
  qr: string;
  icons: React.ReactNode;
}) {
  return (
    <div
      className="flex-1 min-w-0 rounded-2xl p-5 flex flex-col gap-4 transition-all duration-300"
      style={{
        background: 'rgba(10,10,20,0.85)',
        border: `1px solid ${accent}44`,
        boxShadow: `0 0 24px ${accent}22, 0 0 48px ${accent}11, inset 0 1px 0 ${accent}22`,
      }}
    >
      {/* Chain icons / label */}
      <div className="flex items-center gap-2 flex-wrap">
        {icons}
        <span className="text-xs font-mono font-bold tracking-widest uppercase" style={{ color: accent }}>
          {label}
        </span>
      </div>

      {/* QR code */}
      <div className="flex justify-center">
        <div
          className="rounded-xl p-2"
          style={{
            background: '#fff',
            boxShadow: `0 0 20px ${accent}55`,
          }}
        >
          <img src={qr} alt={`${label} QR`} className="w-36 h-36 object-contain" />
        </div>
      </div>

      {/* Address — click to copy */}
      <div className="space-y-1.5">
        <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider">
          Click address to copy
        </p>
        <AddressCopy addr={addr} accent={accent} />
      </div>
    </div>
  );
}

function DonateModal({ onClose }: { onClose: () => void }) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [onClose]);

  const evmIcons = (
    <>
      {[
        { sym: 'ETH', color: '#627EEA' },
        { sym: 'BNB', color: '#F3BA2F' },
        { sym: 'MATIC', color: '#8247E5' },
        { sym: 'ARB', color: '#12AAFF' },
        { sym: 'OP', color: '#FF0420' },
        { sym: 'AVAX', color: '#E84142' },
      ].map(({ sym, color }) => (
        <span
          key={sym}
          className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded"
          style={{ background: `${color}22`, color, border: `1px solid ${color}44` }}
        >
          {sym}
        </span>
      ))}
    </>
  );

  const solIcon = (
    <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded"
      style={{ background: '#9945FF22', color: '#9945FF', border: '1px solid #9945FF44' }}>
      SOL
    </span>
  );

  return (
    <AnimatePresence>
      <motion.div
        key="donate-overlay"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="fixed inset-0 z-[9998] flex items-center justify-center p-4"
        style={{ backgroundColor: 'rgba(0,0,0,0.82)', backdropFilter: 'blur(12px)' }}
        onClick={onClose}
      >
        <motion.div
          key="donate-panel"
          initial={{ opacity: 0, scale: 0.92, y: 24 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.92, y: 24 }}
          transition={{ type: 'spring', stiffness: 300, damping: 28 }}
          className="w-full max-w-2xl rounded-2xl p-6 relative overflow-hidden"
          style={{
            background: 'rgba(10,10,20,0.95)',
            border: '1px solid rgba(0,245,255,0.2)',
            boxShadow: '0 0 60px rgba(0,245,255,0.08), 0 0 120px rgba(139,92,246,0.06)',
            maxHeight: '92vh',
            overflowY: 'auto',
          }}
          onClick={e => e.stopPropagation()}
        >
          {/* Close */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-muted-foreground hover:text-foreground transition-colors p-1.5 rounded-lg hover:bg-white/10 z-10"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Title */}
          <div className="text-center mb-6">
            <h2
              className="text-2xl font-bold font-mono mb-1"
              style={{
                background: 'linear-gradient(90deg, #8b5cf6, #00f5ff)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              SUPPORT THE PROJECT
            </h2>
            <p className="text-sm text-muted-foreground font-mono">
              Every contribution keeps ChainSight alive — scan QR or click address to copy
            </p>
          </div>

          {/* Cards */}
          <div className="flex flex-col sm:flex-row gap-4">
            <DonateCard
              label="EVM Compatible Chains"
              accent="#7c5fff"
              addr={EVM_ADDR}
              qr={`${BASE}/qr-evm.png`}
              icons={evmIcons}
            />
            <DonateCard
              label="Solana Chain"
              accent="#00f5d4"
              addr={SOL_ADDR}
              qr={`${BASE}/qr-sol.png`}
              icons={solIcon}
            />
          </div>

          {/* Note */}
          <p className="text-center text-xs text-muted-foreground/60 font-mono mt-5">
            Send any amount on the correct chain. Thank you for supporting open-source crypto tools. ❤️
          </p>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

function DonateButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      {/* Floating button */}
      <motion.button
        onClick={() => setOpen(true)}
        whileHover={{ scale: 1.07 }}
        whileTap={{ scale: 0.96 }}
        className="fixed z-[9997] flex items-center gap-2 px-4 py-2.5 rounded-full font-mono text-xs font-bold"
        style={{
          bottom: 24,
          right: 24,
          background: 'rgba(10,10,20,0.90)',
          border: '1px solid rgba(139,92,246,0.6)',
          color: '#c4b5fd',
          boxShadow: '0 0 18px rgba(139,92,246,0.35), 0 0 36px rgba(0,245,255,0.12)',
          backdropFilter: 'blur(12px)',
          animation: 'donate-pulse 3s ease-in-out infinite',
        }}
      >
        <Heart className="w-3.5 h-3.5 text-pink-400 fill-pink-400" />
        DONATE
      </motion.button>

      <style>{`
        @keyframes donate-pulse {
          0%, 100% { box-shadow: 0 0 18px rgba(139,92,246,0.35), 0 0 36px rgba(0,245,255,0.12); }
          50%       { box-shadow: 0 0 28px rgba(139,92,246,0.6),  0 0 56px rgba(0,245,255,0.22), 0 0 72px rgba(139,92,246,0.15); }
        }
      `}</style>

      {open && <DonateModal onClose={() => setOpen(false)} />}
    </>
  );
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      gcTime: 15 * 60 * 1000,
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      retry: 1,
    },
  },
});

function Router() {
  return (
    <Switch>
      <Route path="/" component={HomePage} />
      <Route path="/wallet/:address" component={WalletPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
        <DonateButton />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
