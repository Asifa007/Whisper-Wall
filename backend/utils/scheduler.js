// backend/utils/scheduler.js
const cron = require('node-cron');
const { Note, memStore } = require('../database/schema');
const mongoose = require('mongoose');

const db = () => mongoose.connection.readyState === 1;

const UPLIFT = [
  "You are not alone — somewhere in this galaxy, another star shines for you. 🌟",
  "Even the darkest nebula hides a star being born. Your time is coming. ✨",
  "The universe whispered your name into existence. That alone is extraordinary. 🌌",
  "Every scar is a supernova — destruction that created something new. 💫",
  "You have survived every hard day so far. 100% success rate. Keep going. 🚀",
  "Distance between stars doesn't make them any less of a constellation. 🌠",
  "You are made of the same atoms as galaxies. You were always vast. ⭐",
  "Rest is not failure. Even black holes pause between consuming worlds. 🖤",
];

function initScheduler(broadcast) {
  // Cleanup expired notes every 5 minutes
  cron.schedule('*/5 * * * *', async () => {
    try {
      let removed;
      if (db()) {
        const r = await Note.deleteMany({ timestamp: { $lt: new Date(Date.now() - 86400000) } });
        removed = r.deletedCount;
      } else {
        removed = await memStore.deleteExpired();
      }
      if (removed > 0) {
        console.log(`✦ Purged ${removed} expired notes`);
        broadcast({ type: 'EXPIRED_PURGE', count: removed });
      }
    } catch (e) { console.error('Scheduler cleanup error:', e.message); }
  });

  // Shooting star every hour + demo fire after 10s
  const fireShooting = async () => {
    try {
      const notes = db() ? await Note.find({}) : await memStore.findAll();
      if (!notes.length) return;
      const note   = notes[Math.floor(Math.random() * notes.length)];
      const uplift = UPLIFT[Math.floor(Math.random() * UPLIFT.length)];
      broadcast({ type: 'SHOOTING_STAR', data: { note, uplifting: uplift } });
    } catch (e) { console.error('Shooting star error:', e.message); }
  };

  cron.schedule('0 * * * *', fireShooting);
  setTimeout(fireShooting, 10000);
}

module.exports = { initScheduler, UPLIFT };
