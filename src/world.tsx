import { useEffect, useRef, useState, type CSSProperties, type RefObject } from 'react'
import { useReducedMotion } from 'motion/react'
import * as motion from 'motion/react-m'
import { Landscape, Snow, Star, TreeArt } from './art'
import { EllieGame } from './ellie'

const snowmanReplies = [
  'Finally, a website with proper snow coverage.',
  'I asked for a .ie domain. They offered me .ice.',
  'My terms are simple. No meetings above zero.',
  'Please tell Ellie the carrots are for decorative use.',
]

const email = 'laoise@macken.ie'
const url = 'https://macken.ie/'
const ornaments = [
  {title:'Your own website', line:'A little piece of the internet, all yours.', body:'You can turn macken.ie into anything you want. A portfolio, a blog, a photo gallery, a business, or absolutely nothing at all.',x:45,y:33,color:'#b14342'},
  {title:'Your own email address', line:email, body:'Because having your surname after the @ symbol is objectively quite cool. Once forwarding is configured, messages can arrive in your existing inbox.',x:64,y:43,color:'#b58748'},
  {title:'Your digital identity', line:'One name. One address. Yours.', body:'Your very own address on the internet. No random numbers, no usernames already taken, and no need to explain how to spell your email address twice.',x:35,y:55,color:'#9e4f41'},
  {title:'Future possibilities', line:'Today a Christmas present. Tomorrow, who knows?', body:'The domain could become a personal brand, a business, a creative project, or simply the best email address in the group chat.',x:58,y:64,color:'#ac824b'},
  {title:'The ultimate flex', line:'Macken.ie has your name on it.', body:'That’s it. That’s the flex. The domain was purchased for you, and you can take control of the registration when you’re ready.',x:27,y:75,color:'#a93b46'},
]
const letters = [
  ['Important business proposals','Subject: A strategic partnership involving one more mince pie.'],
  ['Christmas dinner negotiations','Subject: Motion to give roast potatoes permanent cabinet status.'],
  ['Urgent friendship matters','Subject: Free for a catch-up? Priority level: exceptionally high.'],
  ['General enquiries of questionable importance','Subject: Is a second pudding a new course or a continuation?'],
]

async function copy(text: string) {
  if (navigator.clipboard?.writeText) {
    try { await navigator.clipboard.writeText(text); return true } catch { /* use the selection fallback */ }
  }
  const previous=document.activeElement
  const input=document.createElement('textarea')
  input.value=text
  input.style.position='fixed'
  input.style.opacity='0'
  input.readOnly=true
  document.body.append(input)
  input.select()
  input.setSelectionRange(0,text.length)
  try { return document.execCommand('copy') }
  catch { return false }
  finally { input.remove(); if(previous instanceof HTMLElement) previous.focus({preventScroll:true}) }
}

function CopyButton() {
  const [status,setStatus]=useState('')
  return <><button className="outline-button" onClick={async()=>setStatus(await copy(email)?'Copied!':'Select the address to copy it.')}>{status==='Copied!'?'✓ Copied address':'Copy email address'}</button><span className={status && status!=='Copied!' ? 'copy-feedback' : 'sr-only'} role="status">{status}</span></>
}

