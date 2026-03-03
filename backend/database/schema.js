// backend/database/schema.js
const mongoose = require('mongoose');

/* ── Mongoose Schema ──────────────────────────────── */
const NoteSchema = new mongoose.Schema({
  content:        { type: String, required: true, maxlength: 300, trim: true },
  mood:           { type: String, enum: ['happy','sad','love','motivational'], required: true },
  timestamp:      { type: Date, default: Date.now, expires: 86400 },
  reactions:      { type: Number, default: 0, min: 0 },
  isShootingStar: { type: Boolean, default: false },
});

const Note = mongoose.models.Note || mongoose.model('Note', NoteSchema);

/* ── In-Memory Fallback ───────────────────────────── */
class InMemoryStore {
  constructor() { this.notes = []; this.nextId = 1; this._seed(); }

  _seed() {
    const seeds = [
      ['The stars remember every wish you forgot to say.',    'love'],
      ['On the hardest days, gravity is just a suggestion.',  'motivational'],
      ['I cried today and somehow felt lighter after.',        'sad'],
      ['She smiled and I forgot what silence sounded like.',  'love'],
      ['Every sunrise is the universe trying again.',          'happy'],
      ['You are allowed to rest. Stars do too.',               'motivational'],
      ['Missing you feels like a black hole in my chest.',    'sad'],
      ['Today was golden. Absolutely golden.',                 'happy'],
      ["Distance doesn't erase the light you carry.",         'love'],
      ['Small steps still cross galaxies given enough time.', 'motivational'],
    ];
    seeds.forEach(([content, mood], i) => {
      const n = this._make(content, mood);
      n.timestamp = new Date(Date.now() - i * 3200000 - Math.random() * 800000);
      n.reactions = Math.floor(Math.random() * 7);
    });
  }

  _make(content, mood) {
    const n = { _id: String(this.nextId++), content, mood,
                timestamp: new Date(), reactions: 0, isShootingStar: false };
    this.notes.unshift(n);
    return n;
  }

  async create(data)    { return this._make(data.content, data.mood); }
  async findAll()       { const c=Date.now()-86400000; return this.notes.filter(n=>n.timestamp>c); }
  async findById(id)    { return this.notes.find(n=>n._id===id)||null; }
  async addReaction(id) { const n=this.notes.find(x=>x._id===id); if(n){n.reactions++;return n;} return null; }
  async deleteExpired() { const c=Date.now()-86400000,b=this.notes.length; this.notes=this.notes.filter(n=>n.timestamp>c); return b-this.notes.length; }
}

const memStore = new InMemoryStore();
module.exports = { Note, memStore };
