const base = import.meta.env.BASE_URL;

export default function Slide1Title() {
  return (
    <div className="w-screen h-screen overflow-hidden relative bg-bg">
      <img
        src={`${base}hero-globe.png`}
        crossOrigin="anonymous"
        alt="Blockchain globe network"
        className="absolute inset-0 w-full h-full object-cover"
        style={{ opacity: 0.7 }}
      />
      <div className="absolute inset-0" style={{ background: "linear-gradient(135deg, rgba(8,11,20,0.85) 0%, rgba(8,11,20,0.5) 50%, rgba(8,11,20,0.75) 100%)" }} />

      <div className="absolute inset-0 flex flex-col justify-between" style={{ padding: "6vh 7vw" }}>
        <div className="flex items-center gap-[1vw]">
          <div style={{ width: "0.35vw", height: "2.5vh", background: "#00d4ff", borderRadius: "2px" }} />
          <span className="font-display font-semibold tracking-widest uppercase" style={{ fontSize: "1.3vw", color: "#00d4ff", letterSpacing: "0.25em" }}>ChainSight</span>
        </div>

        <div>
          <div className="font-display font-light tracking-widest uppercase" style={{ fontSize: "1.2vw", color: "#00d4ff", letterSpacing: "0.3em", marginBottom: "2.5vh" }}>
            On-Chain Intelligence Platform
          </div>
          <h1 className="font-display font-extrabold tracking-tight leading-none" style={{ fontSize: "7vw", color: "#e8f4ff", lineHeight: 1.0, maxWidth: "70vw" }}>
            See the Risk
          </h1>
          <h1 className="font-display font-extrabold tracking-tight leading-none" style={{ fontSize: "7vw", color: "#00d4ff", lineHeight: 1.0, maxWidth: "70vw" }}>
            Before It Sees You.
          </h1>
          <p className="font-body" style={{ fontSize: "1.8vw", color: "rgba(232,244,255,0.65)", marginTop: "3vh", maxWidth: "48vw", lineHeight: 1.5 }}>
            Real-time wallet risk analysis across 39+ blockchains — powered by live on-chain data.
          </p>
        </div>

        <div className="flex items-center gap-[3vw]">
          <div style={{ height: "1px", width: "4vw", background: "rgba(0,212,255,0.4)" }} />
          <span className="font-body" style={{ fontSize: "1.4vw", color: "rgba(232,244,255,0.4)" }}>April 2026</span>
        </div>
      </div>
    </div>
  );
}
