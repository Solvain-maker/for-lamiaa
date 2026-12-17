import { useEffect, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import Scene from './Scene'

function useStage() {
  const calc = () => {
    let h = window.innerHeight, w = (h * 9) / 16
    if (w > window.innerWidth) { w = window.innerWidth; h = (w * 16) / 9 }
    return { w: Math.floor(w), h: Math.floor(h), dpr: 1920 / Math.floor(h) }
  }
  const [s, setS] = useState(calc)
  useEffect(() => {
    const on = () => setS(calc())
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [])
  return s
}

export default function App() {
  const stage = useStage()
  const q = new URLSearchParams(window.location.search)
  const density = q.has('q') ? Number(q.get('q')) : 1
  const [opened, setOpened] = useState(false)
  const [playId, setPlayId] = useState(0)
  const [paused, setPaused] = useState(false)
  const [exportReq, setExportReq] = useState(null)
  const [progress, setProgress] = useState(null)

  const restart = () => {
    setPaused(false)
    setPlayId((n) => n + 1)
  }

  const toggleFullscreen = () => {
    document.fullscreenElement
      ? document.exitFullscreen()
      : document.documentElement.requestFullscreen?.()
  }

  useEffect(() => {
    const on = (e) => {
      if (!opened) return
      if (e.code === 'Space') { e.preventDefault(); setPaused((p) => !p) }
      else if (e.key === 'r' || e.key === 'R') restart()
      else if (e.key === 'f' || e.key === 'F') toggleFullscreen()
      else if ((e.key === 'e' || e.key === 'E') && progress === null) {
        setProgress(0)
        setExportReq({ fps: q.has('xfps') ? Number(q.get('xfps')) : e.shiftKey ? 60 : 30, id: Date.now() })
      }
    }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  }, [progress, opened])

  return (
    <main className="stage">
      {!opened && (
        <section className="gift-cover" aria-label="A gift for Lamiaa">
          <div className="gift-glow" />
          <p className="gift-eyebrow">A little gift for</p>
          <h1>Lamiaa</h1>
          <p className="gift-message">Lamiaa, this bouquet blooms just for you</p>
          <button className="open-gift" type="button" onClick={() => setOpened(true)}>
            <span>Open my gift</span>
            <span aria-hidden="true">♥</span>
          </button>
        </section>
      )}

      {opened && (
        <>
          <div className="bouquet-stage" style={{ width: stage.w, height: stage.h }}>
            <Canvas
              dpr={stage.dpr}
              gl={{ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' }}
              camera={{ fov: 38, near: 0.1, far: 200, position: [0, 1, 30] }}
            >
              <Scene
                key={playId}
                density={density}
                playId={playId}
                paused={paused}
                exportRequest={exportReq}
                onExportProgress={setProgress}
                onStats={(s) => { window.__bouquetStats = s }}
              />
            </Canvas>
          </div>
          <nav className="gift-controls" aria-label="Bouquet controls">
            <button type="button" onClick={() => setPaused((p) => !p)} aria-label={paused ? 'Play' : 'Pause'}>{paused ? '▶' : 'Ⅱ'}</button>
            <button type="button" onClick={restart} aria-label="Replay">↻</button>
            <button type="button" onClick={toggleFullscreen} aria-label="Fullscreen">⛶</button>
          </nav>
          <p className="closing-note">For Lamiaa, with all my love</p>
        </>
      )}

      {progress !== null && <div className="progress" style={{ transform: `scaleX(${progress})` }} />}
    </main>
  )
}
