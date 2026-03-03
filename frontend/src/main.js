// frontend/src/main.js — App entry point
import { state }                                              from './state.js';
import { initGalaxy, resizeGalaxy }                          from './galaxy.js';
import { getOrCreateStar, triggerFallingStar, hitTest, starMap } from './stars.js';
import { triggerShootingStar, scheduleLocalShooting }        from './shootingStar.js';
import { updateMoodBackground }                              from './moodBackground.js';
import { initVoiceInput }                                    from './voiceInput.js';
import { connectWS }                                         from './wsClient.js';
import { apiGetNotes, apiPostNote, apiReact, apiPurge }      from './api.js';
import { toast, updateStats, renderNotesList, startLoader, finishLoader, formatAge } from './ui.js';

let selMood='happy';

async function boot() {
  startLoader();
  initGalaxy();
  window.addEventListener('resize', resizeGalaxy);
  await loadNotes();
  connectWS({
    onNote:  note => { if(!state.notes.find(n=>n._id===note._id)){ state.notes.unshift(note); getOrCreateStar(note); triggerFallingStar(note); _refresh(); toast('A new star was born ✦'); } },
    onReact: ({noteId,reactions}) => { const n=state.notes.find(x=>x._id===noteId); if(n) n.reactions=reactions; },
    onShoot: ({note,uplifting}) => triggerShootingStar(note,uplifting),
    onPurge: async count => { await loadNotes(); toast(`${count} stars faded away…`); },
  });
  _initCompose();
  _initInteraction();
  _initTooltipClose();
  scheduleLocalShooting(()=>state.notes);
  setInterval(async()=>{ await apiPurge(); await loadNotes(); },300000);
  finishLoader(()=>toast('Welcome to the Galaxy of Emotions ✦'));
}

async function loadNotes() {
  const data=await apiGetNotes();
  state.notes=data;
  data.forEach(n=>getOrCreateStar(n));
  const ids=new Set(data.map(n=>n._id));
  Object.keys(starMap).forEach(id=>{ if(!ids.has(id)) delete starMap[id]; });
  _refresh();
}

function _refresh() {
  updateStats(state.notes);
  updateMoodBackground(state.notes);
  renderNotesList(state.notes, note => {
    const s=starMap[note._id];
    if(s) showTooltip(note, Math.min(s.x+state.camX+30, window.innerWidth-360), Math.min(s.y+state.camY, window.innerHeight-200));
  });
}

// ── Tooltip ──────────────────────────────────────────────
const MC={happy:'#FFD700',sad:'#4A9EFF',love:'#FF6EB4',motivational:'#50E878'};
const ME={happy:'☀️',sad:'🌊',love:'🌸',motivational:'⚡'};
let curTipId=null;

function showTooltip(note,px,py) {
  curTipId=note._id;
  const color=MC[note.mood]||'#fff', emoji=ME[note.mood]||'✦';
  const bar=document.getElementById('tip-bar');
  if(bar){bar.style.background=color;bar.style.boxShadow=`0 0 14px ${color}88`;}
  const body=document.getElementById('tip-body'); if(body) body.textContent=`"${note.content}"`;
  const meta=document.getElementById('tip-meta'); if(meta) meta.innerHTML=`${emoji} ${note.mood.toUpperCase()} &nbsp;·&nbsp; ${formatAge(note.timestamp)} &nbsp;·&nbsp; ✦ ×${note.reactions}`;
  const rb=document.getElementById('tip-react'); if(rb) rb.textContent='✦ Send Reaction Orb';
  const tip=document.getElementById('tooltip'); if(!tip) return;
  tip.style.display='block'; tip.classList.add('visible');
  const W=window.innerWidth,H=window.innerHeight,tw=tip.offsetWidth,th=tip.offsetHeight;
  let tx=px+18,ty=py-18;
  if(tx+tw>W-20) tx=px-tw-18;
  if(ty+th>H-80) ty=H-90-th;
  if(ty<70) ty=70;
  tip.style.left=tx+'px'; tip.style.top=ty+'px';
  document.getElementById('compose-panel')?.classList.remove('open');
}

function hideTooltip() {
  const tip=document.getElementById('tooltip');
  if(tip){tip.classList.remove('visible');tip.style.display='none';}
  curTipId=null;
}

