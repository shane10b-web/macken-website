import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { createRoot } from 'react-dom/client'
import { LazyMotion, domAnimation, useReducedMotion } from 'motion/react'
import * as motion from 'motion/react-m'
import '@fontsource-variable/fraunces'
import '@fontsource-variable/fraunces/wght-italic.css'
import '@fontsource-variable/manrope'
import { GiftArt, Landscape, Snow, Star } from './art'
import { World } from './world'
import './style.css'

type Stage = 'wrapped' | 'untied' | 'opening' | 'reveal' | 'world'
const HOLD_MS = 1500
const STORAGE_KEY = 'macken-present-opened'

function SoundIcon({ enabled }: {enabled:boolean}) {
  return <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 10h4l5-4v12l-5-4H4z"/>{enabled?<path d="M16 9q3 3 0 6m2-8q5 5 0 10"/>:<path d="m16 10 4 4m0-4-4 4"/>}</svg>
}

function App() {
  const [stage,setStage] = useState<Stage>('wrapped')
  const [returning,setReturning] = useState(() => {
    try { return localStorage.getItem(STORAGE_KEY) === 'yes' } catch { return false }
  })
  const [sound,setSound] = useState(false)
  const [flying,setFlying] = useState(false)
  const [holding,setHolding] = useState(false)
  const [dragging,setDragging] = useState(false)
  const [drag,setDrag] = useState(0)
  const reduce = useReducedMotion()
  const audio = useRef<AudioContext | null>(null)
  const masterGain = useRef<GainNode | null>(null)
  const pointer = useRef<{id:number; x:number; y:number} | null>(null)
  const holdTimer = useRef<number | undefined>(undefined)
  const sequenceTimer = useRef<number | undefined>(undefined)
  const flyTimer = useRef<number | undefined>(undefined)
  const stageRef = useRef<Stage>('wrapped')
  const stageHeading = useRef<HTMLHeadingElement>(null)
  const gesture = useRef<HTMLButtonElement>(null)
  const starPresses = useRef(0)

  function play(kind: 'ribbon' | 'open' | 'reveal' | 'chime', enabled = sound) {
    if (!enabled || !audio.current || !masterGain.current || masterGain.current.gain.value === 0) return
    const context = audio.current
    void context.resume().catch(() => {})
    const notes = {ribbon:[392,523.25],open:[261.63,392,523.25,659.25],reveal:[523.25,659.25,783.99,1046.5,783.99],chime:[659.25,880]}[kind]
    notes.forEach((frequency,i)=>{
      const oscillator=context.createOscillator()
      const gain=context.createGain()
      const start=context.currentTime+i*.092
      oscillator.type = i%2 ? 'sine' : 'triangle'
      oscillator.frequency.value=frequency
      gain.gain.setValueAtTime(.001,start)
      gain.gain.exponentialRampToValueAtTime(.075,start+.035)
      gain.gain.exponentialRampToValueAtTime(.001,start+.48)
      oscillator.connect(gain).connect(masterGain.current!)
      oscillator.start(start)
      oscillator.stop(start+.5)
    })
  }

  function toggleSound() {
    if (!sound) {
      const SafariAudio = (window as Window & {webkitAudioContext?:typeof AudioContext}).webkitAudioContext
      const Audio = window.AudioContext || SafariAudio
      if (Audio) {
        try {
          audio.current ??= new Audio()
          if (!masterGain.current) {
            masterGain.current = audio.current.createGain()
            masterGain.current.connect(audio.current.destination)
          }
          masterGain.current.gain.value = 1
          play('chime',true)
        } catch { return }
      } else return
    }
    if (sound && masterGain.current) masterGain.current.gain.value = 0
    setSound(!sound)
  }

  function changeStage(next: Stage) {
    stageRef.current=next
    setStage(next)
  }

  function endGesture() {
    window.clearTimeout(holdTimer.current)
    holdTimer.current=undefined
    pointer.current=null
    setHolding(false)
    setDragging(false)
    setDrag(0)
  }

  function untie() {
    if (stageRef.current !== 'wrapped') return
    endGesture()
    play('ribbon')
    changeStage('untied')
  }

  function open() {
    if (stageRef.current !== 'untied') return
    endGesture()
    play('open')
    changeStage('opening')
    sequenceTimer.current=window.setTimeout(()=>{
      try { localStorage.setItem(STORAGE_KEY,'yes') } catch { /* storage is optional */ }
      setReturning(true)
      changeStage('reveal')
      play('reveal')
    },reduce?160:1800)
  }

  function start(e:PointerEvent<HTMLButtonElement>) {
    if (!e.isPrimary || e.button !== 0 || pointer.current || (stage !== 'wrapped' && stage !== 'untied')) return
    pointer.current={id:e.pointerId,x:e.clientX,y:e.clientY}
    e.currentTarget.setPointerCapture(e.pointerId)
    if (stage === 'wrapped') setDragging(true)
    if (stage === 'untied') {
      setHolding(true)
      holdTimer.current=window.setTimeout(open,HOLD_MS)
    }
  }

  function move(e:PointerEvent<HTMLButtonElement>) {
    const active=pointer.current
    if (!active || e.pointerId !== active.id) return
    const dx=e.clientX-active.x
    if (stage === 'wrapped') {
      setDrag(Math.max(-90,Math.min(90,dx)))
      if (Math.abs(dx) >= 65) untie()
    }
    if (stage === 'untied' && Math.hypot(dx,e.clientY-active.y) > 30) endGesture()
  }

  function finish(e:PointerEvent<HTMLButtonElement>) {
    if (e.pointerId === pointer.current?.id) endGesture()
  }

  function starClick() {
    starPresses.current++
    if (starPresses.current !== 5) return
    starPresses.current=0
    setFlying(true)
    window.clearTimeout(flyTimer.current)
    flyTimer.current=window.setTimeout(()=>setFlying(false),4300)
    play('chime')
  }

  function navigate(next: Stage) {
    endGesture()
    window.clearTimeout(sequenceTimer.current)
    changeStage(next)
    if (location.hash) history.replaceState(null,'',location.pathname+location.search)
    window.scrollTo({top:0,behavior:'instant'})
    requestAnimationFrame(()=>stageHeading.current?.focus({preventScroll:true}))
  }

  useEffect(()=>{
    if (stage === 'reveal') stageHeading.current?.focus()
    if (stage === 'untied' && document.activeElement instanceof HTMLButtonElement && document.activeElement.dataset.gesture) gesture.current?.focus({preventScroll:true})
  },[stage])

  useEffect(()=>{
    const cancel=()=>{ if(document.hidden) endGesture() }
    document.addEventListener('visibilitychange',cancel)
    return ()=>{
      document.removeEventListener('visibilitychange',cancel)
      window.clearTimeout(holdTimer.current)
      window.clearTimeout(sequenceTimer.current)
      window.clearTimeout(flyTimer.current)
    }
  },[])

  const isBox=stage === 'wrapped' || stage === 'untied' || stage === 'opening'

  return <div className={`app stage-${stage}`}>
    {isBox && <><Landscape/><Snow/></>}
    <header className="masthead flex items-center justify-between">
      <button type="button" className="brand flex items-center" onClick={starClick} aria-label="Christmas star">
        <span className="brand-mark"><Star size={17}/></span><span>THE CHRISTMAS DELIVERY<small>CHRISTMAS 2026</small></span>
      </button>
      <div className="header-actions flex items-center">
        {stage==='world' && <button className="quiet header-replay" onClick={()=>navigate('wrapped')}>Replay gift</button>}
        <button className="audio flex items-center" type="button" onClick={toggleSound} aria-pressed={sound}><SoundIcon enabled={sound}/><span>Sound {sound?'on':'off'}</span></button>
      </div>
    </header>
    {flying && <div className="santa" role="status"><svg width="75" height="33" viewBox="0 0 75 33" fill="none" aria-hidden="true"><path d="M3 29h49q12 0 18-7M14 24v5m29-5v5" stroke="#efcb85" strokeWidth="2"/><path d="M6 13q13 4 21 0 8 12 34 1L51 25H13Z" fill="#a53c3c" stroke="#e3b776"/><circle cx="36" cy="10" r="5" fill="#f1cc9c"/><path d="m28 8 4-7 10 7z" fill="#c4574e"/><path d="M31 10q5 6 10 0l-2 6-7-2z" fill="#fff1d2"/><path d="M0 9h12M3 4h17" stroke="#efcb85" strokeLinecap="round"/></svg>Santa sends his regards.</div>}
    {isBox && <main className="opening">
      <div className="opening-copy">
        <div className="eyebrow"><span/> A CHRISTMAS EVE DELIVERY <span/></div>
        <h1 ref={stageHeading} tabIndex={-1}>Laoise, you’ve got<br/><em>something special.</em></h1>
        <p>Not every Christmas present comes in a box.</p>
      </div>
      <div className={`gift-frame ${dragging?'is-dragging':''}`} style={{'--drag':drag+'px','--tilt':drag/22+'deg'} as CSSProperties}>
        <div className="gift-halo"/>
        <div className="orbit orbit-outer"/><div className="orbit orbit-inner"/>
        <div className="gift-stars"><Star size={17}/><Star size={10}/><Star size={12}/><Star size={8}/></div>
        <div className="gift-main"><GiftArt/></div>
        <span className="sr-only">To: Laoise. From: Secret Santa 🎅</span>
        {stage !== 'opening' && <button ref={gesture} data-gesture="true" className="gift-hit" aria-label={stage==='wrapped'?'Untie the ribbon':'Open your gift'} onPointerDown={start} onPointerMove={move} onPointerUp={finish} onPointerCancel={finish} onLostPointerCapture={finish} onClick={e=>{if(e.detail===0) (stage==='wrapped'?untie:open)()}} onContextMenu={e=>e.preventDefault()}/>}
        {holding && <svg className="hold-ring" viewBox="0 0 76 76" aria-hidden="true"><circle cx="38" cy="38" r="34"/><circle cx="38" cy="38" r="34" pathLength="1"/></svg>}
        {stage==='opening' && <div className="rising" aria-hidden="true">{Array.from({length:26},(_,i)=><i key={i} style={{'--x':((i*73)%290-145)+'px','--y':-(75+(i*31)%230)+'px',animationDelay:i%8*.055+'s'} as CSSProperties}/>)}</div>}
      </div>
      <div className="gift-controls">
        <p className="invitation">{stage==='wrapped'?'Unwrap your present.':stage==='untied'?'One more thing…':'A little Christmas magic…'}</p>
        {stage!=='opening' && <button data-gesture="true" className={`gesture-control ${stage==='untied'?'hold-control':''}`} onPointerDown={start} onPointerMove={move} onPointerUp={finish} onPointerCancel={finish} onLostPointerCapture={finish} onClick={e=>{if(e.detail===0) (stage==='wrapped'?untie:open)()}} onContextMenu={e=>e.preventDefault()}>
          <span className="gesture-icon" style={{transform:stage==='wrapped'?`translateX(${drag*.55}px)`:undefined}}>{stage==='wrapped'?'↔':<Star size={16}/>}</span>
          <span>{stage==='wrapped'?'Slide to unwrap.':'Press and hold to open your gift.'}</span>{stage==='wrapped'&&<span className="gesture-arrow" aria-hidden="true">›</span>}
        </button>}
        {stage!=='opening' && <button className="quiet fallback" onClick={stage==='wrapped'?untie:open}>{stage==='wrapped'?'Tap to untie instead':'Tap to open instead'}</button>}
        {returning && stage==='wrapped' && <button className="quiet return-link" onClick={()=>navigate('world')}>Go straight to the Christmas world →</button>}
      </div>
      <div className="delivery-footer" aria-hidden="true"><span/> <Star size={10}/> <span/></div>
    </main>}
    {stage==='reveal' && <main className="reveal">
      <Snow count={45}/>
      <div className="confetti" aria-hidden="true">{Array.from({length:45},(_,i)=><i key={i} style={{'--x':((i*97)%950-475)+'px','--y':((i*79)%680-380)+'px','--spin':(i*91)+'deg',animationDelay:i%10*.045+.78+'s'} as CSSProperties}/>)}</div>
      <motion.div className="reveal-copy" initial={{opacity:0}} animate={{opacity:1}} transition={{duration:reduce?0:.65}}>
        <div className="reveal-star"><Star size={42}/></div>
        <h1 ref={stageHeading} tabIndex={-1} className="eyebrow">SURPRISE, LAOISE.</h1>
        <p className="reveal-intro">You now have your very own corner of the internet.</p>
        <motion.p className="domain" initial={reduce?false:{opacity:0,scale:.9,filter:'blur(10px)'}} animate={{opacity:1,scale:1,filter:'blur(0px)'}} transition={{delay:reduce?0:.64,duration:reduce?0:.9,ease:'easeOut'}}>MACKEN.IE</motion.p>
        <p className="reveal-line">Your name. Your website. Your digital home.</p>
        <p className="reveal-detail">This Christmas, you’ve been gifted your very own .ie domain.</p>
        <button className="gold-button" onClick={()=>navigate('world')}>Explore your new digital empire <span aria-hidden="true">→</span></button>
      </motion.div>
    </main>}
    {stage==='world' && <World heading={stageHeading} chime={()=>play('chime')} replay={()=>navigate('wrapped')}/>}
  </div>
}

createRoot(document.getElementById('root')!).render(<LazyMotion features={domAnimation}><App/></LazyMotion>)
