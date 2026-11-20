import { useId } from 'react'

export function Star({ size = 18 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 32 32" fill="currentColor" aria-hidden="true"><path d="M16 0Q18 14 32 16Q18 18 16 32Q14 18 0 16Q14 14 16 0Z"/></svg>
}

export function Landscape({ closing = false }: { closing?: boolean }) {
  const id = useId()
  return <svg className="landscape" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id={id+'sky'} x2="0" y2="1" gradientUnits="objectBoundingBox"><stop stopColor="#09131c"/><stop offset=".64" stopColor="#183135"/><stop offset="1" stopColor="#34423b"/></linearGradient>
      <radialGradient id={id+'halo'}><stop stopColor="#b8a376" stopOpacity=".24"/><stop offset="1" stopColor="#b8a376" stopOpacity="0"/></radialGradient>
      <linearGradient id={id+'snow'} x2="0" y2="1" gradientUnits="objectBoundingBox"><stop stopColor="#465955"/><stop offset="1" stopColor="#11262a"/></linearGradient>
      <g id={id+'pine'}><path d="M0 0 13 26 7 25 22 48 13 46 30 70 19 67 37 94 4 90 4 102-4 102-4 90-37 94-19 67-30 70-13 46-22 48-7 25-13 26Z"/><path d="m0 4-9 20 8-4m-2 17-15 9 13-3m1 16-22 9 21-4m1 15-25 10 23-3" stroke="#bcd0be" opacity=".23" fill="none" strokeWidth="1.5"/></g>
    </defs>
    <rect width="1440" height="900" fill={'url(#'+id+'sky)'}/>
    <ellipse cx="720" cy="467" rx="550" ry="355" fill={'url(#'+id+'halo)'}/>
    {Array.from({length:115}, (_,i) => <circle key={i} cx={(i*127.31)%1440} cy={(i*61.77)%690} r={i%10===0 ? 1.7 : .85} fill={i%9===0 ? '#f7d89a' : '#e4ede4'} opacity={.17+(i%7)*.1}/>)}
    {[[337,260],[1108,232],[498,153],[936,353],[698,82]].map(([x,y],i)=><path key={i} transform={`translate(${x} ${y}) scale(${i%2?.65:1})`} d="M0-10Q1-1 10 0Q1 1 0 10Q-1 1-10 0Q-1-1 0-10Z" fill="#eac993" opacity=".8"/>)}
    {closing && <circle cx="928" cy="310" r="43" fill="#f3d7a0"/>}
    <path d="M0 607Q175 525 323 634T625 681Q883 603 1044 625T1440 565V900H0Z" fill="#284044"/>
    <path d="M0 679Q229 630 465 730T904 711Q1174 628 1440 685V900H0Z" fill={'url(#'+id+'snow)'}/>
    <path d="M0 764Q219 682 476 783T1010 770Q1240 702 1440 787V900H0Z" fill="#253b3e"/>
    {Array.from({length:44}, (_,i)=>{
      const side=i<22?1:-1
      const n=i%22
      const x=720+side*(186+n*24+((i*29)%53))
      const scale=.37+n*.047+(i%4)*.14
      const y=730+(i*23)%85-102*scale
      return <use key={i} href={'#'+id+'pine'} transform={`translate(${x} ${y}) scale(${scale})`} fill={['#172f34','#203a3e','#12282d','#193438'][i%4]} />
    })}
    {[[132,730,1],[207,752,.7],[285,769,.65],[531,815,.46],[981,768,.5],[1146,733,.82],[1223,745,.58],[1278,725,1]].map(([x,y,scale],i)=>
      <g key={x} transform={`translate(${x} ${y}) scale(${scale})`} opacity={i===3?.53:.82}>
        <path d="M-23 1H23V30H-23Z" fill="#1a2b2e"/>
        <path d="M-27 4 0-20 28 4Z" fill="#12252b" stroke="#71847e" strokeWidth="2"/>
        <path d="M-14 11h6v8h-6zm21 0h6v8H7z" fill="#dfab66"/>
        <path d="M-11 11v8m21-8v8" stroke="#684c3a" strokeWidth=".8"/>
        <path d="M-30 31q17-4 29-1t31 0" stroke="#71847e" fill="none" opacity=".55"/>
      </g>
    )}
    <path d="M0 826Q246 777 514 839T989 832Q1242 785 1440 819V900H0Z" fill="#172d31"/>
    <path d="M0 860Q312 797 600 868T1167 843Q1310 822 1440 856V900H0Z" fill="#102327"/>
    <path d="M0 826Q246 777 514 839T989 832Q1242 785 1440 819" fill="none" stroke="#789088" opacity=".24"/>
  </svg>
}

export function Snow({ count=33 }: {count?:number}) {
  return <div className="snow" aria-hidden="true">{Array.from({length:count},(_,i)=><i key={i} style={{left:(i*47.13)%100+'%',animationDelay:-(i*1.91)%24+'s',animationDuration:12+i%13+'s',width:i%9===0?4:2,height:i%9===0?4:2,opacity:.2+i%5*.14}}/>)}</div>
}

export function GiftArt() {
  const id = useId()
  const url = (name:string) => 'url(#'+id+name+')'
  return <svg className="gift-art" viewBox="0 0 480 370" aria-hidden="true">
    <defs>
      <linearGradient id={id+'red'} x2=".88" y2="1" gradientUnits="objectBoundingBox"><stop stopColor="#bc463f"/><stop offset=".47" stopColor="#8d202a"/><stop offset="1" stopColor="#4f1420"/></linearGradient>
      <linearGradient id={id+'side'} x2="1" y2="1" gradientUnits="objectBoundingBox"><stop stopColor="#791d26"/><stop offset="1" stopColor="#310f1a"/></linearGradient>
      <linearGradient id={id+'top'} x2="1" y2="1" gradientUnits="objectBoundingBox"><stop stopColor="#d96755"/><stop offset=".54" stopColor="#a83435"/><stop offset="1" stopColor="#721721"/></linearGradient>
      <linearGradient id={id+'gold'} x2="1" y2=".35" gradientUnits="objectBoundingBox"><stop stopColor="#955421"/><stop offset=".21" stopColor="#f1c475"/><stop offset=".42" stopColor="#ffdf9d"/><stop offset=".63" stopColor="#d49746"/><stop offset=".83" stopColor="#a25c24"/><stop offset="1" stopColor="#edb86a"/></linearGradient>
      <linearGradient id={id+'loop'} x2=".65" y2="1" gradientUnits="objectBoundingBox"><stop stopColor="#ffe6a7"/><stop offset=".28" stopColor="#daaa59"/><stop offset=".53" stopColor="#9a531d"/><stop offset=".75" stopColor="#efc27a"/><stop offset="1" stopColor="#814518"/></linearGradient>
      <pattern id={id+'paper'} width="26" height="26" patternUnits="userSpaceOnUse" patternTransform="rotate(-12)"><path d="M13 1Q14 11 25 13Q14 14 13 25Q11 14 1 13Q11 11 13 1Z" fill="none" stroke="#ffd096" strokeWidth=".6" opacity=".55"/><circle cx="13" cy="13" r="1" fill="#ffdc9a"/></pattern>
      <radialGradient id={id+'shadow'}><stop stopColor="#03080b" stopOpacity=".9"/><stop offset="1" stopColor="#03080b" stopOpacity="0"/></radialGradient>
      <radialGradient id={id+'light'}><stop stopColor="#fff5cd"/><stop offset=".48" stopColor="#f2bd67" stopOpacity=".72"/><stop offset="1" stopColor="#f2bd67" stopOpacity="0"/></radialGradient>
    </defs>
    <ellipse cx="241" cy="330" rx="207" ry="36" fill={url('shadow')}/>
    <path d="M92 161 311 180 389 137 169 116Z" fill="#2e1217"/>
    <ellipse className="box-light" cx="239" cy="162" rx="158" ry="100" fill={url('light')}/>
    <path d="M92 159 311 179 310 330 94 294Z" fill={url('red')} stroke="#c1735c" strokeWidth=".7"/>
    <path d="m311 179 78-42-6 142-73 51Z" fill={url('side')} stroke="#8d4b3a" strokeWidth=".7"/>
    <path d="M92 159 311 179 389 137 383 279 310 330 94 294Z" fill={url('paper')} opacity=".37"/>
    <path className="ribbon-body" d="m180 160 42 4 0 151-42-7Z" fill={url('gold')}/>
    <g className="gift-lid">
      <path d="m83 137 78-44 242 25-83 50Z" fill={url('top')} stroke="#e19166" strokeWidth="1.1"/>
      <path d="m83 137 237 31v34L85 170Z" fill={url('red')} stroke="#c16952" strokeWidth=".8"/>
      <path d="m320 168 83-50-2 32-81 52Z" fill={url('side')} stroke="#954134" strokeWidth=".8"/>
      <path d="m83 137 78-44 242 25-2 32-81 52L85 170Z" fill={url('paper')} opacity=".54"/>
      <g className="ribbon-top">
        <path d="m174 149 82-46 42 4-80 48v33l-43-6Z" fill={url('gold')}/>
        <path d="M117 116 348 151l42-25-231-29Z" fill={url('gold')}/>
        <path d="M218 123c-17-13-58-24-92-48 23 3 52 4 79 20-8-16-11-26-7-39 19 17 28 39 32 57m-4 6c43-6 79 12 106 36l-36 1 13 19c-37-15-66-39-90-46" fill={url('gold')} stroke="#f6ca82" strokeWidth="1"/>
        <path fillRule="evenodd" d="M224 115C186 110 141 86 150 64c10-23 60-10 78 38 12-47 44-80 72-66 31 16-2 63-65 81Zm-10-11c-18-30-43-41-52-32-9 9 23 24 52 32Zm25 0c30-9 62-39 53-56-11-15-42 19-53 56Z" fill={url('loop')} stroke="#f6ca82" strokeWidth="1.1"/>
        <path d="M219 105q10-7 22 0l-1 17q-9 8-21 1Z" fill={url('gold')} stroke="#f6ca82"/>
      </g>
      <path d="M234 118c43 14 56 25 68 51" fill="none" stroke="#e6b06e" strokeWidth="2"/>
      <g transform="translate(291 153) rotate(13)">
        <path d="M2 15 17 1h91q5 0 5 5v48q0 5-5 5H17L2 45Z" fill="#ead7b1" stroke="#ad8854" strokeWidth="1.4"/>
        <path d="M7 17 19 5h88v50H19L7 43Z" fill="none" stroke="#ad8854" strokeWidth=".6"/>
        <circle cx="13" cy="30" r="3" fill="#8a5f3c"/>
        <text x="23" y="26" fill="#562522" fontFamily="Georgia,serif" fontStyle="italic" fontSize="15">To: Laoise</text>
        <text x="23" y="43" fill="#562522" fontFamily="Georgia,serif" fontSize="9.5">From: Secret Santa 🎅</text>
      </g>
    </g>
  </svg>
}

export function TreeArt({ lit }: {lit:boolean}) {
  const id = useId()
  return <svg viewBox="0 0 460 550" className="tree-art" aria-hidden="true">
    <defs><linearGradient id={id} x2=".85" y2="1" gradientUnits="objectBoundingBox"><stop stopColor="#4d7155"/><stop offset=".5" stopColor="#234d3e"/><stop offset="1" stopColor="#102b27"/></linearGradient></defs>
    <ellipse cx="230" cy="517" rx="165" ry="18" fill="#091b1b"/><path d="M214 451h32v66h-32z" fill="#75513a"/>
    {[0,1,2,3,4,5,6].reverse().map(i=>{
      const y=51+i*49
      const w=32+i*23
      return <g key={i}><path d={`M230 ${y}Q${230-w*.65} ${y+86} ${230-w} ${y+128}q${w*.45} 17 ${w} 5q${w*.55} 12 ${w} -5Q${230+w*.65} ${y+86} 230 ${y}Z`} fill={'url(#'+id+')'} stroke="#53725a"/><path d={`M${230-w*.84} ${y+110}q${w*.84} 33 ${w*1.68} 0`} stroke="#a99863" opacity=".65" strokeWidth="1.2" fill="none"/>{Array.from({length:9},(_,j)=><circle key={j} cx={230-w*.82+j*w*.205} cy={y+110+16*Math.sin(j*Math.PI/8)} r={lit?2.7:1.3} fill={lit?['#ffe6a6','#f8d080','#fff5de'][j%3]:'#a28e59'} className={lit?'tree-light':''} style={{animationDelay:(i+j)*75+'ms'}}/>)}</g>
    })}
    <path d="M230 14 237 36 261 36 242 50 249 73 230 59 211 73 218 50 199 36 223 36Z" fill="#efc278" stroke="#ffe5ac"/>
  </svg>
}
