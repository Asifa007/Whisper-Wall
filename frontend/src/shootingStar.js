// frontend/src/shootingStar.js — Shooting star data + draw (called by galaxy loop)
export const anims=[];
export const UPLIFT=[
  "You are not alone — somewhere in this galaxy, another star shines for you. 🌟",
  "Even the darkest nebula hides a star being born. Your time is coming. ✨",
  "The universe whispered your name into existence. That alone is extraordinary. 🌌",
  "Every scar is a supernova — destruction that created something new. 💫",
  "You have survived every hard day so far. 100% success rate. Keep going. 🚀",
  "Distance between stars doesn't make them any less of a constellation. 🌠",
  "You are made of the same atoms as galaxies. You were always vast. ⭐",
  "Rest is not failure. Even black holes pause between consuming worlds. 🖤",
];
export function triggerShootingStar(note,uplift) {
  const W=window.innerWidth,H=window.innerHeight;
  anims.push({ sx:-80, sy:H*(0.05+Math.random()*0.45), ex:W+80, ey:H*(0.05+Math.random()*0.65),
    t:0, speed:0.007, trail:[], particles:[], note,
    uplift:uplift||UPLIFT[Math.floor(Math.random()*UPLIFT.length)], done:false });
}
export function scheduleLocalShooting(getNotes) {
  const fire=()=>{ const notes=getNotes(); if(notes.length) triggerShootingStar(notes[Math.floor(Math.random()*notes.length)]); setTimeout(fire,28000+Math.random()*24000); };
  setTimeout(fire,15000);
}
export function drawShootingStars(ctx,frame) {
  for(const ss of anims) {
    if(ss.done) continue;
    ss.t=Math.min(1,ss.t+ss.speed);
    const e=ss.t<0.5?2*ss.t*ss.t:-1+(4-2*ss.t)*ss.t;
    const cx=ss.sx+(ss.ex-ss.sx)*e, cy=ss.sy+(ss.ey-ss.sy)*e;
    ss.trail.push({x:cx,y:cy});
    if(ss.trail.length>70) ss.trail.shift();
    if(frame%2===0) ss.particles.push({x:cx,y:cy,vx:(Math.random()-.5)*3,vy:(Math.random()-.5)*3-1,life:1,decay:.04+Math.random()*.04});
    ss.particles=ss.particles.filter(p=>p.life>0);
    for(const p of ss.particles){ p.x+=p.vx;p.y+=p.vy;p.life-=p.decay; ctx.globalAlpha=p.life*.6; ctx.fillStyle=`hsl(${200+p.life*80},90%,80%)`; ctx.beginPath();ctx.arc(p.x,p.y,p.life*2.5,0,Math.PI*2);ctx.fill(); }
    for(let i=1;i<ss.trail.length;i++){
      const p0=ss.trail[i-1],p1=ss.trail[i],a=i/ss.trail.length;
      ctx.globalAlpha=a*.9;ctx.strokeStyle='#fff';ctx.lineWidth=a*3.5;ctx.shadowColor='#aaddff';ctx.shadowBlur=14;
      ctx.beginPath();ctx.moveTo(p0.x,p0.y);ctx.lineTo(p1.x,p1.y);ctx.stroke();ctx.shadowBlur=0;
    }
    ctx.globalAlpha=1;
    const hg=ctx.createRadialGradient(cx,cy,0,cx,cy,26);
    hg.addColorStop(0,'#fff');hg.addColorStop(.25,'#ccddff');hg.addColorStop(.6,'rgba(100,150,255,.3)');hg.addColorStop(1,'transparent');
    ctx.fillStyle=hg;ctx.beginPath();ctx.arc(cx,cy,26,0,Math.PI*2);ctx.fill();
    if(ss.t>=1&&!ss.done){ ss.done=true; showReveal(ss.note,ss.uplift); }
  }
  ctx.globalAlpha=1;ctx.shadowBlur=0;
  if(anims.length>8){ const i=anims.findIndex(s=>s.done); if(i>=0) anims.splice(i,1); }
}
export function showReveal(note,uplift) {
  const p=document.getElementById('sr-reveal'); if(!p) return;
  document.getElementById('sr-msg').textContent=uplift;
  document.getElementById('sr-note').textContent=`"${note.content}"`;
  p.classList.add('visible');
}
