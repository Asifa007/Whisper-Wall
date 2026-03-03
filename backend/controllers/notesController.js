// backend/controllers/notesController.js
const { Note, memStore } = require('../database/schema');
const mongoose = require('mongoose');

const db = () => mongoose.connection.readyState === 1;
let broadcast = () => {};
const setBroadcast = fn => { broadcast = fn; };

const getNotes = async (req, res) => {
  try {
    const data = db() ? await Note.find({}).sort({ timestamp: -1 }) : await memStore.findAll();
    res.json({ success: true, data });
  } catch (e) { res.status(500).json({ success: false, error: e.message }); }
};

const createNote = async (req, res) => {
  try {
    const { content, mood } = req.body;
    if (!content?.trim()) return res.status(400).json({ success: false, error: 'Content required' });
    if (!['happy','sad','love','motivational'].includes(mood))
      return res.status(400).json({ success: false, error: 'Invalid mood' });
    const note = db()
      ? await Note.create({ content: content.trim(), mood })
      : await memStore.create({ content: content.trim(), mood });
    broadcast({ type: 'NEW_NOTE', data: note });
    res.status(201).json({ success: true, data: note });
  } catch (e) { res.status(500).json({ success: false, error: e.message }); }
};

const deleteExpired = async (req, res) => {
  try {
    let removed;
    if (db()) {
      const r = await Note.deleteMany({ timestamp: { $lt: new Date(Date.now() - 86400000) } });
      removed = r.deletedCount;
    } else {
      removed = await memStore.deleteExpired();
    }
    if (removed > 0) broadcast({ type: 'EXPIRED_PURGE', count: removed });
    res.json({ success: true, removed });
  } catch (e) { res.status(500).json({ success: false, error: e.message }); }
};

module.exports = { getNotes, createNote, deleteExpired, setBroadcast };
