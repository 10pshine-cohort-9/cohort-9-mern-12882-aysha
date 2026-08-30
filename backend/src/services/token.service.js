const jwt = require('jsonwebtoken');
const RefreshToken = require('../models/refreshToken.model');

const msFromExpiry = (expiry) => {
  // supports formats like '15m', '7d'
  const unit = expiry.slice(-1);
  const value = parseInt(expiry.slice(0, -1), 10);
  const multipliers = { m: 60 * 1000, h: 60 * 60 * 1000, d: 24 * 60 * 60 * 1000 };
  return value * (multipliers[unit] || 60 * 1000);
};

const generateAccessToken = (user) => {
  return jwt.sign(
    { id: user.id, email: user.email },
    process.env.JWT_ACCESS_SECRET,
    { expiresIn: process.env.JWT_ACCESS_EXPIRY || '15m' }
  );
};

const generateRefreshToken = async (user) => {
  const token = jwt.sign(
    { id: user.id },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: process.env.JWT_REFRESH_EXPIRY || '7d' }
  );

  const expiresAt = new Date(Date.now() + msFromExpiry(process.env.JWT_REFRESH_EXPIRY || '7d'));

  await RefreshToken.create({
    token,
    user_id: user.id,
    expires_at: expiresAt
  });

  return token;
};

const verifyRefreshToken = async (token) => {
  const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);

  const storedToken = await RefreshToken.findOne({ where: { token, user_id: decoded.id } });
  if (!storedToken || storedToken.revoked) {
    throw new Error('Refresh token is invalid or has been revoked');
  }
  if (new Date(storedToken.expires_at) < new Date()) {
    throw new Error('Refresh token has expired');
  }

  return decoded;
};

const revokeRefreshToken = async (token) => {
  await RefreshToken.update({ revoked: true }, { where: { token } });
};

module.exports = {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
  revokeRefreshToken
};
