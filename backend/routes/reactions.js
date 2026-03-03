// backend/routes/reactions.js
const router = require('express').Router();
const { addReaction } = require('../controllers/reactionsController');

router.post('/:noteId', addReaction);

module.exports = router;
