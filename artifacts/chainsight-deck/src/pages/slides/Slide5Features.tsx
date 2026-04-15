export default function Slide5Features() {
  return (
    <div className="w-screen h-screen overflow-hidden relative" style={{ background: "linear-gradient(160deg, #080b14 0%, #0d1125 100%)" }}>
      <div className="absolute inset-0 flex flex-col" style={{ padding: "6.5vh 7vw" }}>
        <div className="flex items-center gap-[1vw]" style={{ marginBottom: "2.5vh" }}>
          <div style={{ width: "0.3vw", height: "2vh", background: "#00d4ff", borderRadius: "2px" }} />
          <span className="font-display font-semibold tracking-widest uppercase" style={{ fontSize: "1.1vw", color: "#00d4ff", letterSpacing: "0.2em" }}>Core Features</span>
        </div>

        <h2 className="font-display font-bold tracking-tight" style={{ fontSize: "4vw", color: "#e8f4ff", lineHeight: 1.1, marginBottom: "4.5vh" }}>
          Built for Depth. Designed for Speed.
        </h2>

        <div className="grid" style={{ gridTemplateColumns: "1fr 1fr", gridTemplateRows: "1fr 1fr", gap: "2vh 2vw", flex: 1 }}>
          <div style={{ background: "rgba(0,212,255,0.05)", border: "1px solid rgba(0,212,255,0.16)", borderRadius: "12px", padding: "3vh 2.5vw", display: "flex", gap: "2vw", alignItems: "flex-start" }}>
            <div style={{ flexShrink: 0, width: "4vw", height: "4vw", borderRadius: "10px", background: "rgba(0,212,255,0.1)", border: "1px solid rgba(0,212,255,0.2)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <div style={{ width: "1.8vw", height: "1.8vw", borderRadius: "50%", border: "0.3vw solid #00d4ff" }} />
            </div>
            <div>
              <h3 className="font-display font-bold" style={{ fontSize: "1.9vw", color: "#e8f4ff", marginBottom: "1vh" }}>Trust Score 0–100</h3>
              <p className="font-body" style={{ fontSize: "1.5vw", color: "rgba(232,244,255,0.5)", lineHeight: 1.55 }}>Composite risk score with detailed breakdown: transaction patterns, wallet age, concentration, approvals.</p>
            </div>
          </div>

          <div style={{ background: "rgba(124,58,237,0.06)", border: "1px solid rgba(124,58,237,0.18)", borderRadius: "12px", padding: "3vh 2.5vw", display: "flex", gap: "2vw", alignItems: "flex-start" }}>
            <div style={{ flexShrink: 0, width: "4vw", height: "4vw", borderRadius: "10px", background: "rgba(124,58,237,0.12)", border: "1px solid rgba(124,58,237,0.25)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <div style={{ width: "1.8vw", height: "1.8vw", background: "rgba(124,58,237,0.6)", borderRadius: "4px", transform: "rotate(45deg)" }} />
            </div>
            <div>
              <h3 className="font-display font-bold" style={{ fontSize: "1.9vw", color: "#e8f4ff", marginBottom: "1vh" }}>Token Approval Scanner</h3>
              <p className="font-body" style={{ fontSize: "1.5vw", color: "rgba(232,244,255,0.5)", lineHeight: 1.55 }}>Detect every active approval with spender labels, revoke links, and exposure amount per token.</p>
            </div>
          </div>

          <div style={{ background: "rgba(0,212,255,0.04)", border: "1px solid rgba(0,212,255,0.13)", borderRadius: "12px", padding: "3vh 2.5vw", display: "flex", gap: "2vw", alignItems: "flex-start" }}>
            <div style={{ flexShrink: 0, width: "4vw", height: "4vw", borderRadius: "10px", background: "rgba(0,212,255,0.08)", border: "1px solid rgba(0,212,255,0.18)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <div style={{ width: "2vw", height: "1.2vw", border: "0.2vw solid #00d4ff", borderRadius: "3px" }} />
            </div>
            <div>
              <h3 className="font-display font-bold" style={{ fontSize: "1.9vw", color: "#e8f4ff", marginBottom: "1vh" }}>Portfolio History Chart</h3>
              <p className="font-body" style={{ fontSize: "1.5vw", color: "rgba(232,244,255,0.5)", lineHeight: 1.55 }}>6-month total portfolio value trend aggregated across all active chains — not just one.</p>
            </div>
          </div>

          <div style={{ background: "rgba(124,58,237,0.05)", border: "1px solid rgba(124,58,237,0.15)", borderRadius: "12px", padding: "3vh 2.5vw", display: "flex", gap: "2vw", alignItems: "flex-start" }}>
            <div style={{ flexShrink: 0, width: "4vw", height: "4vw", borderRadius: "10px", background: "rgba(124,58,237,0.1)", border: "1px solid rgba(124,58,237,0.22)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <div style={{ width: "1.6vw", height: "1.6vw", borderRadius: "50%", border: "0.25vw solid #7c3aed", borderTopColor: "transparent" }} />
            </div>
            <div>
              <h3 className="font-display font-bold" style={{ fontSize: "1.9vw", color: "#e8f4ff", marginBottom: "1vh" }}>Cross-Chain Footprint</h3>
              <p className="font-body" style={{ fontSize: "1.5vw", color: "rgba(232,244,255,0.5)", lineHeight: 1.55 }}>Visual grid of all chains with holdings, token counts, and activity status across 39+ networks.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
