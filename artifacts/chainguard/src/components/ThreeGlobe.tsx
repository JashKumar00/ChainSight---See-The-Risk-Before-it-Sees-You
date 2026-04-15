import { useRef, useMemo, useEffect, useState } from 'react'

function CssGlobe() {
  const particleCount = 80
  const particles = useMemo(() => Array.from({ length: particleCount }, (_, i) => ({
    id: i,
    top: `${4 + Math.random() * 92}%`,
    left: `${4 + Math.random() * 92}%`,
    delay: `${Math.random() * 6}s`,
    duration: `${4 + Math.random() * 6}s`,
    dx: `${(Math.random() - 0.5) * 60}px`,
    dy: `${(Math.random() - 0.5) * 60}px`,
    size: `${1 + Math.random() * 3}px`,
    opacity: 0.3 + Math.random() * 0.7,
    type: i % 3,
  })), [])

  return (
    <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: 0, overflow: 'hidden' }}>
      <style>{`
        @keyframes cg-spin { from { transform: translate(-50%,-50%) rotateY(0deg) rotateX(18deg); } to { transform: translate(-50%,-50%) rotateY(360deg) rotateX(18deg); } }
        @keyframes cg-float { 0%, 100% { opacity: var(--op); transform: translate(0,0) scale(1); } 50% { opacity: calc(var(--op) * 0.5); transform: translate(var(--dx), var(--dy)) scale(0.8); } }
        @keyframes cg-pulse { 0%, 100% { opacity: 0.12; transform: translate(-50%,-50%) scale(1); } 50% { opacity: 0.28; transform: translate(-50%,-50%) scale(1.02); } }
        @keyframes cg-ring-spin { from { transform: translate(-50%,-50%) rotateX(72deg) rotateZ(0deg); } to { transform: translate(-50%,-50%) rotateX(72deg) rotateZ(360deg); } }
        @keyframes cg-ring-spin2 { from { transform: translate(-50%,-50%) rotateX(55deg) rotateY(30deg) rotateZ(0deg); } to { transform: translate(-50%,-50%) rotateX(55deg) rotateY(30deg) rotateZ(360deg); } }
        .cg-sphere {
          position: absolute; top: 50%; left: 50%;
          width: 480px; height: 480px; border-radius: 50%;
          border: 1px solid rgba(0,245,255,0.2);
          animation: cg-spin 28s linear infinite;
          transform-style: preserve-3d;
          box-shadow: 0 0 100px rgba(0,245,255,0.08), inset 0 0 100px rgba(0,245,255,0.04), 0 0 200px rgba(139,92,246,0.04);
        }
        .cg-sphere::before {
          content: '';
          position: absolute; inset: 12%; border-radius: 50%;
          border: 1px solid rgba(0,245,255,0.12);
        }
        .cg-sphere::after {
          content: '';
          position: absolute; inset: 28%; border-radius: 50%;
          border: 1px solid rgba(139,92,246,0.1);
        }
        .cg-ring-1 {
          position: absolute; top: 50%; left: 50%;
          width: 620px; height: 620px;
          margin-top: -310px; margin-left: -310px;
          border-radius: 50%;
          border: 1.5px solid rgba(0,245,255,0.12);
          animation: cg-ring-spin 18s linear infinite;
          transform-style: preserve-3d;
          transform: translate(-50%,-50%) rotateX(72deg) rotateZ(0deg);
        }
        .cg-ring-2 {
          position: absolute; top: 50%; left: 50%;
          width: 740px; height: 740px;
          margin-top: -370px; margin-left: -370px;
          border-radius: 50%;
          border: 1px solid rgba(139,92,246,0.1);
          animation: cg-ring-spin2 28s linear infinite reverse;
          transform-style: preserve-3d;
        }
        .cg-ring-3 {
          position: absolute; top: 50%; left: 50%;
          width: 880px; height: 880px;
          margin-top: -440px; margin-left: -440px;
          border-radius: 50%;
          border: 1px solid rgba(0,245,255,0.04);
          animation: cg-pulse 8s ease-in-out infinite;
        }
        .cg-core {
          position: absolute; top: 50%; left: 50%;
          width: 120px; height: 120px;
          margin-top: -60px; margin-left: -60px;
          border-radius: 50%;
          background: radial-gradient(ellipse, rgba(0,245,255,0.12) 0%, rgba(0,245,255,0.03) 60%, transparent 100%);
          animation: cg-pulse 3s ease-in-out infinite;
        }
        .cg-particle {
          position: absolute; border-radius: 50%;
          animation: cg-float var(--dur) ease-in-out infinite;
          animation-delay: var(--delay);
        }
        .cg-hex {
          position: absolute;
          font-size: 10px;
          font-family: monospace;
          animation: cg-float var(--dur) ease-in-out infinite;
          animation-delay: var(--delay);
        }
      `}</style>
      <div className="cg-sphere" />
      <div className="cg-ring-1" />
      <div className="cg-ring-2" />
      <div className="cg-ring-3" />
      <div className="cg-core" />
      {particles.map(p => (
        p.type === 2 ? (
          <div
            key={p.id}
            className="cg-hex"
            style={{
              top: p.top,
              left: p.left,
              color: p.id % 2 === 0 ? 'rgba(0,245,255,0.3)' : 'rgba(139,92,246,0.3)',
              '--op': p.opacity,
              '--dx': p.dx,
              '--dy': p.dy,
              '--dur': p.duration,
              '--delay': p.delay,
              opacity: p.opacity * 0.5,
            } as React.CSSProperties}
          >
            {['⬡', '◈', '⌬', '◇'][p.id % 4]}
          </div>
        ) : (
          <div
            key={p.id}
            className="cg-particle"
            style={{
              top: p.top,
              left: p.left,
              width: p.size,
              height: p.size,
              background: p.type === 1 ? 'rgba(139,92,246,0.9)' : 'rgba(0,245,255,0.9)',
              boxShadow: p.type === 1 ? '0 0 4px rgba(139,92,246,0.8)' : '0 0 4px rgba(0,245,255,0.8)',
              '--op': p.opacity,
              '--dx': p.dx,
              '--dy': p.dy,
              '--dur': p.duration,
              '--delay': p.delay,
              opacity: p.opacity,
            } as React.CSSProperties}
          />
        )
      ))}
    </div>
  )
}

