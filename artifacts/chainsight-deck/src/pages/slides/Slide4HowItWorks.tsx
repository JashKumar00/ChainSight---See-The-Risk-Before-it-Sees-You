export default function Slide4HowItWorks() {
  return (
    <div className="w-screen h-screen overflow-hidden relative" style={{ background: "#080b14" }}>
      <div className="absolute" style={{ top: "20vh", left: "5vw", right: "5vw", height: "1px", background: "linear-gradient(to right, transparent, rgba(0,212,255,0.12), transparent)" }} />
      <div className="absolute" style={{ bottom: "20vh", left: "5vw", right: "5vw", height: "1px", background: "linear-gradient(to right, transparent, rgba(124,58,237,0.1), transparent)" }} />

      <div className="absolute inset-0 flex flex-col items-center justify-center" style={{ padding: "6vh 7vw" }}>
        <div className="flex items-center gap-[1vw]" style={{ marginBottom: "2vh" }}>
          <div style={{ width: "0.3vw", height: "2vh", background: "#7c3aed", borderRadius: "2px" }} />
          <span className="font-display font-semibold tracking-widest uppercase" style={{ fontSize: "1.1vw", color: "#7c3aed", letterSpacing: "0.2em" }}>How It Works</span>
        </div>
        <h2 className="font-display font-bold tracking-tight text-center" style={{ fontSize: "4.5vw", color: "#e8f4ff", lineHeight: 1.1, marginBottom: "6vh" }}>
          Three Steps to Full Visibility
        </h2>

        <div className="flex items-stretch w-full" style={{ gap: "2vw", maxWidth: "86vw" }}>
          <div className="flex-1 flex flex-col" style={{ background: "rgba(0,212,255,0.05)", border: "1px solid rgba(0,212,255,0.15)", borderRadius: "14px", padding: "3.5vh 2.5vw" }}>
            <div className="font-display font-extrabold" style={{ fontSize: "5vw", color: "rgba(0,212,255,0.15)", lineHeight: 1, marginBottom: "2vh" }}>01</div>
            <h3 className="font-display font-bold" style={{ fontSize: "2.2vw", color: "#00d4ff", marginBottom: "2vh" }}>Enter Any Address</h3>
            <p className="font-body" style={{ fontSize: "1.6vw", color: "rgba(232,244,255,0.55)", lineHeight: 1.6 }}>
              Paste any EVM wallet address or Solana public key. ChainSight auto-detects the chain.
            </p>
          </div>

          <div className="flex items-center" style={{ color: "rgba(0,212,255,0.3)", fontSize: "2.5vw", fontWeight: "bold" }}>&#8594;</div>

          <div className="flex-1 flex flex-col" style={{ background: "rgba(124,58,237,0.07)", border: "1px solid rgba(124,58,237,0.22)", borderRadius: "14px", padding: "3.5vh 2.5vw" }}>
            <div className="font-display font-extrabold" style={{ fontSize: "5vw", color: "rgba(124,58,237,0.18)", lineHeight: 1, marginBottom: "2vh" }}>02</div>
            <h3 className="font-display font-bold" style={{ fontSize: "2.2vw", color: "#a78bfa", marginBottom: "2vh" }}>Instant Analysis</h3>
            <p className="font-body" style={{ fontSize: "1.6vw", color: "rgba(232,244,255,0.55)", lineHeight: 1.6 }}>
              Live API calls scan balances, transactions, and approvals across all 39+ supported chains simultaneously.
            </p>
          </div>

          <div className="flex items-center" style={{ color: "rgba(124,58,237,0.3)", fontSize: "2.5vw", fontWeight: "bold" }}>&#8594;</div>

          <div className="flex-1 flex flex-col" style={{ background: "rgba(0,212,255,0.04)", border: "1px solid rgba(0,212,255,0.12)", borderRadius: "14px", padding: "3.5vh 2.5vw" }}>
            <div className="font-display font-extrabold" style={{ fontSize: "5vw", color: "rgba(0,212,255,0.12)", lineHeight: 1, marginBottom: "2vh" }}>03</div>
            <h3 className="font-display font-bold" style={{ fontSize: "2.2vw", color: "#00d4ff", marginBottom: "2vh" }}>Act with Confidence</h3>
            <p className="font-body" style={{ fontSize: "1.6vw", color: "rgba(232,244,255,0.55)", lineHeight: 1.6 }}>
              Get a 0–100 Trust Score, full portfolio breakdown, approval risks, and a 6-month history — exportable as JSON.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
