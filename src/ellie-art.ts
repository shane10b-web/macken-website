const W = 480
const H = 570
const HORIZON = 218
const TRACK = 515

type Paint = CanvasRenderingContext2D
export type StreetObject = { lane: number; depth: number; kind: 'star' | 'barrier' }
export type Street = {
  distance: number
  lane: number
  chaseLane: number
  jump: number
  objects: StreetObject[]
}

function shape(ctx: Paint, fill: string, points: number[]) {
  ctx.fillStyle = fill
  ctx.beginPath()
  ctx.moveTo(points[0], points[1])
  for (let i = 2; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1])
  ctx.closePath()
  ctx.fill()
}

function oval(ctx: Paint, fill: string, x: number, y: number, rx: number, ry: number, angle = 0) {
  ctx.beginPath()
  ctx.ellipse(x, y, rx, ry, angle, 0, 2 * Math.PI)
  ctx.fillStyle = fill
  ctx.fill()
}

function stroke(ctx: Paint, color: string, width: number, points: number[]) {
  ctx.strokeStyle = color
  ctx.lineWidth = width
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(points[0], points[1])
  for (let i = 2; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1])
  ctx.stroke()
}

function glint(ctx: Paint, x: number, y: number, size: number, fill = '#ffdb8a') {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(size, size)
  ctx.fillStyle = fill
  ctx.beginPath()
  ctx.moveTo(0,-1)
  ctx.quadraticCurveTo(.19,-.16,1,0)
  ctx.quadraticCurveTo(.19,.16,0,1)
  ctx.quadraticCurveTo(-.19,.16,-1,0)
  ctx.quadraticCurveTo(-.19,-.16,0,-1)
  ctx.fill()
  ctx.restore()
}

function project(lane: number, depth: number) {
  const perspective = Math.max(0, 1 - depth) ** 1.6
  return { x: W / 2 + lane * (13 + 105 * perspective), y: HORIZON + (TRACK - HORIZON) * perspective, scale: .16 + .84 * perspective }
}

function buildings(ctx: Paint) {
  for (let i = 0; i < 14; i++) {
    const x = i * 37
    const y = 123 + i * 27 % 58
    const brick = ['#35444d','#594a50','#484850','#695454'][i % 4]
    ctx.fillStyle = brick
    ctx.fillRect(x, y, 34, 102)
    shape(ctx, '#a4b0a5', [x-1,y+1,x+9,y-10,x+30,y-10,x+37,y+1])
    ctx.fillStyle = '#8e9a91'
    ctx.fillRect(x + 5,y - 17,5,8)
    for (let col=0;col<2;col++) for (let row=0;row<3;row++) {
      ctx.fillStyle = (i + col + row) % 4 ? '#d9a468' : '#34424b'
      ctx.fillRect(x + 7 + col * 13,y + 13 + row * 19,5,9)
    }
    if (i % 3 === 0) {
      ctx.fillStyle = '#22363a'
      ctx.fillRect(x + 12,y + 68,10,24)
      ctx.fillStyle = '#ae665c'
      ctx.fillRect(x + 14,y + 73,6,15)
    }
  }
}

function city(ctx: Paint, distance: number) {
  ctx.fillStyle = '#121e36'
  ctx.fillRect(0, 0, W, H)
  const sky = ctx.createLinearGradient(0,0,0,255)
  sky.addColorStop(0,'#101c31')
  sky.addColorStop(1,'#57646a')
  ctx.fillStyle = sky
  ctx.fillRect(0,0,W,255)
  oval(ctx,'#e7c994',354,85,25,25)
  for (let i=0;i<47;i++) oval(ctx,'#b6bbb5',i*137.51%W,i*41.07%125, i%7===0?1.2:.65,.7)
  // The Spire and the snowy Georgian quayside.
  shape(ctx,'#bac9cc',[180,170,186,48,189,170])
  buildings(ctx)
  ctx.fillStyle='#36575e'
  ctx.fillRect(0,215,W,H-215)
  for(let i=0;i<25;i++) {
    const y=231+(i*47)%330
    const x=(i*79+distance*.4)%W
    stroke(ctx,i%4===0?'#76918a':'#45686c',1,[x,y,x+12+i%24,y])
  }
  // A white footbridge silhouette across the Liffey.
  ctx.strokeStyle='#cacdc0'
  ctx.lineWidth=3
  ctx.beginPath()
  ctx.moveTo(4,227)
  ctx.quadraticCurveTo(81,171,156,222)
  ctx.stroke()
  stroke(ctx,'#ccd0be',3,[4,227,156,222])
  for(let i=1;i<8;i++) {
    const t=i/8
    stroke(ctx,'#9caeaa',1,[4+152*t,227-5*t,4+152*t,227-5*t-100*t*(1-t)])
  }
  shape(ctx,'#a8b7b0',[218,218,262,218,482,570,-2,570])
  shape(ctx,'#35444e',[222,218,258,218,450,570,30,570])
  for (let lane=-.5;lane<=.5;lane++) {
    const near=project(lane,-.11)
    const far=project(lane,1)
    stroke(ctx,'#81918d',1,[near.x,near.y,far.x,far.y])
  }
  for(let i=0;i<14;i++) {
    const depth=((i/14 - (distance*.004)%1 + 1)%1)
    const left=project(-1.46,depth)
    const right=project(1.46,depth)
    stroke(ctx,'#53626a',.6+left.scale,[left.x,left.y,right.x,right.y])
  }
  for (const side of [-1,1]) {
    for(let i=0;i<6;i++) {
      const depth=((i/6-(distance*.002)%1+1)%1)
      const {x,y,scale}=project(side*1.69,depth)
      stroke(ctx,'#223239',4*scale,[x,y,x,y-69*scale,x-side*12*scale,y-76*scale])
      oval(ctx,'#ffd895',x-side*13*scale,y-75*scale,5*scale,3*scale)
    }
  }
}