function Globe() {
  const canvas=useRef<HTMLCanvasElement>(null)
  const animation=useRef(0)
  const lastShake=useRef(-Infinity)
  const swipe=useRef<{id:number;x:number;y:number}|null>(null)
  const [jolt,setJolt]=useState(0)
  const [announcement,setAnnouncement]=useState('')
  const particles=useRef(Array.from({length:82},(_,i)=>({x:15+i*77%270,y:19+i*37%236,vx:0,vy:0,r:i%6===0?1.8:.9})))

  function paint() {
    const context=canvas.current?.getContext('2d')
    if (!context) return
    context.clearRect(0,0,300,300)
    context.save()
    context.beginPath()
    context.arc(150,150,148,0,Math.PI*2)
    context.clip()
    context.fillStyle='#fff1d8'
    for (const p of particles.current) {
      context.beginPath()
      context.arc(p.x,p.y,p.r,0,Math.PI*2)
      context.fill()
    }
    context.restore()
  }

  function shake(direction=1) {
    const now=performance.now()
    if(now-lastShake.current<160) return
    lastShake.current=now
    setJolt(n=>n+1)
    setAnnouncement('Snow is swirling inside the globe.')
    cancelAnimationFrame(animation.current)
    const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches
    for (const [i,p] of particles.current.entries()) {
      if(reduce) {p.x=15+(i*79+jolt*31)%270; p.y=25+(i*43+jolt*17)%235}
      p.vx=direction*(1+i%5)*.7+(i%7-3)
      p.vy=-1-i%8*.62
    }
    if(reduce) {paint();return}
    let last=now
    function frame(time:number) {
      const step=Math.min((time-last)/16.7,2)
      last=time
      for(const p of particles.current) {
        p.vx*=Math.pow(.971,step)
        p.vy=Math.min(1.05,p.vy+.043*step)
        p.x+=p.vx*step
        p.y+=p.vy*step
        if(p.x<6||p.x>294) {p.x=Math.max(6,Math.min(294,p.x));p.vx*=-.7}
        if(p.y<6) {p.y=6;p.vy=.35}
        const floor=145+Math.sqrt(Math.max(0,144**2-(p.x-150)**2))
        if(p.y>floor) p.y=floor
      }
      paint()
      if(time-now<4300) animation.current=requestAnimationFrame(frame)
    }
    animation.current=requestAnimationFrame(frame)
  }

  useEffect(()=>{paint();return()=>cancelAnimationFrame(animation.current)},[])

  return <div className="globe-area">
    <button type="button" className="globe-button" aria-label="Shake the Macken snow globe" onClick={()=>shake()} onPointerDown={e=>{if(e.isPrimary){swipe.current={id:e.pointerId,x:e.clientX,y:e.clientY};e.currentTarget.setPointerCapture(e.pointerId)}}} onPointerMove={e=>{
      const active=swipe.current
      if(active?.id!==e.pointerId) return
      if(Math.hypot(e.clientX-active.x,e.clientY-active.y)>28){shake(Math.sign(e.clientX-active.x)||1);swipe.current={id:e.pointerId,x:e.clientX,y:e.clientY}}
    }} onPointerUp={()=>{swipe.current=null}} onPointerCancel={()=>{swipe.current=null}} onLostPointerCapture={()=>{swipe.current=null}}>
      <div className={'globe-shell'+(jolt?(jolt%2?' shaken':' shaken-again'):'')}>
        <div className="globe-glass">
          <svg viewBox="0 0 300 300" aria-hidden="true">
            <defs><linearGradient id="globe-sky" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop stopColor="#111d38"/><stop offset="1" stopColor="#597575"/></linearGradient></defs>
            <rect width="300" height="300" fill="url(#globe-sky)"/><circle cx="212" cy="87" r="24" fill="#f5d59b"/>
            <path d="M0 211 46 147 84 194 139 144 195 201 246 151 300 194V300H0Z" fill="#355357"/>
            <path d="M0 223Q76 188 154 230T300 214V300H0Z" fill="#b7cbc3"/>
            {[[32,229,1],[65,211,.8],[232,228,1.1],[265,215,.74],[87,235,.53]].map(([x,y,s])=><path key={x} transform={`translate(${x} ${y}) scale(${s})`} d="M0-66 17-35 9-37 24-14 12-18 29 0-29 0-12-18-24-14-9-37-17-35Z" fill="#22433e" stroke="#779687"/>)}
            <path d="M119 226v-57m63 57v-57" stroke="#65452f" strokeWidth="6"/><rect x="103" y="161" width="94" height="36" rx="4" fill="#74332c" stroke="#e6c586" strokeWidth="2"/>
            <text x="150" y="185" textAnchor="middle" fontFamily="Georgia,serif" fontSize="16" fontWeight="bold" fill="#fff1ce">MACKEN.IE</text>
            <path d="M0 252Q65 226 139 250T300 238V300H0Z" fill="#d0dad0"/>
          </svg>
          <canvas ref={canvas} width={300} height={300} aria-hidden="true"/>
        </div>
      </div>
      <span className="globe-base"><span>MACKEN · WINTER EDITION</span></span>
    </button>
    <p role="status">{jolt >= 5 ? 'Met Éireann has issued a Status Ellie snow warning.' : 'Shake things up. It’s your domain now.'}</p>
    <span className="sr-only" role="status">{announcement}</span>
  </div>
}

