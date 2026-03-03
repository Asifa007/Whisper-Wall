// frontend/src/moodBackground.js
const OVERLAY = {
  happy:        'rgba(60,45, 0,0.13)',
  sad:          'rgba( 0,15,50,0.18)',
  love:         'rgba(50, 0,25,0.14)',
  motivational: 'rgba( 0,35,10,0.12)',
};
export function getDominantMood(notes) {
  if (!notes?.length) return null;
  const c = {};
  notes.forEach(n => { c[n.mood] = (c[n.mood]||0)+1; });
  return Object.entries(c).sort((a,b)=>b[1]-a[1])[0][0];
}
export function updateMoodBackground(notes) {
  const el = document.getElementById('mood-overlay');
  if (!el) return;
  const m = getDominantMood(notes);
  el.style.background = m ? (OVERLAY[m]||'transparent') : 'transparent';
}
