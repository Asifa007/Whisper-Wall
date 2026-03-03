// frontend/src/galaxy.js — ONE render loop, solar system, nebulae, dust
import { state }                           from './state.js';
import { drawNoteStars, drawFallingStars } from './stars.js';
import { drawShootingStars }               from './shootingStar.js';

let canvas, ctx, W, H, frame=0;
let offBg=null, bgStars=[], dustParts=[];
let targetCamX=0, targetCamY=0, isPanning=false, panStart=null;

export function initGalaxy() {
  canvas=document.getElementById('c'); ctx=canvas.getContext('2d');
  _resize(); _initInput(); requestAnimationFrame(_loop);
}
export function resizeGalaxy() { _resize(); }

function _resize() {
  W=canvas.width=window.innerWidth; H=canvas.height=window.innerHeight;
  _buildBg(); _buildDust();
}

function _buildBg() {
  offBg=document.createElement('canvas'); offBg.width=W; offBg.height=H;
  const oc=offBg.getContext('2d');
  const bg=oc.createRadialGradient(W/2,H*.45,0,W/2,H/2,Math.max(W,H)*.85);
  bg.addColorStop(0,'#12092a');bg.addColorStop(.25,'#08051a');bg.addColorStop(.6,'#050310');bg.addColorStop(1,'#000003');
  oc.fillStyle=bg; oc.fillRect(0,0,W,H);
  // Milky Way band
  for(let l=0;l<3;l++){
    const bW=Math.min(W,H)*(0.55+l*.12),al=[.07,.04,.025][l];
    oc.save();oc.translate(W/2,H*.52);oc.rotate(-.12);
    const mw=oc.createRadialGradient(0,0,0,0,0,bW*.6);
    mw.addColorStop(0,`rgba(200,190,255,${al})`);mw.addColorStop(.4,`rgba(160,150,220,${al*.6})`);mw.addColorStop(.7,`rgba(120,110,180,${al*.2})`);mw.addColorStop(1,'transparent');
    oc.scale(1,.38);oc.fillStyle=mw;oc.beginPath();oc.arc(0,0,bW*.6,0,Math.PI*2);oc.fill();oc.restore();
  }
  // 6 nebula clouds
  const nbs=[
    {x:.18,y:.22,rx:.28,ry:.18,h:260,s:70,a:.055},{x:.78,y:.68,rx:.22,ry:.16,h:200,s:60,a:.04},
    {x:.62,y:.18,rx:.20,ry:.14,h:300,s:80,a:.05},{x:.35,y:.82,rx:.18,ry:.12,h:180,s:65,a:.035},
    {x:.88,y:.25,rx:.16,ry:.12,h:240,s:75,a:.045},{x:.50,y:.50,rx:.35,ry:.22,h:280,s:55,a:.03},
  ];
  for(const nb of nbs){
    oc.save();
    const nx=nb.x*W,ny=nb.y*H,r=nb.rx*Math.min(W,H);
    const ng=oc.createRadialGradient(nx,ny,0,nx,ny,r);
    ng.addColorStop(0,`hsla(${nb.h},${nb.s}%,62%,${nb.a})`);ng.addColorStop(.45,`hsla(${nb.h},${nb.s-10}%,55%,${nb.a*.5})`);ng.addColorStop(1,'transparent');
    oc.scale(1,nb.ry/nb.rx);oc.fillStyle=ng;oc.beginPath();oc.ellipse(nx,ny*(nb.rx/nb.ry),r,r,0,0,Math.PI*2);oc.fill();oc.restore();
  }
  // Dust specks
  for(let i=0;i<1800;i++){
    oc.globalAlpha=Math.random()*.18+.02;
    oc.fillStyle=`hsl(${[200,240,260,300,180][Math.floor(Math.random()*5)]},70%,70%)`;
    oc.beginPath();oc.arc(Math.random()*W,Math.random()*H,Math.random()*1.1,0,Math.PI*2);oc.fill();
  }
  oc.globalAlpha=1;
  // Star field
  bgStars=[];
  const cnt=Math.floor(W*H/600);
  for(let i=0;i<cnt;i++){
    const tier=Math.random(),colored=Math.random()<.07;
    bgStars.push({x:Math.random()*W,y:Math.random()*H,
      r:tier>.97?1.6+Math.random()*.8:tier>.85?.8+Math.random()*.6:.2+Math.random()*.4,
      a:.3+Math.random()*.7,tw:Math.random()*.018+.005,twO:Math.random()*Math.PI*2,
      h:colored?(Math.random()<.5?200:30):0});
  }
  for(const s of bgStars){
    if(s.h) continue;
    oc.globalAlpha=s.a*.5;oc.fillStyle='#fff';oc.beginPath();oc.arc(s.x,s.y,s.r,0,Math.PI*2);oc.fill();
  }
  oc.globalAlpha=1;
}