function Certificate() {
  const svg=useRef<SVGSVGElement>(null)
  const [status,setStatus]=useState('')
  async function download() {
    if(!svg.current) return
    const markup=new XMLSerializer().serializeToString(svg.current)
    const source=URL.createObjectURL(new Blob([markup],{type:'image/svg+xml;charset=utf-8'}))
    try {
      const image=new Image()
      await new Promise<void>((resolve,reject)=>{image.onload=()=>resolve();image.onerror=reject;image.src=source})
      const canvas=document.createElement('canvas')
      canvas.width=1600
      canvas.height=1120
      const context=canvas.getContext('2d')
      if(!context) throw new Error('Canvas unavailable')
      context.drawImage(image,0,0,canvas.width,canvas.height)
      const png=await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,'image/png'))
      if(!png) throw new Error('PNG unavailable')
      const href=URL.createObjectURL(png)
      const link=document.createElement('a')
      link.href=href
      link.download='Laoise-Macken-Christmas-Certificate.png'
      document.body.append(link)
      link.click()
      link.remove()
      window.setTimeout(()=>URL.revokeObjectURL(href),30000)
      setStatus('Certificate image downloaded.')
    } catch {setStatus('The image could not be downloaded. You can still print the certificate.')}
    finally {URL.revokeObjectURL(source)}
  }

  async function share() {
    if(navigator.share) {
      try {await navigator.share({title:'A Christmas delivery',text:'A little Christmas magic, specially wrapped.',url});return}
      catch(error) {if(error instanceof DOMException && error.name==='AbortError') return}
    }
    setStatus(await copy(url)?'Website link copied.':url)
  }

  return <section id="certificate" className="chapter certificate-section">
    <div className="chapter-heading"><div className="eyebrow"><Star size={14}/> FROM THE NORTH POLE ARCHIVES</div><h2>In writing.</h2></div>
    <div className="certificate">
      <svg ref={svg} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 560" role="img" aria-labelledby="cert-title cert-desc">
        <title id="cert-title">Certificate of Digital Empire</title>
        <desc id="cert-desc">This is to certify that Laoise Macken has been gifted the domain MACKEN.IE for Christmas 2026. With all associated bragging rights and infinite theoretical possibilities. Signed, Santa’s Department of Digital Acquisitions.</desc>
        <defs>
          <radialGradient id="parchment"><stop stopColor="#fff6df"/><stop offset="1" stopColor="#e5cba0"/></radialGradient>
          <linearGradient id="cert-gold" x2=".8" y2="1" gradientUnits="objectBoundingBox"><stop stopColor="#69471e"/><stop offset=".42" stopColor="#aa7939"/><stop offset=".6" stopColor="#805222"/><stop offset="1" stopColor="#69471e"/></linearGradient>
          <radialGradient id="wax" cx=".34" cy=".25" r=".8"><stop stopColor="#b05848"/><stop offset=".57" stopColor="#8d302c"/><stop offset="1" stopColor="#671b26"/></radialGradient>
          <path id="cert-corner" d="M0 90V0h90M7 77V7h70M13 43c10-1 16-8 15-15 7 1 14-5 15-15M17 17q20-5 14 14-19 6-14-14Z"/>
        </defs>
        <rect width="800" height="560" fill="url(#parchment)"/>
        <rect x="23" y="23" width="754" height="514" fill="none" stroke="#a47a49" strokeWidth="1.5"/>
        <rect x="33" y="33" width="734" height="494" fill="none" stroke="#b89460" strokeWidth=".8"/>
        {[['translate(44 44)'],['translate(756 44) scale(-1 1)'],['translate(44 516) scale(1 -1)'],['translate(756 516) scale(-1)']].map(([transform])=><use key={transform} href="#cert-corner" transform={transform} fill="none" stroke="#a47a49"/>)}
        <path d="M400 57q4 17 22 22-18 4-22 22-4-18-22-22 18-5 22-22Z" fill="#a5753c"/>
        <g textAnchor="middle" fill="#51392b" fontFamily="Georgia, serif">
          <text x="400" y="125" fontSize="13" letterSpacing="5">CHRISTMAS 2026</text>
          <text x="400" y="166" fontSize="26" letterSpacing="2">CERTIFICATE OF DIGITAL EMPIRE</text>
          <path d="M215 186h370" stroke="#b89460"/>
          <text x="400" y="219" fontSize="18" fontStyle="italic">This is to certify that</text>
          <text x="400" y="277" fontSize="53" fontStyle="italic">Laoise Macken</text>
          <text x="400" y="311" fontSize="18">has been gifted the domain</text>
          <text x="400" y="371" fill="#fff0c8" fontSize="53" letterSpacing="3">MACKEN.IE</text>
          <text x="400" y="369" fill="url(#cert-gold)" fontSize="53" letterSpacing="3">MACKEN.IE</text>
          <text x="400" y="402" fontSize="17">for Christmas 2026.</text>
          <text x="400" y="433" fontSize="15" fontStyle="italic">With all associated bragging rights and infinite theoretical possibilities.</text>
          <text x="385" y="484" fontSize="16" fontStyle="italic">Santa’s Department of Digital Acquisitions</text>
        </g>
        <path d="m655 468-10 49 16-10 12 13 3-41m15-10 16 44-17-7-9 15-7-39" fill="#74312c"/>
        <path d="M674 427q9-5 17 1 11-1 15 10 9 8 5 17 4 11-5 18-3 12-15 13-10 8-19 1-13 2-18-9-11-4-10-16-7-9-1-19 0-12 12-14 8-8 19-2Z" fill="url(#wax)" stroke="#692d28" strokeWidth="2"/>
        <circle cx="677" cy="456" r="23" fill="none" stroke="#d18a71" opacity=".64"/>
        <path d="M677 439q2 14 17 17-15 3-17 17-3-14-17-17 14-3 17-17Z" fill="#edb88a"/>
      </svg>
    </div>
    <div className="button-row"><button className="gold-button" onClick={download}>Download certificate <span aria-hidden="true">↓</span></button><button className="outline-button" onClick={share}>Share website</button><button className="quiet" onClick={()=>window.print()}>Print</button></div>
    <p className="action-status" role="status">{status}</p>
  </section>
}

