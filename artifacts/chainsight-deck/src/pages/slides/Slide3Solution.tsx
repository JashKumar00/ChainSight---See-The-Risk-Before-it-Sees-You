export default function Slide3Solution() {
  return (
    <div className="w-screen h-screen overflow-hidden relative" style={{ background: "linear-gradient(135deg, #080b14 0%, #0c1225 100%)" }}>
      <div className="absolute" style={{ top: 0, left: 0, width: "50vw", height: "100vh", background: "linear-gradient(to right, rgba(0,212,255,0.04) 0%, transparent 100%)" }} />

      <div className="absolute inset-0 flex flex-col" style={{ padding: "7vh 7vw" }}>
        <div className="flex items-center gap-[1vw]" style={{ marginBottom: "3.5vh" }}>
          <div style={{ width: "0.3vw", height: "2vh", background: "#00d4ff", borderRadius: "2px" }} />
          <span className="font-display font-semibold tracking-widest uppercase" style={{ fontSize: "1.1vw", color: "#00d4ff", letterSpacing: "0.2em" }}>Our Solution</span>
        </div>

        <h2 className="font-display font-bold tracking-tight" style={{ fontSize: "4.5vw", color: "#e8f4ff", lineHeight: 1.1, marginBottom: "1.5vh" }}>
          ChainSight — Instant Intelligence
        </h2>
        <p className="font-body" style={{ fontSize: "1.7vw", color: "rgba(232,244,255,0.55)", marginBottom: "5vh", maxWidth: "55vw" }}>
          Paste any wallet address. Get a complete risk profile in seconds.
        </p>

        <div className="grid" style={{ gridTemplateColumns: "1fr 1fr 1fr", gap: "2vw", flex: 1 }}>
          <div style={{ background: "rgba(0,212,255,0.06)", border: "1px solid rgba(0,212,255,0.18)", borderRadius: "12px", padding: "3vh 2.5vw" }}>
            <div style={{ width: "3vw", height: "3vw", borderRadius: "8px", background: "rgba(0,212,255,0.12)", border: "1px solid rgba(0,212,255,0.25)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "2.5vh" }}>
              <div style={{ width: "1.4vw", height: "1.4vw", borderRadius: "50%", background: "#00d4ff" }} />
            </div>
            <h3 className="font-display font-bold" style={{ fontSize: "2vw", color: "#e8f4ff", marginBottom: "1.5vh", lineHeight: 1.2 }}>Risk Score 0–100</h3>
            <p className="font-body" style={{ fontSize: "1.5vw", color: "rgba(232,244,255,0.5)", lineHeight: 1.6 }}>
              Composite trust score built from transaction patterns, approvals, wallet age, and token diversity.
            </p>
          </div>

          <div style={{ background: "rgba(124,58,237,0.07)", border: "1px solid rgba(124,58,237,0.2)", borderRadius: "12px", padding: "3vh 2.5vw" }}>
            <div style={{ width: "3vw", height: "3vw", borderRadius: "8px", background: "rgba(124,58,237,0.15)", border: "1px solid rgba(124,58,237,0.3)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "2.5vh" }}>
              <div style={{ width: "1.4vw", height: "1.4vw", borderRadius: "50%", background: "#7c3aed" }} />
            </div>
            <h3 className="font-display font-bold" style={{ fontSize: "2vw", color: "#e8f4ff", marginBottom: "1.5vh", lineHeight: 1.2 }}>39+ Chain Coverage</h3>
            <p className="font-body" style={{ fontSize: "1.5vw", color: "rgba(232,244,255,0.5)", lineHeight: 1.6 }}>
              Unified view across all major EVM chains plus Solana — one analysis, every chain.
            </p>
          </div>

          <div style={{ background: "rgba(0,212,255,0.05)", border: "1px solid rgba(0,212,255,0.14)", borderRadius: "12px", padding: "3vh 2.5vw" }}>
            <div style={{ width: "3vw", height: "3vw", borderRadius: "8px", background: "rgba(0,212,255,0.1)", border: "1px solid rgba(0,212,255,0.2)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "2.5vh" }}>
              <div style={{ width: "1.4vw", height: "1.4vw", borderRadius: "50%", background: "#00d4ff" }} />
            </div>
            <h3 className="font-display font-bold" style={{ fontSize: "2vw", color: "#e8f4ff", marginBottom: "1.5vh", lineHeight: 1.2 }}>Live Data. Always.</h3>
            <p className="font-body" style={{ fontSize: "1.5vw", color: "rgba(232,244,255,0.5)", lineHeight: 1.6 }}>
              Every result is pulled live from GoldRush — no stale snapshots, no cached guesses.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
