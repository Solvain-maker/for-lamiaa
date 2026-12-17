import { useEffect, useRef, useState } from 'react'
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

const scenes = [
  { id: 'rose', label: 'Rose Bouquet', note: 'A bouquet blooming for you', icon: '🌹' },
  { id: 'love-heart', label: 'Love in 117 Languages', note: 'Birds become a heart', icon: '♥' },
  { id: 'love-words-flower', label: 'Words Flower', note: 'A flower made of love', icon: '✿' },
  { id: 'garden', label: 'Her Garden', note: 'A world made for Lamiaa', icon: '🌿' },
  { id: 'code-sakura', label: 'Code Sakura', note: 'A tree growing from code', icon: '🌸' },
  { id: 'code-sakura-reel', label: 'Sakura Reel', note: 'Watch imagination grow', icon: '⌁' },
]

export default function App() {
  const stage = useStage()
  const q = new URLSearchParams(window.location.search)
  const density = q.has('q') ? Number(q.get('q')) : 1
  const [loveAccepted, setLoveAccepted] = useState(false)
  const [noAttempts, setNoAttempts] = useState(0)
  const [noPosition, setNoPosition] = useState({ x: 0, y: 0 })
  const [activeScene, setActiveScene] = useState('rose')
  const [collectionOpen, setCollectionOpen] = useState(false)
  const [playId, setPlayId] = useState(0)
  const [paused, setPaused] = useState(false)
  const [exportReq, setExportReq] = useState(null)
  const [progress, setProgress] = useState(null)
  const questionRef = useRef(null)

  const moveNo = () => {
    const box = questionRef.current?.getBoundingRect?.() || questionRef.current?.getBoundingClientRect?.()
    const card = box || { width: window.innerWidth, height: window.innerHeight }
    const maxX = Math.max(70, card.width / 2 - 70)
    const maxY = Math.max(70, card.height / 2 - 80)
    setNoAttempts((n) => n + 1)
    setNoPosition({
      x: Math.round((Math.random() * 2 - 1) * maxX),
      y: Math.round((Math.random() * 2 - 1) * maxY),
    })
  }

  const restart = () => { setPaused(false); setPlayId((n) => n + 1) }
  const toggleFullscreen = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.()

  useEffect(() => {
    const on = (e) => {
      if (!loveAccepted) return
      if (e.code === 'Space' && activeScene === 'rose') { e.preventDefault(); setPaused((p) => !p) }
      else if ((e.key === 'r' || e.key === 'R') && activeScene === 'rose') restart()
      else if (e.key === 'f' || e.key === 'F') toggleFullscreen()
    }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  }, [loveAccepted, activeScene])

  if (!loveAccepted) {
    return (
      <main className="love-question" ref={questionRef}>
        <div className="question-hearts" aria-hidden="true">♥ <span>♥</span> <span>♥</span></div>
        <p className="question-eyebrow">Before I give you everything…</p>
        <h1>Lamiaa,<br />do you love me?</h1>
        {noAttempts > 0 && <p className="no-tease">{noAttempts < 3 ? 'Are you sure?' : noAttempts < 6 ? 'The answer looks obvious…' : 'My heart only knows one answer 💗'}</p>}
        <div className="love-answer-row">
          <button
            className="yes-button"
            type="button"
            style={{ '--yes-scale': Math.min(1 + noAttempts * 0.12, 2.15) }}
            onClick={() => setLoveAccepted(true)}
          >Yes, I love you <span>♥</span></button>
          <button
            className="no-button"
            type="button"
            style={{ transform: `translate(${noPosition.x}px, ${noPosition.y}px)` }}
            onPointerEnter={moveNo}
            onPointerDown={(e) => { e.preventDefault(); moveNo() }}
            onClick={moveNo}
          >No</button>
        </div>
      </main>
    )
  }

  return (
    <main className="stage">
      {activeScene === 'rose' ? (
        <>
          <div className="bouquet-stage" style={{ width: stage.w, height: stage.h }}>
            <Canvas dpr={stage.dpr} gl={{ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' }} camera={{ fov: 38, near: 0.1, far: 200, position: [0, 1, 30] }}>
              <Scene key={playId} density={density} playId={playId} paused={paused} exportRequest={exportReq} onExportProgress={setProgress} onStats={(s) => { window.__bouquetStats = s }} />
            </Canvas>
          </div>
          <nav className="gift-controls" aria-label="Bouquet controls">
            <button type="button" onClick={() => setPaused((p) => !p)} aria-label={paused ? 'Play' : 'Pause'}>{paused ? '▶' : 'Ⅱ'}</button>
            <button type="button" onClick={restart} aria-label="Replay">↻</button>
            <button type="button" onClick={toggleFullscreen} aria-label="Fullscreen">⛶</button>
          </nav>
          <p className="closing-note">For Lamiaa, with all my love</p>
        </>
      ) : (
        <iframe
          className="experience-frame"
          title={scenes.find((scene) => scene.id === activeScene)?.label}
          src={activeScene === 'love-heart' ? '/for-lamiaa/scenes/love-heart/' : `/for-lamiaa/scenes/${activeScene}/`}
        />
      )}

      <button className="collection-toggle" type="button" onClick={() => setCollectionOpen((open) => !open)} aria-expanded={collectionOpen}>♥ <span>For Lamiaa</span></button>
      {collectionOpen && (
        <aside className="scene-drawer" aria-label="Gift collection">
          <div className="drawer-heading"><div><p>Our little universe</p><h2>Choose a gift</h2></div><button type="button" onClick={() => setCollectionOpen(false)} aria-label="Close">×</button></div>
          <div className="scene-list">
            {scenes.map((scene) => (
              <button key={scene.id} type="button" className={activeScene === scene.id ? 'active' : ''} onClick={() => { setActiveScene(scene.id); setCollectionOpen(false) }}>
                <span className="scene-icon">{scene.icon}</span>
                <span><strong>{scene.label}</strong><small>{scene.note}</small></span>
              </button>
            ))}
          </div>
        </aside>
      )}
      {progress !== null && <div className="progress" style={{ transform: `scaleX(${progress})` }} />}
    </main>
  )
}
