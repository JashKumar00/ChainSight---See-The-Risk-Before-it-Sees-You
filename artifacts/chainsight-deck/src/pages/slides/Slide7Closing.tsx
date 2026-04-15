const base = import.meta.env.BASE_URL;

export default function Slide7Closing() {
  return (
    <div className="w-screen h-screen overflow-hidden relative bg-bg">
      <img
        src={`${base}closing-bg.png`}
        crossOrigin="anonymous"
        alt="Blockchain data stream"
        className="absolute inset-0 w-full h-full object-cover"
        style={{ opacity: 0.5 }}
      />
      <div className="absolute inset-0" style={{ background: "linear-gradient(160deg, rgba(8,11,20,0.9) 0%, rgba(8,11,20,0.6) 50%, rgba(8,11,20,0.88) 100%)" }} />

      <div className="absolute inset-0 flex flex-col items-center justify-center" style={{ padding: "8vh 10vw" }}>
        <div className="flex items-center gap-[1vw]" style={{ marginBottom: "5vh" }}>
          <div style={{ width: "0.3vw", height: "2.5vh", background: "#00d4ff", borderRadius: "2px" }} />
          <span className="font-display font-semibold tracking-widest uppercase" style={{ fontSize: "1.3vw", color: "#00d4ff", letterSpacing: "0.25em" }}>ChainSight</span>
          <div style={{ width: "0.3vw", height: "2.5vh", background: "#00d4ff", borderRadius: "2px" }} />
        </div>

        <h2 className="font-display font-extrabold tracking-tight text-center" style={{ fontSize: "7vw", color: "#e8f4ff", lineHeight: 0.95, marginBottom: "1vh" }}>
          See Everything.
        </h2>
        <h2 className="font-display font-extrabold tracking-tight text-center" style={{ fontSize: "7vw", color: "#00d4ff", lineHeight: 0.95, marginBottom: "6vh" }}>
          Trust Nothing.
        </h2>

        <p className="font-body text-center" style={{ fontSize: "1.8vw", color: "rgba(232,244,255,0.5)", maxWidth: "45vw", lineHeight: 1.6, marginBottom: "7vh" }}>
          On-chain intelligence that turns blockchain complexity into clear, actionable risk signals — across every chain, in seconds.
        </p>

        <div style={{ height: "1px", width: "12vw", background: "linear-gradient(to right, transparent, rgba(0,212,255,0.5), transparent)", marginBottom: "4vh" }} />

        <div className="flex items-center gap-[3vw]">
          <div className="text-center">
            <p className="font-display font-bold" style={{ fontSize: "2.5vw", color: "#00d4ff" }}>39+</p>
            <p className="font-body" style={{ fontSize: "1.4vw", color: "rgba(232,244,255,0.4)" }}>Blockchains</p>
          </div>
          <div style={{ width: "1px", height: "5vh", background: "rgba(255,255,255,0.12)" }} />
          <div className="text-center">
            <p className="font-display font-bold" style={{ fontSize: "2.5vw", color: "#00d4ff" }}>0–100</p>
            <p className="font-body" style={{ fontSize: "1.4vw", color: "rgba(232,244,255,0.4)" }}>Trust Score</p>
          </div>
          <div style={{ width: "1px", height: "5vh", background: "rgba(255,255,255,0.12)" }} />
          <div className="text-center">
            <p className="font-display font-bold" style={{ fontSize: "2.5vw", color: "#00d4ff" }}>Live</p>
            <p className="font-body" style={{ fontSize: "1.4vw", color: "rgba(232,244,255,0.4)" }}>Data Always</p>
          </div>
        </div>
      </div>
    </div>
  );
}
