const { body } = require('express-validator');

const noteValidator = [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('content').optional().isString(),
  body('tags').optional().isString(),
  body('color').optional().isString()
];

const shareValidator = [
  body('permission')
    .optional()
    .isIn(['view', 'edit'])
    .withMessage('Permission must be either view or edit'),
  body('expiresInMinutes')
    .optional()
    .isInt({ min: 1 })
    .withMessage('expiresInMinutes must be a positive integer')
];

module.exports = { noteValidator, shareValidator };
