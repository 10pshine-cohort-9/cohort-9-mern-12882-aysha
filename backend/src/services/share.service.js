const { nanoid } = require('nanoid');
const Note = require('../models/note.model');
const ApiError = require('../utils/ApiError');

// Preset durations selectable on the frontend dropdown (in minutes)
const PRESET_DURATIONS_MIN = {
  '1hr': 60,
  '1day': 60 * 24,
  '1week': 60 * 24 * 7,
  '1month': 60 * 24 * 30
};

const resolveExpiry = ({ preset, expiresInMinutes }) => {
  // Custom takes priority if explicitly provided
  if (expiresInMinutes) {
    return new Date(Date.now() + expiresInMinutes * 60 * 1000);
  }
  const minutes = PRESET_DURATIONS_MIN[preset] || PRESET_DURATIONS_MIN['1day'];
  return new Date(Date.now() + minutes * 60 * 1000);
};

// Creates (or re-creates) a share link for a note owned by the given user
const createShareLink = async (userId, noteId, { permission, preset, expiresInMinutes }) => {
  const note = await Note.findOne({ where: { id: noteId, user_id: userId, is_deleted: false } });
  if (!note) throw new ApiError(404, 'Note not found');

  const token = nanoid(10);
  const expiresAt = resolveExpiry({ preset, expiresInMinutes });

  await note.update({
    share_token: token,
    is_shared: true,
    share_permission: permission || 'view',
    share_expires_at: expiresAt
  });

  const shareUrl = `${process.env.APP_BASE_URL}/share/${token}`;
  return { shareUrl, token, permission: note.share_permission, expiresAt };
};

// Revokes an active share link
const revokeShareLink = async (userId, noteId) => {
  const note = await Note.findOne({ where: { id: noteId, user_id: userId } });
  if (!note) throw new ApiError(404, 'Note not found');

  await note.update({ share_token: null, is_shared: false, share_expires_at: null });
};

// Public lookup by token — no auth required. Used by the public /share/:token page.
const getSharedNoteByToken = async (token) => {
  const note = await Note.findOne({ where: { share_token: token, is_shared: true } });

  if (!note) {
    throw new ApiError(404, 'This share link is invalid or has been revoked');
  }

  if (note.share_expires_at && new Date(note.share_expires_at) < new Date()) {
    // Auto-expire: clear the token so it can no longer be used
    await note.update({ share_token: null, is_shared: false });
    throw new ApiError(410, 'This share link has expired');
  }

  return {
    title: note.title,
    content: note.content,
    color: note.color,
    permission: note.share_permission,
    updatedAt: note.updated_at
  };
};

module.exports = { createShareLink, revokeShareLink, getSharedNoteByToken };
