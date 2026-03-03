// backend/controllers/reactionsController.js
const { Note, memStore } = require('../database/schema');
const mongoose = require('mongoose');

const db = () => mongoose.connection.readyState === 1;
let broadcast = () => {};
const setBroadcast = fn => { broadcast = fn; };

const addReaction = async (req, res) => {
  try {
    const { noteId } = req.params;
    const note = db()
      ? await Note.findByIdAndUpdate(noteId, { $inc: { reactions: 1 } }, { new: true })
      : await memStore.addReaction(noteId);
    if (!note) return res.status(404).json({ success: false, error: 'Note not found' });
    broadcast({ type: 'REACTION', data: { noteId: note._id, reactions: note.reactions } });
    res.json({ success: true, data: note });
  } catch (e) { res.status(500).json({ success: false, error: e.message }); }
};

module.exports = { addReaction, setBroadcast };