function ellie(ctx: Paint, x: number, y: number, phase: number, scale: number) {
  ctx.save()
  ctx.translate(x,y)
  ctx.scale(scale,scale)
  const stride=Math.sin(phase)
  const bounce=Math.abs(stride)*3
  ctx.translate(0,-bounce)
  stroke(ctx,'#b8b8ad',11,[-10,-17,-14+stride*6,-4,-13+stride*8,0])
  stroke(ctx,'#dedbc9',11,[9,-17,12-stride*6,-4,13-stride*8,0])
  stroke(ctx,'#bdbbb0',9,[-13,-45,-25,-33+stride*7])
  stroke(ctx,'#e4e0d0',9,[13,-45,25,-33-stride*7])
  oval(ctx,'#d5d2c4',0,-33,17,23)
  oval(ctx,'#c5c5bc',-21,-68,13,19,-.29+stride*.06)
  oval(ctx,'#e3dfcf',21,-68,13,19,.29-stride*.06)
  oval(ctx,'#b6ada8',-22,-68,7,13,-.29)
  oval(ctx,'#c3b5ab',22,-68,7,13,.29)
  oval(ctx,'#e5e1d2',0,-68,21,23)
  stroke(ctx,'#d2cec0',12,[2,-65,4,-55,7,-46,12,-47+stride])
  oval(ctx,'#272b30',-8,-72,2.6,2.9)
  oval(ctx,'#272b30',9,-73,2.6,2.9)
  // Short interlocking strokes suggest the toy's knitted fabric.
  for(let row=0;row<9;row++) for(let col=0;col<5;col++) {
    const py = -84+row*7
    if (py > -58 && py < -43) continue
    const px = -11+col*5.5+(row%2)*2
    stroke(ctx,'#877b692e',.9,[px,py,px+1.4,py+1.1,px+2.5,py])
  }
  stroke(ctx,'#943b46',6,[-14,-48,-2,-46,13,-47])
  stroke(ctx,'#b75558',5,[12,-46,19,-43,21,-35+stride*2])
  ctx.restore()
}

function runner(ctx: Paint, x: number, y: number, phase: number) {
  ctx.save()
  ctx.translate(x,y)
  ctx.scale(.85,.85)
  const stride=Math.sin(phase)
  stroke(ctx,'#bc8c74',8,[-9,-19,-12+stride*9,-6,-12+stride*12,1])
  stroke(ctx,'#cda28b',8,[9,-19,12-stride*9,-6,12-stride*12,1])
  stroke(ctx,'#dbd9cb',6,[-14+stride*12,1,-8+stride*12,1])
  stroke(ctx,'#dbd9cb',6,[10-stride*12,1,16-stride*12,1])
  stroke(ctx,'#cda28b',8,[-15,-49,-24,-36+stride*7,-18,-40+stride*7])
  stroke(ctx,'#bc8c74',8,[15,-49,24,-36-stride*7,18,-40-stride*7])
  shape(ctx,'#324a62',[-15,-33,15,-33,17,-16,6,-15,0,-20,-6,-15,-17,-16])
  shape(ctx,'#efeae0',[-20,-51,-8,-58,8,-58,20,-51,16,-39,13,-40,14,-31,-14,-31,-13,-40,-17,-39])
  oval(ctx,'#cda28b',0,-65,13,16)
  shape(ctx,'#332724',[-14,-71,-15,-80,-8,-87,3,-88,14,-82,15,-71,10,-75,4,-76,-2,-72,-9,-77])
  stroke(ctx,'#785a4b',2,[-4,-58,0,-57,4,-58])
  oval(ctx,'#352923',-5,-67,1.5,1.6)
  oval(ctx,'#352923',5,-67,1.5,1.6)
  ctx.restore()
}

export function paintStreet(ctx: Paint, street: Street, animated: boolean) {
  const {distance, lane, chaseLane, jump, objects}=street
  city(ctx,distance)
  for(const item of [...objects].sort((a,b)=>b.depth-a.depth)) {
    const {x,y,scale}=project(item.lane,item.depth)
    if(item.kind==='star') {
      oval(ctx,'#ffd88821',x,y-21*scale,16*scale,16*scale)
      glint(ctx,x,y-21*scale,12*scale)
      continue
    }
    ctx.save()
    ctx.translate(x,y)
    ctx.scale(scale,scale)
    oval(ctx,'#1e2a37a0',0,1,28,6)
    stroke(ctx,'#583d42',4,[-20,0,-20,-31])
    stroke(ctx,'#583d42',4,[20,0,20,-31])
    ctx.fillStyle='#ad5148'
    ctx.fillRect(-26,-30,52,18)
    for(let i=-25;i<22;i+=14) shape(ctx,'#f1d6a6',[i,-12,i+8,-30,i+13,-30,i+5,-12])
    ctx.restore()
  }
  const near=project(chaseLane,-.075)
  const player=project(lane,.105)
  oval(ctx,'#15232d91',near.x,near.y+3,19,5)
  runner(ctx,near.x,near.y,animated?distance*.14+.7:0)
  oval(ctx,'#15232d91',player.x,player.y+3,21-jump*.06,5)
  ellie(ctx,player.x,player.y-jump,animated?distance*.14:0,.91)
  if(animated) for(let i=0;i<27;i++) {
    const x=(i*79.73+distance*(.1+i%4*.06))%W
    const y=(i*39.09+distance*(.7+i%3*.12))%H
    oval(ctx,'#edeee5a3',x,y,i%4===0?1.6:.9,i%4===0?1.6:.9)
  }
}
