const express = require('express');
const router = express.Router();

const trashController = require('../controllers/trash.controller');
const authMiddleware = require('../middlewares/auth.middleware');

router.use(authMiddleware);

router.get('/', trashController.getTrash);
router.patch('/:id/restore', trashController.restoreNote);
router.delete('/:id', trashController.permanentlyDeleteNote);

module.exports = router;
