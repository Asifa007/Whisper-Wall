// backend/routes/notes.js
const router = require('express').Router();
const { getNotes, createNote, deleteExpired } = require('../controllers/notesController');
const { analyzeMood } = require('../utils/moodAnalyzer');

router.get('/',             getNotes);
router.post('/',            createNote);
router.delete('/expired',   deleteExpired);
router.post('/analyze-mood', (req, res) => {
  const { text } = req.body;
  if (!text) return res.status(400).json({ success: false, error: 'Text required' });
  res.json({ success: true, data: analyzeMood(text) });
});

module.exports = router;
