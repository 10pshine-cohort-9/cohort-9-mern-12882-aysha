const express = require('express');
const router = express.Router();

const shareController = require('../controllers/share.controller');

// Public route — anyone with the token can view the note, no login needed
router.get('/:token', shareController.getSharedNote);

module.exports = router;
