const express = require('express');
const router = express.Router();

const noteController = require('../controllers/note.controller');
const shareController = require('../controllers/share.controller');
const authMiddleware = require('../middlewares/auth.middleware');
const validate = require('../middlewares/validate.middleware');
const { noteValidator, shareValidator } = require('../validators/note.validator');

// Every route below requires a valid access token
router.use(authMiddleware);

router.post('/', noteValidator, validate, noteController.createNote);
router.get('/', noteController.getNotes); // supports ?search=&tag=&from=&to=
router.get('/export', noteController.exportNotes); // download all notes as JSON
router.post('/import', noteController.importNotes); // body: { notes: [...] }
router.get('/:id', noteController.getNoteById);
router.put('/:id', noteValidator, validate, noteController.updateNote);
router.patch('/:id/draft', noteController.saveDraft);
router.delete('/:id', noteController.deleteNote); // soft delete → trash

// Share link management (owner only)
router.post('/:id/share', shareValidator, validate, shareController.createShareLink);
router.delete('/:id/share', shareController.revokeShareLink);

module.exports = router;
