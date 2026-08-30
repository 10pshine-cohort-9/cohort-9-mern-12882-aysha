const noteService = require('../services/note.service');
const ApiResponse = require('../utils/ApiResponse');
const { emitToUser } = require('../config/socket');

const getTrash = async (req, res, next) => {
  try {
    const notes = await noteService.getTrash(req.user.id);
    res.status(200).json(new ApiResponse(200, notes, 'Trash fetched'));
  } catch (err) {
    next(err);
  }
};

const restoreNote = async (req, res, next) => {
  try {
    const note = await noteService.restoreNote(req.user.id, req.params.id);
    emitToUser(req.user.id, 'notes:changed', { reason: 'restored', noteId: note.id });
    res.status(200).json(new ApiResponse(200, note, 'Note restored'));
  } catch (err) {
    next(err);
  }
};

const permanentlyDeleteNote = async (req, res, next) => {
  try {
    await noteService.permanentlyDeleteNote(req.user.id, req.params.id);
    emitToUser(req.user.id, 'notes:changed', { reason: 'permanently_deleted', noteId: req.params.id });
    res.status(200).json(new ApiResponse(200, null, 'Note permanently deleted'));
  } catch (err) {
    next(err);
  }
};

module.exports = { getTrash, restoreNote, permanentlyDeleteNote };
