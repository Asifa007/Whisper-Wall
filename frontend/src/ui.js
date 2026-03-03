// frontend/src/ui.js — Toast, stats, note list, loading bar
import { getDominantMood } from './moodBackground.js';

const MOOD_COLOR={happy:'#FFD700',sad:'#4A9EFF',love:'#FF6EB4',motivational:'#50E878'};
const MOOD_EMOJI={happy:'☀️',sad:'🌊',love:'🌸',motivational:'⚡'};

let _tt;
export function toast(msg,ms=3000) {
  const el=document.getElementById('toast'); if(!el) return;
  el.textContent=msg; el.classList.add('show');
  clearTimeout(_tt); _tt=setTimeout(()=>el.classList.remove('show'),ms);
}
export function formatAge(iso) {
  const ms=Date.now()-new Date(iso).getTime();
  if(ms<60000)    return 'just now';
  if(ms<3600000)  return `${Math.floor(ms/60000)}m ago`;
  return `${Math.floor(ms/3600000)}h ago`;
}
export function updateStats(notes) {
  const ce=document.getElementById('s-count');
  const me=document.getElementById('s-mood');
  if(ce) ce.textContent=notes.length;
  if(me){ const d=getDominantMood(notes); me.textContent=d?`${MOOD_EMOJI[d]} ${d.charAt(0).toUpperCase()+d.slice(1)}`:'—'; }
}
export function renderNotesList(notes,onClickNote) {
  const list=document.getElementById('notes-list'); if(!list) return;
  list.innerHTML='';
  notes.slice(0,20).forEach(note=>{
    const color=MOOD_COLOR[note.mood]||'#fff', emoji=MOOD_EMOJI[note.mood]||'✦';
    const div=document.createElement('div');
    div.className='nli';
    div.innerHTML=`<div class="nli-mood" style="color:${color}">${emoji} ${note.mood}</div><div class="nli-txt">${note.content}</div>`;
    div.onclick=()=>onClickNote(note);
    list.appendChild(div);
  });
}
let _li;
export function startLoader() {
  const bar=document.getElementById('l-bar'); if(!bar) return;
  let p=0; _li=setInterval(()=>{ p=Math.min(95,p+Math.random()*18); bar.style.width=p+'%'; },120);
}
export function finishLoader(cb) {
  clearInterval(_li);
  const bar=document.getElementById('l-bar'); if(bar) bar.style.width='100%';
  setTimeout(()=>{
    const el=document.getElementById('loading');
    if(el){ el.classList.add('done'); setTimeout(()=>el.style.display='none',1400); }
    cb?.();
  },400);
}
