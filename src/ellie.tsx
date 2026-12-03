import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { Star } from './art'
import { paintStreet, type Street } from './ellie-art'

import { TeaSteward } from './tea-steward'

type Mode = 'ready' | 'running' | 'paused' | 'caught'
type Run = Street & { target: number; airborne: number; nextRow: number; stars: number }
const chaseReports = [
  'Ellie got caught!',
  'The bollard has retained a solicitor.',
  'Ellie blames the headwind.',
  'The chaser has requested a tea break.',
]
const BEST = 'macken-ellie-best'
const CONTACT = .105
const JUMP_TIME = .85

function makeRun(): Run {
  return {
    distance: 0, lane: 0, chaseLane: .36, jump: 0, airborne: 0, target: 0, nextRow: 1.1, stars: 0,
    objects: [{ lane: 0, depth: .65, kind: 'star' }, { lane: -1, depth: .9, kind: 'barrier' }],
  }
}

function readBest() {
  try { return Math.max(0, Number(localStorage.getItem(BEST)) || 0) } catch { return 0 }
}

function scoreRun(run: Run) {
  return Math.floor(run.distance) + run.stars * 25
}

function nextRow(run: Run) {
  const safe = Math.floor(Math.random() * 3) - 1
  run.objects.push({ lane: safe, depth: 1, kind: 'star' })
  const blocked = [-1, 0, 1].filter(lane => lane !== safe)
  const count = run.distance > 185 && Math.random() < .55 ? 2 : 1
  if (Math.random() < .5) blocked.reverse()
  for(const lane of blocked.slice(0,count)) run.objects.push({ lane, depth: 1, kind: 'barrier' })
}

