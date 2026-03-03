// frontend/src/stars.js — Star map, draw, falling animation
import { state } from './state.js';
export const MOOD={
  happy:        {color:'#FFD700',glow:'rgba(255,215,  0,.55)'},
  sad:          {color:'#4A9EFF',glow:'rgba( 74,158,255,.55)'},
  love:         {color:'#FF6EB4',glow:'rgba(255,110,180,.55)'},
  motivational: {color:'#50E878',glow:'rgba( 80,232,120,.55)'},
};
export const starMap={};
export function getOrCreateStar(note) {
  if(starMap[note._id]) return starMap[note._id];
  const idx=Object.keys(starMap).length, phi=2.39996;
  const W=window.innerWidth,H=window.innerHeight;
  const spread=Math.min(W,H)*0.36;
  const dist=spread*Math.pow((idx+1)/Math.max(state.notes.length,12),0.55);
  const angle=idx*phi+(Math.random()-.5)*.4;
  starMap[note._id]={
    id:note._id,
    x:W/2+Math.cos(angle)*dist*(0.85+Math.random()*.3),
    y:H/2+Math.sin(angle)*dist*(0.60+Math.random()*.25),
    baseR:4+Math.min(note.reactions,12)*.65,
    r:4,pulse:Math.random()*Math.PI*2,pSpeed:.022+Math.random()*.016,
    alpha:1,hover:false,
    falling:false,fallX:0,fallY:0,fallTX:0,fallTY:0,fallT:0,trail:[],
  };
  return starMap[note._id];
}
export function triggerFallingStar(note) {
  const s=getOrCreateStar(note);
  s.falling=true;
  s.fallX=s.x+(Math.random()-.5)*window.innerWidth*.9;
  s.fallY=-80; s.fallTX=s.x; s.fallTY=s.y; s.fallT=0; s.trail=[];
}
export function drawNoteStars(ctx) {
  const now=Date.now();
  for(const note of state.notes) {
    const s=starMap[note._id]; if(!s||s.falling) continue;
    const cfg=MOOD[note.mood]||MOOD.happy;
    s.baseR=Math.max(4,4+Math.min(note.reactions,15)*.65); s.pulse+=s.pSpeed;
    const age=now-new Date(note.timestamp).getTime();
    s.alpha=age>86400000*.88?Math.max(0,1-(age-86400000*.88)/(86400000*.12)):1;
    const pf=s.hover?1.7:1+.14*Math.sin(s.pulse); s.r=s.baseR*pf;
    ctx.save(); ctx.globalAlpha=s.alpha;
    for(let ring=2;ring>=0;ring--){
      const rr=s.r*(s.hover?7:5)*(0.4+ring*.3);
      const rg=ctx.createRadialGradient(s.x,s.y,0,s.x,s.y,rr);
      rg.addColorStop(0,cfg.glow);rg.addColorStop(.5,cfg.glow.replace('.55','.12'));rg.addColorStop(1,'transparent');
      ctx.globalAlpha=s.alpha*(0.35-ring*.1);ctx.fillStyle=rg;ctx.beginPath();ctx.arc(s.x,s.y,rr,0,Math.PI*2);ctx.fill();
    }
    ctx.globalAlpha=s.alpha;
    if(s.hover||s.baseR>6){
      ctx.strokeStyle=cfg.color;ctx.lineWidth=.5;ctx.globalAlpha=s.alpha*(s.hover?.5:.2);
      const spL=s.r*(s.hover?10:6);
      for(let sp=0;sp<4;sp++){ const a=sp*Math.PI/2+s.pulse*.05; ctx.beginPath();ctx.moveTo(s.x+Math.cos(a)*s.r*.8,s.y+Math.sin(a)*s.r*.8);ctx.lineTo(s.x+Math.cos(a)*spL,s.y+Math.sin(a)*spL);ctx.stroke(); }
    }
    ctx.globalAlpha=s.alpha;
    const cg=ctx.createRadialGradient(s.x-s.r*.3,s.y-s.r*.3,0,s.x,s.y,s.r*1.1);
    cg.addColorStop(0,'#fff');cg.addColorStop(.35,cfg.color);cg.addColorStop(.8,cfg.glow);cg.addColorStop(1,'transparent');
    ctx.fillStyle=cg;ctx.beginPath();ctx.arc(s.x,s.y,s.r*1.1,0,Math.PI*2);ctx.fill();
    const oc=Math.min(note.reactions,8);
    for(let i=0;i<oc;i++){
      const oa=s.pulse*(.6+i*.08)+(i/oc)*Math.PI*2, od=s.r*3.2+i*1.8;
      const ox=s.x+Math.cos(oa)*od, oy=s.y+Math.sin(oa)*od*.5;
      ctx.globalAlpha=s.alpha*.85;
      const og=ctx.createRadialGradient(ox,oy,0,ox,oy,4);
      og.addColorStop(0,'#fff');og.addColorStop(.5,cfg.color);og.addColorStop(1,'transparent');
      ctx.fillStyle=og;ctx.beginPath();ctx.arc(ox,oy,2.5,0,Math.PI*2);ctx.fill();
    }
    ctx.restore();
  }
}
export function drawFallingStars(ctx) {
  for(const note of state.notes){
    const s=starMap[note._id]; if(!s||!s.falling) continue;
    const cfg=MOOD[note.mood]||MOOD.happy;
    s.fallT=Math.min(1,s.fallT+.012);
    const t=s.fallT,ease=t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
    const cx=s.fallX+(s.fallTX-s.fallX)*ease, cy=s.fallY+(s.fallTY-s.fallY)*ease;
    s.trail.push({x:cx,y:cy,a:1}); if(s.trail.length>80) s.trail.shift();
    s.trail.forEach((p,i)=>p.a=i/s.trail.length);
    for(let i=1;i<s.trail.length;i++){
      const p0=s.trail[i-1],p1=s.trail[i];
      ctx.globalAlpha=p1.a*.9;ctx.strokeStyle=cfg.color;ctx.lineWidth=p1.a*3.5;ctx.shadowColor=cfg.color;ctx.shadowBlur=14;
      ctx.beginPath();ctx.moveTo(p0.x,p0.y);ctx.lineTo(p1.x,p1.y);ctx.stroke();ctx.shadowBlur=0;
      if(i%5===0){ ctx.globalAlpha=p1.a*.5;ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(p0.x+(Math.random()-.5)*12,p0.y+(Math.random()-.5)*12,Math.random()*2.5,0,Math.PI*2);ctx.fill(); }
    }
    ctx.globalAlpha=1;
    const hg=ctx.createRadialGradient(cx,cy,0,cx,cy,24);
    hg.addColorStop(0,'#fff');hg.addColorStop(.3,cfg.color);hg.addColorStop(.7,cfg.glow);hg.addColorStop(1,'transparent');
    ctx.fillStyle=hg;ctx.beginPath();ctx.arc(cx,cy,24,0,Math.PI*2);ctx.fill();
    if(s.fallT>=1){ s.falling=false; s.trail=[]; }
  }
  ctx.globalAlpha=1;ctx.shadowBlur=0;
}
export function hitTest(px,py) {
  px-=state.camX; py-=state.camY;
  let best=null,bd=Infinity;
  for(const note of state.notes){
    const s=starMap[note._id]; if(!s||s.falling) continue;
    const d=Math.hypot(px-s.x,py-s.y);
    if(d<Math.max(18,s.r*3.5)&&d<bd){ best=note;bd=d; }
  }
  return best;
}
