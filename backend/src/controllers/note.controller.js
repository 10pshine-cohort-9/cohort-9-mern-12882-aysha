const noteService = require('../services/note.service');
const ApiResponse = require('../utils/ApiResponse');
const { emitToUser } = require('../config/socket');

const createNote = async (req, res, next) => {
  try {
    const note = await noteService.createNote(req.user.id, req.body);
    emitToUser(req.user.id, 'notes:changed', { reason: 'created', noteId: note.id });
    res.status(201).json(new ApiResponse(201, note, 'Note created'));
  } catch (err) {
    next(err);
  }
};

const getNotes = async (req, res, next) => {
  try {
    const { search, tag, from, to } = req.query;
    const notes = await noteService.getNotes(req.user.id, { search, tag, from, to });
    res.status(200).json(new ApiResponse(200, notes, 'Notes fetched'));
  } catch (err) {
    next(err);
  }
};

const getNoteById = async (req, res, next) => {
  try {
    const note = await noteService.getNoteById(req.user.id, req.params.id);
    res.status(200).json(new ApiResponse(200, note, 'Note fetched'));
  } catch (err) {
    next(err);
  }
};

const updateNote = async (req, res, next) => {
  try {
    const note = await noteService.updateNote(req.user.id, req.params.id, req.body);
    emitToUser(req.user.id, 'notes:changed', { reason: 'updated', noteId: note.id });
    res.status(200).json(new ApiResponse(200, note, 'Note updated'));
  } catch (err) {
    next(err);
  }
};

const saveDraft = async (req, res, next) => {
  try {
    const note = await noteService.saveDraft(req.user.id, req.params.id, req.body.content);
    emitToUser(req.user.id, 'notes:changed', { reason: 'draft', noteId: note.id });
    res.status(200).json(new ApiResponse(200, note, 'Draft saved'));
  } catch (err) {
    next(err);
  }
};

const deleteNote = async (req, res, next) => {
  try {
    await noteService.softDeleteNote(req.user.id, req.params.id);
    emitToUser(req.user.id, 'notes:changed', { reason: 'deleted', noteId: req.params.id });
    res.status(200).json(new ApiResponse(200, null, 'Note moved to trash'));
  } catch (err) {
    next(err);
  }
};

// Export all of the user's active notes as a downloadable JSON payload
const exportNotes = async (req, res, next) => {
  try {
    const notes = await noteService.getNotes(req.user.id, {});
    const exportPayload = notes.map((n) => ({
      title: n.title,
      content: n.content,
      tags: n.tags,
      color: n.color
    }));
    res.status(200).json(new ApiResponse(200, exportPayload, 'Notes exported'));
  } catch (err) {
    next(err);
  }
};

// Import notes from a previously exported JSON array
const importNotes = async (req, res, next) => {
  try {
    const { notes } = req.body; // expects { notes: [ { title, content, tags, color }, ... ] }
    const created = await noteService.importNotes(req.user.id, notes || []);
    emitToUser(req.user.id, 'notes:changed', { reason: 'imported' });
    res.status(201).json(new ApiResponse(201, created, `${created.length} note(s) imported`));
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createNote,
  getNotes,
  getNoteById,
  updateNote,
  saveDraft,
  deleteNote,
  exportNotes,
  importNotes
};
