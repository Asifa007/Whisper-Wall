// frontend/src/api.js — API client with in-memory fallback
class MemStore {
  constructor() { this.notes=[]; this.nextId=1; this._seed(); }
  _seed() {
    const s=[
      ['The stars remember every wish you forgot to say.','love'],
      ['On the hardest days, gravity is just a suggestion.','motivational'],
      ['I cried today and somehow felt lighter after.','sad'],
      ['She smiled and I forgot what silence sounded like.','love'],
      ['Every sunrise is the universe trying again.','happy'],
      ['You are allowed to rest. Stars do too.','motivational'],
      ['Missing you feels like a black hole in my chest.','sad'],
      ['Today was golden. Absolutely golden.','happy'],
      ["Distance doesn't erase the light you carry.",'love'],
      ['Small steps still cross galaxies given enough time.','motivational'],
      ['Laughed until my ribs hurt. Best medicine.','happy'],
      ['Somewhere, someone is looking at the same moon.','sad'],
    ];
    s.forEach(([content,mood],i)=>{
      const n=this.create(content,mood);
      n.timestamp=new Date(Date.now()-i*3200000-Math.random()*800000).toISOString();
      n.reactions=Math.floor(Math.random()*7);
    });
  }
  create(content,mood) {
    const n={_id:String(this.nextId++),content,mood,timestamp:new Date().toISOString(),reactions:0};
    this.notes.unshift(n); return n;
  }
  getAll() { const c=Date.now()-86400000; return this.notes.filter(n=>new Date(n.timestamp).getTime()>c); }
  react(id) { const n=this.notes.find(x=>x._id===id); if(n){n.reactions++;return n;} return null; }
  purge() { const c=Date.now()-86400000,b=this.notes.length; this.notes=this.notes.filter(n=>new Date(n.timestamp).getTime()>c); return b-this.notes.length; }
}

export const mem = new MemStore();
export let usingBackend = false;

async function jFetch(url,opts={}) {
  const r=await fetch(url,{headers:{'Content-Type':'application/json'},...opts});
  if(!r.ok) throw new Error(`HTTP ${r.status}`);
  return r.json();
}

export async function apiGetNotes() {
  try { const j=await jFetch('/api/notes'); usingBackend=true; return j.data; }
  catch { usingBackend=false; return mem.getAll(); }
}
export async function apiPostNote(content,mood) {
  try { const j=await jFetch('/api/notes',{method:'POST',body:JSON.stringify({content,mood})}); return j.data; }
  catch { return mem.create(content,mood); }
}
export async function apiReact(id) {
  try { const j=await jFetch(`/api/reactions/${id}`,{method:'POST'}); return j.data; }
  catch { return mem.react(id); }
}
export async function apiPurge() {
  try { const j=await jFetch('/api/notes/expired',{method:'DELETE'}); return j.removed; }
  catch { return mem.purge(); }
}