export function World({heading,chime,replay}:{heading:RefObject<HTMLHeadingElement|null>;chime:()=>void;replay:()=>void}) {
  const reduce=useReducedMotion()
  const [selected,setSelected]=useState<number|null>(null)
  const [visited,setVisited]=useState<number[]>([])
  const [letter,setLetter]=useState<number|null>(null)
  const [snowmanVisits,setSnowmanVisits]=useState(0)
  const lit=visited.length===ornaments.length
  const ornament=selected===null ? null : ornaments[selected]

  function select(index:number) {
    setSelected(index)
    setVisited(previous=>previous.includes(index)?previous:[...previous,index])
    chime()
  }

  return <main className="world">
    <motion.section className="world-intro" initial={reduce?false:{opacity:0,y:9}} animate={{opacity:1,y:0}} transition={{duration:reduce?0:.55}}>
      <div className="eyebrow"><Star size={14}/> THE CHRISTMAS WORLD</div>
      <h1 ref={heading} tabIndex={-1}>Welcome to <em>Macken.ie.</em></h1>
      <p>A very small corner of the internet with some very big possibilities.</p>
      <nav aria-label="Christmas world"><a href="#tree">The tree</a><a href="#globe">Snow globe</a><a href="#certificate">Certificate</a><a href="#post">North Pole post</a><a href="#games">Games</a></nav>
    </motion.section>
    <section id="tree" className="chapter tree-section">
      <div className="chapter-heading"><div className="eyebrow"><Star size={14}/> THE CHRISTMAS TREE</div><h2>Branching out.</h2><p>Open the five baubles to see where your domain could take you.</p></div>
      <div className="tree-layout">
        <div className={`tree-stage ${lit?'is-lit':''}`}>
          <TreeArt lit={lit}/>
          {ornaments.map((item,i)=><button key={item.title} className="bauble" style={{left:item.x+'%',top:item.y+'%','--bauble':item.color} as CSSProperties} aria-label={item.title} aria-pressed={selected===i} aria-controls="ornament-detail" onClick={()=>select(i)}><Star size={18}/></button>)}
        </div>
        <div className="ornament-detail" id="ornament-detail">
          <div className="detail-heading"><span className="eyebrow">THE ORNAMENTS</span><span>{visited.length} / 5 opened</span></div>
          <div className="ornament-list">{ornaments.map((item,i)=><button key={item.title} aria-pressed={selected===i} onClick={()=>select(i)}>{visited.includes(i)?'✦':'◇'} <span>{item.title}</span></button>)}</div>
          {ornament && <motion.div key={ornament.title} className="ornament-story" initial={reduce?false:{opacity:0}} animate={{opacity:1}} transition={{duration:reduce?0:.18}}><h3>{ornament.line}</h3><p>{ornament.body}</p>{selected===1&&<CopyButton/>}</motion.div>}
          <p className="tree-secret" role="status">{lit?'All five are lit. Santa’s board has unanimously approved your empire.':''}</p>
        </div>
      </div>
    </section>
    <section id="globe" className="chapter globe-section">
      <div className="chapter-heading"><div className="eyebrow"><Star size={14}/> THE MACKEN SNOW GLOBE</div><h2>A small world of your own.</h2><p>Give it a tap or swipe.</p></div>
      <Globe/>
    </section>
    <Certificate/>
    <section id="post" className="chapter post-section">
      <div className="chapter-heading"><div className="eyebrow"><Star size={14}/> NORTH POLE COMMUNICATIONS DEPARTMENT</div><h2>Direct line to the CEO.</h2><p>Prestigious correspondence starts here.</p></div>
      <div className="email-panel"><p>{email}</p><CopyButton/><small>Once email forwarding is configured, messages sent here can arrive in your existing inbox.</small></div>
      <div className="letter-grid">{letters.map(([title,body],i)=><button key={title} className="letter" aria-expanded={letter===i} onClick={()=>{setLetter(letter===i?null:i);chime()}}><span className="letter-icon" aria-hidden="true">✉</span><span>{title}</span>{letter===i&&<motion.small initial={reduce?false:{opacity:0}} animate={{opacity:1}}>{body}</motion.small>}</button>)}</div>
    </section>
    <EllieGame/>
    <section className="closing">
      <Landscape closing/><Snow count={24}/>
      <div className="closing-copy"><div className="eyebrow"><Star size={18}/></div><h2>Merry Christmas,<br/><em>Laoise.</em></h2><p>Most people get socks.<br/>You got an entire domain.</p><p>Use it wisely. Or don’t. It’s yours.</p><p className="signature">Love,<br/>Your Secret Santa 🎅</p><button className="outline-button" onClick={replay}>Unwrap it again</button></div>
      <button className="snowman" aria-label="Say hello to the snowman" onClick={()=>{setSnowmanVisits(visits=>visits+1);chime()}}><svg viewBox="0 0 65 77" width="58" aria-hidden="true"><path d="m42 53 17-16m-40 19L6 42" stroke="#bea174" strokeWidth="2"/><circle cx="32" cy="53" r="20" fill="#d9e4db"/><circle cx="32" cy="27" r="14" fill="#f1f0d9"/><path d="M17 19h30M23 18V7h18v11" stroke="#53373a" strokeWidth="5"/><path d="m21 38 22 2-1 5-22-2z" fill="#ae4946"/><circle cx="28" cy="25" r="1.5"/><circle cx="37" cy="25" r="1.5"/><path d="m33 28 10 3-10 2z" fill="#bf7044"/></svg></button>
      {snowmanVisits>0&&<div className="snowman-note" role="status">{snowmanReplies[(snowmanVisits-1)%snowmanReplies.length]}</div>}
    </section>
    <footer className="world-footer"><span>Christmas 2026 · Made for Laoise</span><details><summary>Corporate disclaimer</summary><p>Santa’s Department of Digital Acquisitions accepts no liability for excessive surname pride, imprudent mince pie spending, or the sudden urge to put “CEO” on a business card.</p><details className="footer-accounts"><summary>North Pole expense claim</summary><p>Gift wrapping: one ribbon. Research: three mince pies. Witness: Ellie, who has declined to comment.</p></details></details></footer>
  </main>
}
