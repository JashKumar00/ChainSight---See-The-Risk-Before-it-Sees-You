import { useMemo } from 'react'

const HEX_SYMBOLS = ['⬡', '◈', '⌬', '◇', '⬢', '◉', '⬟', '◆']
const CRYPTO_CHARS = ['0x', 'Ξ', '₿', '◎', '⟠', '▲', '✦', '⬡']

export default function CryptoBg() {
  const floaters = useMemo(() => Array.from({ length: 18 }, (_, i) => ({
    id: i,
    x: 4 + Math.random() * 92,
    y: 4 + Math.random() * 92,
    symbol: i % 2 === 0 ? HEX_SYMBOLS[i % HEX_SYMBOLS.length] : CRYPTO_CHARS[i % CRYPTO_CHARS.length],
    delay: Math.random() * 8,
    dur: 8 + Math.random() * 10,
    size: 10 + Math.random() * 14,
    cyan: Math.random() > 0.5,
    dx: (Math.random() - 0.5) * 30,
    dy: (Math.random() - 0.5) * 30,
  })), [])

  const gridLines = useMemo(() => ({
    horizontal: Array.from({ length: 20 }, (_, i) => i * 5),
    vertical: Array.from({ length: 20 }, (_, i) => i * 5),
  }), [])

  return (
    <>
      <style>{`
        @keyframes crypto-float {
          0%, 100% { transform: translate(0,0) rotate(0deg); opacity: var(--op); }
          33% { transform: translate(var(--dx),var(--dy)) rotate(120deg); opacity: calc(var(--op)*0.4); }
          66% { transform: translate(calc(var(--dx)*-0.5),var(--dy)) rotate(240deg); opacity: calc(var(--op)*0.7); }
        }
        @keyframes scan-x {
          0% { left: -100%; }
          100% { left: 200%; }
        }
        @keyframes corner-pulse {
          0%, 100% { opacity: 0.4; }
          50% { opacity: 0.9; }
        }
        .cb-floater {
          position: absolute;
          pointer-events: none;
          font-family: 'JetBrains Mono', monospace;
          animation: crypto-float var(--dur) ease-in-out infinite;
          animation-delay: calc(var(--delay) * -1s);
          user-select: none;
        }
        .cb-scanline {
          position: absolute;
          top: 0; left: -100%;
          width: 40%;
          height: 100%;
          background: linear-gradient(90deg, transparent, rgba(0,245,255,0.02) 50%, transparent);
          animation: scan-x 8s linear infinite;
          pointer-events: none;
        }
        .cb-scanline2 {
          position: absolute;
          top: 0; left: -100%;
          width: 25%;
          height: 100%;
          background: linear-gradient(90deg, transparent, rgba(139,92,246,0.015) 50%, transparent);
          animation: scan-x 14s linear infinite 4s;
          pointer-events: none;
        }
        .cb-corner {
          position: absolute;
          width: 16px; height: 16px;
          animation: corner-pulse 2s ease-in-out infinite;
          pointer-events: none;
        }
        .cb-corner-tl { top: 24px; left: 0; border-top: 1.5px solid rgba(0,245,255,0.5); border-left: 1.5px solid rgba(0,245,255,0.5); }
        .cb-corner-tr { top: 24px; right: 0; border-top: 1.5px solid rgba(0,245,255,0.5); border-right: 1.5px solid rgba(0,245,255,0.5); animation-delay: 0.5s; }
        .cb-corner-bl { bottom: 0; left: 0; border-bottom: 1.5px solid rgba(0,245,255,0.3); border-left: 1.5px solid rgba(0,245,255,0.3); animation-delay: 1s; }
        .cb-corner-br { bottom: 0; right: 0; border-bottom: 1.5px solid rgba(0,245,255,0.3); border-right: 1.5px solid rgba(0,245,255,0.3); animation-delay: 1.5s; }
      `}</style>

      {/* Grid overlay */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          zIndex: 0,
          backgroundImage: `
            linear-gradient(rgba(0,245,255,0.025) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0,245,255,0.025) 1px, transparent 1px)
          `,
          backgroundSize: '60px 60px',
        }}
      />

      {/* Radial vignette */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          zIndex: 0,
          background: 'radial-gradient(ellipse 80% 70% at 50% 50%, transparent 30%, rgba(5,5,12,0.6) 100%)',
        }}
      />

      {/* Floating symbols */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden" style={{ zIndex: 0 }}>
        <div className="cb-scanline" />
        <div className="cb-scanline2" />
        <div className="cb-corner cb-corner-tl" />
        <div className="cb-corner cb-corner-tr" />
        <div className="cb-corner cb-corner-bl" />
        <div className="cb-corner cb-corner-br" />
        {floaters.map(f => (
          <div
            key={f.id}
            className="cb-floater"
            style={{
              top: `${f.y}%`,
              left: `${f.x}%`,
              fontSize: f.size,
              color: f.cyan ? 'rgba(0,245,255,0.18)' : 'rgba(139,92,246,0.18)',
              '--op': 0.18,
              '--dx': `${f.dx}px`,
              '--dy': `${f.dy}px`,
              '--dur': `${f.dur}s`,
              '--delay': `${f.delay}`,
            } as React.CSSProperties}
          >
            {f.symbol}
          </div>
        ))}
      </div>
    </>
  )
}
