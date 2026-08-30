const { Op } = require('sequelize');
const Note = require('../models/note.model');
const ApiError = require('../utils/ApiError');

const createNote = async (userId, data) => {
  const note = await Note.create({
    title: data.title,
    content: data.content || '',
    tags: data.tags || null,
    color: data.color || '#378ADD',
    user_id: userId
  });
  return note;
};

// Handles listing notes with optional search (title/content), tag filter,
// and date range filter. Always scoped to the logged-in user and excludes
// soft-deleted notes.
const getNotes = async (userId, { search, tag, from, to } = {}) => {
  const where = { user_id: userId, is_deleted: false };

  if (search) {
    where[Op.or] = [
      { title: { [Op.like]: `%${search}%` } },
      { content: { [Op.like]: `%${search}%` } }
    ];
  }

  if (tag) {
    where.tags = { [Op.like]: `%${tag}%` };
  }

  if (from || to) {
    where.created_at = {};
    if (from) where.created_at[Op.gte] = new Date(from);
    if (to) where.created_at[Op.lte] = new Date(to);
  }

  return Note.findAll({ where, order: [['updated_at', 'DESC']] });
};

const getNoteById = async (userId, noteId) => {
  const note = await Note.findOne({
    where: { id: noteId, user_id: userId, is_deleted: false }
  });
  if (!note) throw new ApiError(404, 'Note not found');
  return note;
};

const updateNote = async (userId, noteId, data) => {
  const note = await getNoteById(userId, noteId);
  await note.update({
    title: data.title ?? note.title,
    content: data.content ?? note.content,
    tags: data.tags ?? note.tags,
    color: data.color ?? note.color
  });
  return note;
};

// Auto-save draft — lighter-weight update, does not require full validation
const saveDraft = async (userId, noteId, content) => {
  const note = await Note.findOne({ where: { id: noteId, user_id: userId, is_deleted: false } });
  if (!note) throw new ApiError(404, 'Note not found');
  await note.update({ content, is_draft: true });
  return note;
};

// Soft delete — moves note to trash instead of permanently removing it
const softDeleteNote = async (userId, noteId) => {
  const note = await getNoteById(userId, noteId);
  await note.update({ is_deleted: true });
  return note;
};

const getTrash = async (userId) => {
  return Note.findAll({ where: { user_id: userId, is_deleted: true } });
};

const restoreNote = async (userId, noteId) => {
  const note = await Note.findOne({ where: { id: noteId, user_id: userId, is_deleted: true } });
  if (!note) throw new ApiError(404, 'Note not found in trash');
  await note.update({ is_deleted: false });
  return note;
};

const permanentlyDeleteNote = async (userId, noteId) => {
  const note = await Note.findOne({ where: { id: noteId, user_id: userId, is_deleted: true } });
  if (!note) throw new ApiError(404, 'Note not found in trash');
  await note.destroy();
};

// Bulk-creates notes from an imported JSON array. Skips entries without a title.
const importNotes = async (userId, notesArray) => {
  if (!Array.isArray(notesArray) || notesArray.length === 0) {
    throw new ApiError(400, 'No notes found to import');
  }

  const validEntries = notesArray.filter((n) => n && n.title);
  if (validEntries.length === 0) {
    throw new ApiError(400, 'Imported file has no valid notes (each note needs a title)');
  }

  const created = await Note.bulkCreate(
    validEntries.map((n) => ({
      title: n.title,
      content: n.content || '',
      tags: n.tags || null,
      color: n.color || '#378ADD',
      user_id: userId
    }))
  );

  return created;
};

module.exports = {
  createNote,
  getNotes,
  getNoteById,
  updateNote,
  saveDraft,
  softDeleteNote,
  getTrash,
  restoreNote,
  permanentlyDeleteNote,
  importNotes
};