function WebGLGlobe() {
  const [failed, setFailed] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let animFrame: number
    let renderer: any, scene: any, camera: any

    const init = async () => {
      try {
        const THREE = await import('three')
        if (!containerRef.current) return

        const W = containerRef.current.clientWidth
        const H = containerRef.current.clientHeight

        renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true })
        renderer.setSize(W, H)
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
        containerRef.current.appendChild(renderer.domElement)

        scene = new THREE.Scene()
        camera = new THREE.PerspectiveCamera(45, W / H, 0.1, 200)
        camera.position.set(0, 0, 8)

        /* ── Globe wireframe ── */
        const globeGeo = new THREE.SphereGeometry(2.4, 36, 36)
        const globeMat = new THREE.MeshBasicMaterial({ color: '#00f5ff', wireframe: true, transparent: true, opacity: 0.10 })
        const globe = new THREE.Mesh(globeGeo, globeMat)
        scene.add(globe)

        /* ── Inner glow core ── */
        const coreGeo = new THREE.SphereGeometry(0.5, 32, 32)
        const coreMat = new THREE.MeshBasicMaterial({ color: '#00f5ff', transparent: true, opacity: 0.15 })
        const core = new THREE.Mesh(coreGeo, coreMat)
        scene.add(core)

        /* ── Orbital rings ── */
        const makeRing = (radius: number, tube: number, color: string, opacity: number, rotX: number, rotZ: number) => {
          const geo = new THREE.TorusGeometry(radius, tube, 4, 100)
          const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity })
          const ring = new THREE.Mesh(geo, mat)
          ring.rotation.x = rotX
          ring.rotation.z = rotZ
          return ring
        }
        const ring1 = makeRing(3.2, 0.006, '#00f5ff', 0.5, Math.PI / 2.4, 0.3)
        const ring2 = makeRing(3.8, 0.004, '#8b5cf6', 0.35, Math.PI / 3, -0.5)
        const ring3 = makeRing(4.6, 0.003, '#00f5ff', 0.2, Math.PI / 1.8, 0.8)
        scene.add(ring1, ring2, ring3)

        /* ── Surface nodes ── */
        const nodes: THREE.Mesh[] = []
        const nodeCount = 60
        const nodeMat = new THREE.MeshBasicMaterial({ color: '#00f5ff', transparent: true, opacity: 0.9 })
        const nodeGeo = new THREE.SphereGeometry(0.028, 8, 8)
        const nodePositions: THREE.Vector3[] = []
        for (let i = 0; i < nodeCount; i++) {
          const theta = Math.random() * Math.PI * 2
          const phi = Math.acos(2 * Math.random() - 1)
          const r = 2.4
          const x = r * Math.sin(phi) * Math.cos(theta)
          const y = r * Math.sin(phi) * Math.sin(theta)
          const z = r * Math.cos(phi)
          const pos = new THREE.Vector3(x, y, z)
          nodePositions.push(pos)
          const mat = new THREE.MeshBasicMaterial({
            color: Math.random() > 0.4 ? '#00f5ff' : '#8b5cf6',
            transparent: true, opacity: 0.8 + Math.random() * 0.2
          })
          const node = new THREE.Mesh(nodeGeo, mat)
          node.position.copy(pos)
          nodes.push(node)
          globe.add(node)
        }

        /* ── Connection lines between close nodes ── */
        const linePositions: number[] = []
        for (let i = 0; i < nodePositions.length; i++) {
          for (let j = i + 1; j < nodePositions.length; j++) {
            if (nodePositions[i].distanceTo(nodePositions[j]) < 1.8 && Math.random() > 0.55) {
              linePositions.push(
                nodePositions[i].x, nodePositions[i].y, nodePositions[i].z,
                nodePositions[j].x, nodePositions[j].y, nodePositions[j].z
              )
            }
          }
        }
        const lineGeo = new THREE.BufferGeometry()
        lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3))
        const lineMat = new THREE.LineBasicMaterial({ color: '#00f5ff', transparent: true, opacity: 0.12 })
        const lines = new THREE.LineSegments(lineGeo, lineMat)
        globe.add(lines)

        /* ── Outer particle cloud ── */
        const pCount = 300
        const pPos = new Float32Array(pCount * 3)
        for (let i = 0; i < pCount; i++) {
          const theta = Math.random() * Math.PI * 2
          const phi = Math.acos(2 * Math.random() - 1)
          const r = 2.8 + Math.random() * 3.5
          pPos[i * 3] = r * Math.sin(phi) * Math.cos(theta)
          pPos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta)
          pPos[i * 3 + 2] = r * Math.cos(phi)
        }
        const pGeo = new THREE.BufferGeometry()
        pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3))
        const pMat = new THREE.PointsMaterial({ size: 0.04, color: '#8b5cf6', transparent: true, opacity: 0.7 })
        const pCloud = new THREE.Points(pGeo, pMat)
        scene.add(pCloud)

        /* ── Animation loop ── */
        let t = 0
        const animate = () => {
          animFrame = requestAnimationFrame(animate)
          t += 0.008
          globe.rotation.y += 0.0018
          globe.rotation.x = Math.sin(t * 0.25) * 0.06
          ring1.rotation.z += 0.004
          ring2.rotation.z -= 0.003
          ring3.rotation.z += 0.0015
          pCloud.rotation.y -= 0.001
          const corePulse = 0.12 + Math.sin(t * 1.5) * 0.04
          coreMat.opacity = corePulse
          renderer.render(scene, camera)
        }
        animate()

        /* ── Resize ── */
        const onResize = () => {
          if (!containerRef.current) return
          const w = containerRef.current.clientWidth
          const h = containerRef.current.clientHeight
          camera.aspect = w / h
          camera.updateProjectionMatrix()
          renderer.setSize(w, h)
        }
        window.addEventListener('resize', onResize)
        return () => window.removeEventListener('resize', onResize)
      } catch (e) {
        console.warn('WebGL init failed', e)
        setFailed(true)
      }
    }

    init()
    return () => {
      cancelAnimationFrame(animFrame)
      if (renderer) {
        renderer.dispose()
        try { renderer.domElement?.parentNode?.removeChild(renderer.domElement) } catch {}
      }
    }
  }, [])

  if (failed) return <CssGlobe />
  return <div ref={containerRef} style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }} />
}

export default function ThreeGlobe() {
  const [useCSS, setUseCSS] = useState(false)

  useEffect(() => {
    const canvas = document.createElement('canvas')
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl')
    if (!gl) setUseCSS(true)
  }, [])

  return (
    <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: 0 }}>
      {useCSS ? <CssGlobe /> : <WebGLGlobe />}
    </div>
  )
}
