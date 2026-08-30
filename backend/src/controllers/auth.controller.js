const authService = require('../services/auth.service');
const ApiResponse = require('../utils/ApiResponse');
const logger = require('../config/logger');

const signup = async (req, res, next) => {
  try {
    const result = await authService.signup(req.body);
    logger.info({ userId: result.user.id }, 'New user signed up');
    res.status(201).json(new ApiResponse(201, result, 'Account created successfully'));
  } catch (err) {
    next(err);
  }
};

const login = async (req, res, next) => {
  try {
    const result = await authService.login(req.body);
    logger.info({ userId: result.user.id }, 'User logged in');
    res.status(200).json(new ApiResponse(200, result, 'Logged in successfully'));
  } catch (err) {
    next(err);
  }
};

const refresh = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    const result = await authService.refresh(refreshToken);
    res.status(200).json(new ApiResponse(200, result, 'Access token refreshed'));
  } catch (err) {
    next(err);
  }
};

const logout = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    await authService.logout(refreshToken);
    res.status(200).json(new ApiResponse(200, null, 'Logged out successfully'));
  } catch (err) {
    next(err);
  }
};

module.exports = { signup, login, refresh, logout };