function _buildDust(){
  dustParts=Array.from({length:320},()=>({
    x:Math.random(),y:Math.random(),vx:(Math.random()-.5)*.00012,vy:(Math.random()-.5)*.00008,
    r:Math.random()*1.8+.3,a:Math.random()*.08+.01,h:[220,240,260,200,280][Math.floor(Math.random()*5)],
  }));
}

const PLANETS=[
  {name:'Mercury',a:55, b:28, spd:.020,r:3,  color:'#b8b0a0',ang:.2, tilt:.08},
  {name:'Venus',  a:80, b:42, spd:.012,r:5,  color:'#e8c870',ang:1.1,tilt:.06},
  {name:'Earth',  a:110,b:56, spd:.008,r:5.5,color:'#4488ff',ang:2.3,tilt:.05,moon:true},
  {name:'Mars',   a:148,b:76, spd:.005,r:4,  color:'#cc5533',ang:.8, tilt:.04},
  {name:'Jupiter',a:220,b:115,spd:.002,r:13, color:'#c8a870',ang:3.1,tilt:.03},
  {name:'Saturn', a:290,b:148,spd:.0012,r:11,color:'#d4b878',ang:1.8,tilt:.025,ring:true},
  {name:'Uranus', a:355,b:185,spd:.0007,r:8, color:'#88e0f0',ang:4.2,tilt:.02},
  {name:'Neptune',a:410,b:210,spd:.0004,r:7.5,color:'#4466ff',ang:5.1,tilt:.015},
];
const ssOff=()=>({x:W*.72,y:H*.68});

function _ltn(h,f){const r=parseInt(h.slice(1,3),16),g=parseInt(h.slice(3,5),16),b=parseInt(h.slice(5,7),16);return`rgb(${Math.min(255,(r+f*255)|0)},${Math.min(255,(g+f*255)|0)},${Math.min(255,(b+f*255)|0)})`;}
function _drk(h,f){const r=parseInt(h.slice(1,3),16),g=parseInt(h.slice(3,5),16),b=parseInt(h.slice(5,7),16);return`rgb(${Math.max(0,(r*f)|0)},${Math.max(0,(g*f)|0)},${Math.max(0,(b*f)|0)})`;}