export function EllieGame() {
  const [mode, setMode] = useState<Mode>('ready')
  const [score, setScore] = useState(0)
  const [stars, setStars] = useState(0)
  const [best, setBest] = useState(readBest)
  const [newBest, setNewBest] = useState(false)
  const [finishedRuns, setFinishedRuns] = useState(0)
  const canvas = useRef<HTMLCanvasElement>(null)
  const arena = useRef<HTMLDivElement>(null)
  const action = useRef<HTMLButtonElement>(null)
  const run = useRef<Run>(makeRun())
  const bestScore = useRef(best)
  const touch = useRef<{ id: number; x: number; y: number; swiped: boolean } | null>(null)

  function begin() {
    if(mode !== 'paused') {
      run.current = makeRun()
      setScore(0)
      setStars(0)
      setNewBest(false)
    }
    setMode('running')
    arena.current?.focus({preventScroll:true})
  }

  function steer(direction: -1 | 0 | 1) {
    if(mode !== 'running') return
    const current = run.current
    if(direction) current.target = Math.max(-1, Math.min(1, current.target + direction))
    else if(current.airborne === 0) current.airborne = JUMP_TIME
  }

  function keys(event: KeyboardEvent) {
    if (event.altKey || event.ctrlKey || event.metaKey) return
    if (event.key === 'Escape' && mode === 'running') {
      event.preventDefault()
      setMode('paused')
      return
    }
    if (mode !== 'running' || event.target instanceof HTMLButtonElement) return
    if (!['ArrowLeft','ArrowRight','ArrowUp',' '].includes(event.key)) return
    event.preventDefault()
    if(event.repeat) return
    steer(event.key==='ArrowLeft'?-1:event.key==='ArrowRight'?1:0)
  }

  function pointerStart(event: PointerEvent<HTMLCanvasElement>) {
    if (mode !== 'running' || !event.isPrimary || event.button !== 0) return
    touch.current={id:event.pointerId,x:event.clientX,y:event.clientY,swiped:false}
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function pointerMove(event: PointerEvent<HTMLCanvasElement>) {
    const active=touch.current
    if (active?.id !== event.pointerId || active.swiped) return
    const x=event.clientX-active.x
    const y=event.clientY-active.y
    if(Math.max(Math.abs(x), Math.abs(y)) < 25) return
    active.swiped=true
    if(Math.abs(x)>=Math.abs(y)) steer(x<0?-1:1)
    else if(y<0) steer(0)
  }

  function pointerEnd(event: PointerEvent<HTMLCanvasElement>) {
    const active=touch.current
    if(active?.id!==event.pointerId) return
    touch.current=null
    if(!active.swiped && event.type==='pointerup') steer(0)
  }

  useEffect(()=>{
    const item=canvas.current
    const ctx=item?.getContext('2d')
    if(!item || !ctx) return
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2)
    item.width = 480 * pixelRatio
    item.height = 570 * pixelRatio
    ctx.setTransform(pixelRatio,0,0,pixelRatio,0,0)
    const current=run.current
    const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches
    paintStreet(ctx,current,false)
    if(mode!=='running') return

    let frame=0
    let last=performance.now()
    let lastHud=0

    function step(now: number) {
      const dt=Math.min((now-last)/1000,.035)
      last=now
      const speed=.39+Math.min(current.distance/2200,.31)
      current.distance+=speed*dt*95
      current.lane+=(current.target-current.lane)*(1-Math.exp(-22*dt))
      current.chaseLane+=(current.lane+.27-current.chaseLane)*(1-Math.exp(-4*dt))
      current.airborne=Math.max(0,current.airborne-dt)
      current.jump=Math.sin(current.airborne/JUMP_TIME*Math.PI)*72
      current.nextRow-=dt
      if(current.nextRow<=0) {
        nextRow(current)
        current.nextRow=1+Math.max(0,.43-current.distance/1800)
      }
      let hit=false
      for(const item of current.objects) {
        const previous=item.depth
        item.depth-=speed*dt
        if(previous>CONTACT && item.depth<=CONTACT && Math.abs(current.lane-item.lane)<.43) {
          if(item.kind==='barrier' && current.jump<29) hit=true
          if(item.kind==='star' && current.jump<37) {
            current.stars++
            item.depth=-1
          }
        }
      }
      current.objects=current.objects.filter(item=>item.depth>-.09)
      paintStreet(ctx!,current,!reduce)
      if(hit) {
        const total=scoreRun(current)
        setScore(total)
        setStars(current.stars)
        if(total>bestScore.current) {
          bestScore.current=total
          setBest(total)
          setNewBest(true)
          try { localStorage.setItem(BEST,String(total)) } catch { /* play without storage */ }
        }
        touch.current=null
        setFinishedRuns(count=>count+1)
        setMode('caught')
        return
      }
      if(now-lastHud>100) {
        lastHud=now
        setScore(scoreRun(current))
        setStars(current.stars)
      }
      frame=requestAnimationFrame(step)
    }

    function onVisibility() {
      if(document.hidden) {
        touch.current=null
        setMode('paused')
      }
    }
    document.addEventListener('visibilitychange',onVisibility)
    frame=requestAnimationFrame(step)
    return ()=>{
      cancelAnimationFrame(frame)
      document.removeEventListener('visibilitychange',onVisibility)
    }
  },[mode])

  useEffect(()=>{
    if (mode === 'paused' || mode === 'caught') action.current?.focus({preventScroll:true})
  },[mode])

  return <section id="games" className="chapter games-section">
    <div className="chapter-heading">
      <div className="eyebrow"><Star size={14}/> GAMES</div>
      <h2>Ellie’s Dublin Dash.</h2>
      <p>Ellie has a head start along the Liffey. Keep it that way.</p>
    </div>
    <div className="dash-machine" onKeyDown={keys}>
      <div className="dash-hud">
        <span>Score <strong>{score}</strong></span><span>Stars <strong>{stars}</strong></span><span>Best <strong>{best}</strong></span>
        {mode==='running'&&<button type="button" onClick={()=>{touch.current=null;setMode('paused')}}>Pause</button>}
      </div>
      <div ref={arena} className={'dash-arena'+(mode==='running'?' dash-running':'')} tabIndex={-1} aria-label="Ellie’s Dublin Dash play area" aria-describedby="dash-instructions">
        <canvas ref={canvas} width={480} height={570} onPointerDown={pointerStart} onPointerMove={pointerMove} onPointerUp={pointerEnd} onPointerCancel={pointerEnd} onLostPointerCapture={pointerEnd} aria-hidden="true"/>
        {mode!=='running' && <div className="dash-overlay">
          <div className="dash-card">
            <p className="dash-place">DUBLIN QUAYS · CHRISTMAS EVE</p>
            <h3>{mode==='caught'?chaseReports[(finishedRuns-1)%chaseReports.length]:mode==='paused'?'Taking a breather?':'Ready, Ellie?'}</h3>
            <p role="status">{mode==='caught'?`${score} points · ${stars} ${stars===1?'star':'stars'}${newBest?' · New best!':''}`:mode==='paused'?'The quays can wait.':'Dodge roadblocks and collect Christmas stars.'}</p>
            <button ref={action} className="gold-button" type="button" onClick={begin}>{mode==='caught'?'Run again':mode==='paused'?'Resume run':'Start the chase'} <span aria-hidden="true">→</span></button>
          </div>
        </div>}
      </div>
      <div className="dash-controls" aria-label="Game controls">
        <button type="button" aria-label="Move left" onClick={()=>steer(-1)} disabled={mode!=='running'}>←</button>
        <button type="button" onClick={()=>steer(0)} disabled={mode!=='running'}>↑ Jump</button>
        <button type="button" aria-label="Move right" onClick={()=>steer(1)} disabled={mode!=='running'}>→</button>
      </div>
    </div>
    <p id="dash-instructions" className="dash-instructions">Swipe left or right to change lanes. Tap or swipe up to jump. On a keyboard, use the arrows or space.</p>
    <TeaSteward/>
  </section>
}