function _initTooltipClose() {
  document.getElementById('tip-close')?.addEventListener('click', hideTooltip);
  document.getElementById('sr-close')?.addEventListener('click', ()=>document.getElementById('sr-reveal')?.classList.remove('visible'));
  document.getElementById('tip-react')?.addEventListener('click', async()=>{
    if(!curTipId) return;
    const note=await apiReact(curTipId); if(!note) return;
    const local=state.notes.find(n=>n._id===curTipId); if(local) local.reactions=note.reactions;
    const s=starMap[curTipId]; if(s) s.baseR=Math.max(4,4+note.reactions*.65);
    const meta=document.getElementById('tip-meta');
    if(meta) meta.innerHTML=`${ME[note.mood]||'✦'} ${note.mood.toUpperCase()} &nbsp;·&nbsp; ${formatAge(note.timestamp)} &nbsp;·&nbsp; ✦ ×${note.reactions}`;
    const rb=document.getElementById('tip-react'); if(rb) rb.textContent=`✦ Orb Sent! (${note.reactions} total)`;
    toast('Reaction orb released ✦');
  });
}

// ── Compose ───────────────────────────────────────────────
function _initCompose() {
  document.getElementById('compose-btn')?.addEventListener('click',()=>{
    document.getElementById('compose-panel')?.classList.toggle('open'); hideTooltip();
  });
  document.querySelectorAll('.mood-btn').forEach(btn=>btn.addEventListener('click',()=>{
    document.querySelectorAll('.mood-btn').forEach(b=>b.classList.remove('active'));
    btn.classList.add('active'); selMood=btn.dataset.mood;
  }));
  const ta=document.getElementById('note-text');
  ta?.addEventListener('input',()=>{ const cc=document.getElementById('char-count'); if(cc) cc.textContent=`${ta.value.length} / 280`; });
  document.getElementById('post-btn')?.addEventListener('click', async()=>{
    const text=ta?.value.trim()||''; if(!text){toast('Write something first…');return;}
    const btn=document.getElementById('post-btn'); if(btn) btn.disabled=true;
    const note=await apiPostNote(text,selMood);
    if(!state.notes.find(n=>n._id===note._id)) state.notes.unshift(note);
    getOrCreateStar(note); triggerFallingStar(note);
    if(ta) ta.value='';
    const cc=document.getElementById('char-count'); if(cc) cc.textContent='0 / 280';
    document.getElementById('compose-panel')?.classList.remove('open');
    _refresh(); toast('Your star is falling into the galaxy ✦');
    if(btn) btn.disabled=false;
  });
  initVoiceInput((text,mood)=>{
    if(ta){ta.value=text; const cc=document.getElementById('char-count'); if(cc) cc.textContent=`${text.length} / 280`;}
    if(mood){ selMood=mood; document.querySelectorAll('.mood-btn').forEach(b=>b.classList.remove('active')); document.querySelector(`[data-mood="${mood}"]`)?.classList.add('active'); }
  });
}

// ── Canvas interaction ────────────────────────────────────
function _initInteraction() {
  const c=document.getElementById('c'); let hovId=null;
  c.addEventListener('mousemove',e=>{
    const note=hitTest(e.clientX,e.clientY);
    c.style.cursor=note?'pointer':'crosshair';
    if(note){ if(hovId!==note._id){if(hovId&&starMap[hovId])starMap[hovId].hover=false;hovId=note._id;starMap[note._id].hover=true;} }
    else{ if(hovId&&starMap[hovId])starMap[hovId].hover=false; hovId=null; }
  });
  c.addEventListener('click',e=>{ const note=hitTest(e.clientX,e.clientY); if(note) showTooltip(note,e.clientX,e.clientY); else hideTooltip(); });
  let ts=null;
  c.addEventListener('touchstart',e=>{ts={x:e.touches[0].clientX,y:e.touches[0].clientY,t:Date.now()};},{passive:true});
  c.addEventListener('touchend',e=>{
    if(!ts)return; const t=e.changedTouches[0],dt=Date.now()-ts.t;
    if(dt<300&&Math.hypot(t.clientX-ts.x,t.clientY-ts.y)<12){ const note=hitTest(t.clientX,t.clientY); if(note) showTooltip(note,t.clientX,t.clientY); else hideTooltip(); }
    ts=null;
  });
}

boot();
