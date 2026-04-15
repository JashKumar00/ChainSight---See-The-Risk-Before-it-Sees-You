export default function Slide6Scale() {
  return (
    <div className="w-screen h-screen overflow-hidden relative" style={{ background: "#080b14" }}>
      <div className="absolute" style={{ top: "15vh", right: "8vw", width: "35vw", height: "35vw", borderRadius: "50%", background: "radial-gradient(circle, rgba(0,212,255,0.05) 0%, transparent 65%)" }} />

      <div className="absolute inset-0 flex" style={{ padding: "7vh 7vw" }}>
        <div className="flex flex-col justify-center" style={{ width: "42vw", paddingRight: "4vw", borderRight: "1px solid rgba(255,255,255,0.07)" }}>
          <div className="flex items-center gap-[1vw]" style={{ marginBottom: "3vh" }}>
            <div style={{ width: "0.3vw", height: "2vh", background: "#00d4ff", borderRadius: "2px" }} />
            <span className="font-display font-semibold tracking-widest uppercase" style={{ fontSize: "1.1vw", color: "#00d4ff", letterSpacing: "0.2em" }}>Coverage</span>
          </div>

          <div className="font-display font-extrabold" style={{ fontSize: "14vw", color: "#00d4ff", lineHeight: 0.85, letterSpacing: "-0.02em" }}>39+</div>
          <div className="font-display font-bold" style={{ fontSize: "2.8vw", color: "#e8f4ff", marginTop: "2vh", lineHeight: 1.2 }}>Blockchains</div>
          <div className="font-display font-semibold" style={{ fontSize: "2.8vw", color: "rgba(232,244,255,0.45)", lineHeight: 1.2 }}>Scanned Live</div>

          <div style={{ marginTop: "4vh", paddingTop: "4vh", borderTop: "1px solid rgba(255,255,255,0.07)" }}>
            <p className="font-body" style={{ fontSize: "1.6vw", color: "rgba(232,244,255,0.45)", lineHeight: 1.6 }}>
              Every analysis is fetched live — balances, prices, and approvals are never cached longer than 5 minutes.
            </p>
          </div>
        </div>

        <div className="flex flex-col justify-center" style={{ flex: 1, paddingLeft: "4vw", gap: "3vh" }}>
          <div>
            <p className="font-display font-semibold uppercase" style={{ fontSize: "1.1vw", color: "rgba(0,212,255,0.6)", letterSpacing: "0.15em", marginBottom: "1.5vh" }}>Major Networks</p>
            <div className="flex flex-wrap" style={{ gap: "0.8vh 0.8vw" }}>
              <span className="font-body" style={{ fontSize: "1.4vw", color: "#e8f4ff", background: "rgba(0,212,255,0.08)", border: "1px solid rgba(0,212,255,0.2)", borderRadius: "6px", padding: "0.4vh 0.9vw" }}>Ethereum</span>
              <span className="font-body" style={{ fontSize: "1.4vw", color: "#e8f4ff", background: "rgba(0,212,255,0.08)", border: "1px solid rgba(0,212,255,0.2)", borderRadius: "6px", padding: "0.4vh 0.9vw" }}>BNB Chain</span>
              <span className="font-body" style={{ fontSize: "1.4vw", color: "#e8f4ff", background: "rgba(0,212,255,0.08)", border: "1px solid rgba(0,212,255,0.2)", borderRadius: "6px", padding: "0.4vh 0.9vw" }}>Solana</span>
              <span className="font-body" style={{ fontSize: "1.4vw", color: "#e8f4ff", background: "rgba(0,212,255,0.08)", border: "1px solid rgba(0,212,255,0.2)", borderRadius: "6px", padding: "0.4vh 0.9vw" }}>Polygon</span>
              <span className="font-body" style={{ fontSize: "1.4vw", color: "#e8f4ff", background: "rgba(0,212,255,0.08)", border: "1px solid rgba(0,212,255,0.2)", borderRadius: "6px", padding: "0.4vh 0.9vw" }}>Avalanche</span>
              <span className="font-body" style={{ fontSize: "1.4vw", color: "#e8f4ff", background: "rgba(0,212,255,0.08)", border: "1px solid rgba(0,212,255,0.2)", borderRadius: "6px", padding: "0.4vh 0.9vw" }}>Fantom</span>
            </div>
          </div>
          <div>
            <p className="font-display font-semibold uppercase" style={{ fontSize: "1.1vw", color: "rgba(124,58,237,0.7)", letterSpacing: "0.15em", marginBottom: "1.5vh" }}>L2 Rollups</p>
            <div className="flex flex-wrap" style={{ gap: "0.8vh 0.8vw" }}>
              <span className="font-body" style={{ fontSize: "1.4vw", color: "#e8f4ff", background: "rgba(124,58,237,0.07)", border: "1px solid rgba(124,58,237,0.2)", borderRadius: "6px", padding: "0.4vh 0.9vw" }}>Arbitrum</span>
              <span className="font-body" style={{ fontSize: "1.4vw", color: "#e8f4ff", background: "rgba(124,58,237,0.07)", border: "1px solid rgba(124,58,237,0.2)", borderRadius: "6px", padding: "0.4vh 0.9vw" }}>Optimism</span>
              <span className="font-body" style={{ fontSize: "1.4vw", color: "#e8f4ff", background: "rgba(124,58,237,0.07)", border: "1px solid rgba(124,58,237,0.2)", borderRadius: "6px", padding: "0.4vh 0.9vw" }}>Base</span>
              <span className="font-body" style={{ fontSize: "1.4vw", color: "#e8f4ff", background: "rgba(124,58,237,0.07)", border: "1px solid rgba(124,58,237,0.2)", borderRadius: "6px", padding: "0.4vh 0.9vw" }}>zkSync</span>
              <span className="font-body" style={{ fontSize: "1.4vw", color: "#e8f4ff", background: "rgba(124,58,237,0.07)", border: "1px solid rgba(124,58,237,0.2)", borderRadius: "6px", padding: "0.4vh 0.9vw" }}>Linea</span>
              <span className="font-body" style={{ fontSize: "1.4vw", color: "#e8f4ff", background: "rgba(124,58,237,0.07)", border: "1px solid rgba(124,58,237,0.2)", borderRadius: "6px", padding: "0.4vh 0.9vw" }}>Scroll</span>
            </div>
          </div>
          <div>
            <p className="font-display font-semibold uppercase" style={{ fontSize: "1.1vw", color: "rgba(232,244,255,0.35)", letterSpacing: "0.15em", marginBottom: "1.5vh" }}>+ Alt-L1s, Emerging Chains</p>
            <div className="flex flex-wrap" style={{ gap: "0.8vh 0.8vw" }}>
              <span className="font-body" style={{ fontSize: "1.4vw", color: "rgba(232,244,255,0.5)", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.09)", borderRadius: "6px", padding: "0.4vh 0.9vw" }}>Moonbeam</span>
              <span className="font-body" style={{ fontSize: "1.4vw", color: "rgba(232,244,255,0.5)", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.09)", borderRadius: "6px", padding: "0.4vh 0.9vw" }}>Cronos</span>
              <span className="font-body" style={{ fontSize: "1.4vw", color: "rgba(232,244,255,0.5)", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.09)", borderRadius: "6px", padding: "0.4vh 0.9vw" }}>Celo</span>
              <span className="font-body" style={{ fontSize: "1.4vw", color: "rgba(232,244,255,0.5)", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.09)", borderRadius: "6px", padding: "0.4vh 0.9vw" }}>Gnosis</span>
              <span className="font-body" style={{ fontSize: "1.4vw", color: "rgba(232,244,255,0.5)", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.09)", borderRadius: "6px", padding: "0.4vh 0.9vw" }}>+ 19 more</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
