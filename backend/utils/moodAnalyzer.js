// backend/utils/moodAnalyzer.js
const KEYWORDS = {
  love:         ['love','heart','adore','cherish','miss','romance','affection'],
  happy:        ['happy','joy','laugh','smile','great','amazing','wonderful','grateful'],
  sad:          ['sad','cry','hurt','pain','alone','lonely','grief','tears','broken'],
  motivational: ['strong','power','achieve','believe','rise','fight','dream','courage'],
};

function analyzeMood(text) {
  if (!text) return { mood: 'happy', confidence: 0 };
  const lower = text.toLowerCase();
  const scores = {};
  for (const [mood, kws] of Object.entries(KEYWORDS))
    scores[mood] = kws.filter(k => lower.includes(k)).length;
  const total = Object.values(scores).reduce((a, b) => a + b, 0);
  if (!total) return { mood: 'happy', confidence: 0 };
  const best = Object.entries(scores).sort((a, b) => b[1] - a[1])[0];
  return { mood: best[0], confidence: +(best[1] / total).toFixed(2) };
}

module.exports = { analyzeMood };
