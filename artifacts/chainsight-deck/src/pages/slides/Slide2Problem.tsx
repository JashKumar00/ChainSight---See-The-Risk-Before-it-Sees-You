export default function Slide2Problem() {
  return (
    <div className="w-screen h-screen overflow-hidden relative" style={{ background: "linear-gradient(160deg, #080b14 0%, #0d1220 60%, #0a0e1a 100%)" }}>
      <div className="absolute" style={{ top: 0, right: 0, width: "40vw", height: "100vh", background: "linear-gradient(to left, rgba(124,58,237,0.07) 0%, transparent 100%)" }} />
      <div className="absolute" style={{ bottom: "10vh", right: "6vw", width: "22vw", height: "22vw", borderRadius: "50%", background: "radial-gradient(circle, rgba(0,212,255,0.04) 0%, transparent 70%)" }} />

      <div className="absolute inset-0 flex flex-col" style={{ padding: "8vh 7vw" }}>
        <div className="flex items-center gap-[1vw]" style={{ marginBottom: "4vh" }}>
          <div style={{ width: "0.3vw", height: "2vh", background: "#7c3aed", borderRadius: "2px" }} />
          <span className="font-display font-semibold tracking-widest uppercase" style={{ fontSize: "1.1vw", color: "#7c3aed", letterSpacing: "0.2em" }}>The Problem</span>
        </div>

        <h2 className="font-display font-bold tracking-tight" style={{ fontSize: "5vw", color: "#e8f4ff", lineHeight: 1.1, maxWidth: "60vw", marginBottom: "5vh" }}>
          Blockchain Wallets
          <span style={{ color: "#7c3aed" }}> Carry Hidden Risk</span>
        </h2>

        <div className="flex flex-col" style={{ gap: "3vh", maxWidth: "58vw" }}>
          <div className="flex items-start gap-[2vw]" style={{ paddingBottom: "3vh", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
            <div className="flex-shrink-0" style={{ width: "3.5vw", height: "3.5vw", borderRadius: "8px", background: "rgba(124,58,237,0.15)", border: "1px solid rgba(124,58,237,0.3)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <span className="font-display font-bold" style={{ fontSize: "1.6vw", color: "#7c3aed" }}>01</span>
            </div>
            <div>
              <p className="font-display font-semibold" style={{ fontSize: "1.9vw", color: "#e8f4ff", marginBottom: "0.6vh" }}>Infinite Token Approvals Go Unnoticed</p>
              <p className="font-body" style={{ fontSize: "1.5vw", color: "rgba(232,244,255,0.5)", lineHeight: 1.5 }}>Dormant approvals silently expose wallets to draining attacks long after the original interaction.</p>
            </div>
          </div>

          <div className="flex items-start gap-[2vw]" style={{ paddingBottom: "3vh", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
            <div className="flex-shrink-0" style={{ width: "3.5vw", height: "3.5vw", borderRadius: "8px", background: "rgba(0,212,255,0.1)", border: "1px solid rgba(0,212,255,0.25)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <span className="font-display font-bold" style={{ fontSize: "1.6vw", color: "#00d4ff" }}>02</span>
            </div>
            <div>
              <p className="font-display font-semibold" style={{ fontSize: "1.9vw", color: "#e8f4ff", marginBottom: "0.6vh" }}>Risk Is Fragmented Across Chains</p>
              <p className="font-body" style={{ fontSize: "1.5vw", color: "rgba(232,244,255,0.5)", lineHeight: 1.5 }}>No single tool unifies risk signals across Ethereum, BSC, Solana, and 36 other live networks.</p>
            </div>
          </div>

          <div className="flex items-start gap-[2vw]">
            <div className="flex-shrink-0" style={{ width: "3.5vw", height: "3.5vw", borderRadius: "8px", background: "rgba(124,58,237,0.15)", border: "1px solid rgba(124,58,237,0.3)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <span className="font-display font-bold" style={{ fontSize: "1.6vw", color: "#7c3aed" }}>03</span>
            </div>
            <div>
              <p className="font-display font-semibold" style={{ fontSize: "1.9vw", color: "#e8f4ff", marginBottom: "0.6vh" }}>Analysts Lack Actionable Intelligence</p>
              <p className="font-body" style={{ fontSize: "1.5vw", color: "rgba(232,244,255,0.5)", lineHeight: 1.5 }}>Raw on-chain data is overwhelming — there's no clear risk verdict, just noise.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
