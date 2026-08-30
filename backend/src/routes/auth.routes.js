const express = require('express');
const router = express.Router();

const authController = require('../controllers/auth.controller');
const { signupValidator, loginValidator } = require('../validators/auth.validator');
const validate = require('../middlewares/validate.middleware');
const { loginLimiter } = require('../config/rateLimiter');

router.post('/signup', signupValidator, validate, authController.signup);
router.post('/login', loginLimiter, loginValidator, validate, authController.login);
router.post('/refresh-token', authController.refresh);
router.post('/logout', authController.logout);

module.exports = router;