function _drawSS(){
  const ss=ssOff();
  for(const p of PLANETS){
    ctx.save();ctx.translate(ss.x,ss.y);ctx.rotate(p.tilt);
    ctx.beginPath();ctx.ellipse(0,0,p.a,p.b,0,0,Math.PI*2);
    ctx.strokeStyle='rgba(255,255,255,.04)';ctx.lineWidth=.8;ctx.stroke();ctx.restore();
  }
  for(let i=3;i>=0;i--){
    const cr=22*(2.5+i*1.8);
    const cg=ctx.createRadialGradient(ss.x,ss.y,0,ss.x,ss.y,cr);
    cg.addColorStop(0,`rgba(255,200,80,${.08-i*.015})`);cg.addColorStop(.5,`rgba(255,140,30,${.03-i*.006})`);cg.addColorStop(1,'transparent');
    ctx.fillStyle=cg;ctx.beginPath();ctx.arc(ss.x,ss.y,cr,0,Math.PI*2);ctx.fill();
  }
  const sg=ctx.createRadialGradient(ss.x-4,ss.y-4,0,ss.x,ss.y,26);
  sg.addColorStop(0,'#fff8e0');sg.addColorStop(.3,'#ffe060');sg.addColorStop(.7,'#ff9820');sg.addColorStop(1,'#ff6010');
  ctx.fillStyle=sg;ctx.beginPath();ctx.arc(ss.x,ss.y,22,0,Math.PI*2);ctx.fill();
  ctx.globalAlpha=.12+.06*Math.sin(frame*.03);ctx.fillStyle='#fff';
  ctx.beginPath();ctx.arc(ss.x-4,ss.y-5,8.8,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;
  for(const p of PLANETS){
    p.ang+=p.spd;ctx.save();ctx.translate(ss.x,ss.y);ctx.rotate(p.tilt);
    const px=Math.cos(p.ang)*p.a,py=Math.sin(p.ang)*p.b;
    if(p.ring){
      ctx.save();ctx.translate(px,py);ctx.rotate(.4);ctx.scale(1,.28);
      const rg=ctx.createRadialGradient(0,0,p.r*1.3,0,0,p.r*2.4);
      rg.addColorStop(0,'rgba(210,190,140,.55)');rg.addColorStop(.4,'rgba(190,170,120,.35)');rg.addColorStop(.7,'rgba(170,150,100,.15)');rg.addColorStop(1,'transparent');
      ctx.fillStyle=rg;ctx.beginPath();ctx.arc(0,0,p.r*2.4,0,Math.PI*2);ctx.fill();ctx.restore();
    }
    const pg=ctx.createRadialGradient(px,py,0,px,py,p.r*2.5);
    pg.addColorStop(0,p.color+'50');pg.addColorStop(.5,p.color+'18');pg.addColorStop(1,'transparent');
    ctx.fillStyle=pg;ctx.beginPath();ctx.arc(px,py,p.r*2.5,0,Math.PI*2);ctx.fill();
    const bg=ctx.createRadialGradient(px-p.r*.35,py-p.r*.35,0,px,py,p.r);
    bg.addColorStop(0,_ltn(p.color,.4));bg.addColorStop(.5,p.color);bg.addColorStop(1,_drk(p.color,.5));
    ctx.fillStyle=bg;ctx.beginPath();ctx.arc(px,py,p.r,0,Math.PI*2);ctx.fill();
    if(p.name==='Earth'){
      ctx.globalAlpha=.35;ctx.fillStyle='#44cc66';ctx.beginPath();ctx.arc(px+p.r*.15,py-p.r*.1,p.r*.55,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;
      const ma=p.ang*8,mx=px+Math.cos(ma)*p.r*2.6,my=py+Math.sin(ma)*p.r*2.6*.4;
      ctx.fillStyle='#c8c0b0';ctx.beginPath();ctx.arc(mx,my,1.4,0,Math.PI*2);ctx.fill();
    }
    if(p.name==='Jupiter'){
      ctx.globalAlpha=.18;
      for(let b=-2;b<=2;b++){ctx.fillStyle=b%2===0?'#a07040':'#d8b880';ctx.beginPath();ctx.ellipse(px,py+b*3,p.r*.95,p.r*.3,0,0,Math.PI*2);ctx.fill();}
      ctx.globalAlpha=1;
    }
    ctx.restore();
  }
}

function _loop(){
  requestAnimationFrame(_loop); frame++;
  state.camX+=(targetCamX-state.camX)*.06;
  state.camY+=(targetCamY-state.camY)*.06;
  ctx.clearRect(0,0,W,H);
  if(offBg) ctx.drawImage(offBg,0,0);
  ctx.save(); ctx.translate(state.camX,state.camY);
  for(const s of bgStars){
    const tw=.35+.65*(.5+.5*Math.sin(frame*s.tw+s.twO));
    ctx.globalAlpha=s.a*tw;
    if(s.h){ctx.fillStyle=`hsl(${s.h},80%,80%)`;if(s.r>1.2){ctx.fillRect(s.x-s.r*2.5,s.y-.5,s.r*5,1);ctx.fillRect(s.x-.5,s.y-s.r*2.5,1,s.r*5);}}
    else ctx.fillStyle='#fff';
    ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,Math.PI*2);ctx.fill();
  }
  ctx.globalAlpha=1;
  for(const d of dustParts){
    d.x=(d.x+d.vx+1)%1;d.y=(d.y+d.vy+1)%1;
    ctx.globalAlpha=d.a*(.5+.5*Math.sin(frame*.008+d.x*10));
    ctx.fillStyle=`hsl(${d.h},60%,65%)`;ctx.beginPath();ctx.arc(d.x*W,d.y*H,d.r,0,Math.PI*2);ctx.fill();
  }
  ctx.globalAlpha=1;
  _drawSS();
  drawNoteStars(ctx);
  drawFallingStars(ctx);
  drawShootingStars(ctx,frame);
  ctx.restore();
}

function _initInput(){
  window.addEventListener('mousedown',e=>{if(e.button===1||e.altKey){isPanning=true;panStart={x:e.clientX,y:e.clientY};}});
  window.addEventListener('mouseup',()=>isPanning=false);
  window.addEventListener('mousemove',e=>{
    if(!isPanning)return;
    targetCamX+=e.clientX-panStart.x;targetCamY+=e.clientY-panStart.y;panStart={x:e.clientX,y:e.clientY};
  });
  let ts=null;
  const c=document.getElementById('c');
  c.addEventListener('touchstart',e=>{ts={x:e.touches[0].clientX,y:e.touches[0].clientY};},{passive:true});
  c.addEventListener('touchmove',e=>{if(!ts)return;targetCamX+=e.touches[0].clientX-ts.x;targetCamY+=e.touches[0].clientY-ts.y;ts={x:e.touches[0].clientX,y:e.touches[0].clientY};},{passive:true});
  c.addEventListener('touchend',()=>ts=null);
}
