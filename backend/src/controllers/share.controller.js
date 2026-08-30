const shareService = require('../services/share.service');
const ApiResponse = require('../utils/ApiResponse');

// Protected — owner generates a share link for their note
const createShareLink = async (req, res, next) => {
  try {
    const { permission, preset, expiresInMinutes } = req.body;
    const result = await shareService.createShareLink(req.user.id, req.params.id, {
      permission,
      preset,
      expiresInMinutes
    });
    res.status(200).json(new ApiResponse(200, result, 'Share link created'));
  } catch (err) {
    next(err);
  }
};

// Protected — owner revokes an active share link
const revokeShareLink = async (req, res, next) => {
  try {
    await shareService.revokeShareLink(req.user.id, req.params.id);
    res.status(200).json(new ApiResponse(200, null, 'Share link revoked'));
  } catch (err) {
    next(err);
  }
};

// Public — anyone with the link can view the note, no auth required
const getSharedNote = async (req, res, next) => {
  try {
    const note = await shareService.getSharedNoteByToken(req.params.token);
    res.status(200).json(new ApiResponse(200, note, 'Shared note fetched'));
  } catch (err) {
    next(err);
  }
};

module.exports = { createShareLink, revokeShareLink, getSharedNote };
