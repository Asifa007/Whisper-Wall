// frontend/src/voiceInput.js
const KEYWORDS = {
  love:         ['love','heart','adore','cherish','miss','romance','affection'],
  happy:        ['happy','joy','laugh','smile','great','amazing','wonderful','grateful'],
  sad:          ['sad','cry','hurt','pain','alone','lonely','grief','tears','broken'],
  motivational: ['strong','power','achieve','believe','rise','fight','dream','courage'],
};
export function detectMood(text) {
  if (!text) return null;
  const lower = text.toLowerCase();
  const scores = {};
  for (const [mood,kws] of Object.entries(KEYWORDS))
    scores[mood] = kws.filter(k=>lower.includes(k)).length;
  const total = Object.values(scores).reduce((a,b)=>a+b,0);
  if (!total) return null;
  return Object.entries(scores).sort((a,b)=>b[1]-a[1])[0][0];
}
export function initVoiceInput(onResult) {
  const btn = document.getElementById('voice-btn');
  if (!btn) return;
  const SR = window.SpeechRecognition||window.webkitSpeechRecognition;
  if (!SR) { btn.textContent='🎙 Voice not supported'; btn.disabled=true; return; }
  const rec = new SR();
  rec.interimResults=true; rec.lang='en-US';
  rec.onresult = e => {
    const text = Array.from(e.results).map(r=>r[0].transcript).join('');
    onResult(text, detectMood(text));
  };
  rec.onend = () => { btn.classList.remove('recording'); btn.textContent='🎙 \u00A0Hold to Record Voice'; };
  rec.onerror = () => { btn.classList.remove('recording'); btn.textContent='🎙 \u00A0Hold to Record Voice'; };
  const start=()=>{ try{rec.start();btn.classList.add('recording');btn.textContent='🔴 \u00A0Recording… Release to stop';}catch{} };
  const stop =()=>{ try{rec.stop();}catch{} };
  btn.addEventListener('mousedown', start);
  btn.addEventListener('mouseup',   stop);
  btn.addEventListener('touchstart', start, {passive:true});
  btn.addEventListener('touchend',   stop,  {passive:true});
}
