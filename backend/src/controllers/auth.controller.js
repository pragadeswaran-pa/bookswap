const { ApiError } = require('../utils/ApiError');
const { asyncHandler } = require('../utils/asyncHandler');
const { User } = require('../models/User');
const { hashPassword, verifyPassword } = require('../utils/password');
const {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  hashRefreshToken,
  compareRefreshToken,
} = require('../utils/tokens');

const register = asyncHandler(async (req, res) => {
  const { name, email, password, city, pincode, lat, lng } = req.body;

  const exists = await User.findOne({ email }).select('_id');
  if (exists) throw new ApiError(409, 'Email already registered');

  const passwordHash = await hashPassword(password);

  const location =
    Number.isFinite(lat) && Number.isFinite(lng)
      ? { type: 'Point', coordinates: [lng, lat] }
      : undefined;

  const user = await User.create({
    name,
    email,
    passwordHash,
    city,
    pincode,
    location,
  });

  const accessToken = signAccessToken(user._id);
  const refreshToken = signRefreshToken(user._id);
  user.refreshTokenHash = await hashRefreshToken(refreshToken);
  await user.save();

  res.status(201).json({
    success: true,
    data: {
      user: { id: user._id, name: user.name, email: user.email, city, pincode, location },
      tokens: { accessToken, refreshToken },
    },
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+passwordHash +refreshTokenHash');
  if (!user) throw new ApiError(401, 'Invalid email or password');

  const ok = await verifyPassword(password, user.passwordHash);
  if (!ok) throw new ApiError(401, 'Invalid email or password');

  const accessToken = signAccessToken(user._id);
  const refreshToken = signRefreshToken(user._id);
  user.refreshTokenHash = await hashRefreshToken(refreshToken);
  await user.save();

  res.json({
    success: true,
    data: {
      user: { id: user._id, name: user.name, email: user.email },
      tokens: { accessToken, refreshToken },
    },
  });
});

const me = asyncHandler(async (req, res) => {
  res.json({ success: true, data: req.user });
});

const refresh = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;

  let payload;
  try {
    payload = verifyRefreshToken(refreshToken);
  } catch (_e) {
    throw new ApiError(401, 'Invalid or expired refresh token');
  }

  const user = await User.findById(payload.sub).select('+refreshTokenHash');
  if (!user || !user.refreshTokenHash) throw new ApiError(401, 'Invalid refresh session');

  const matches = await compareRefreshToken(refreshToken, user.refreshTokenHash);
  if (!matches) throw new ApiError(401, 'Invalid refresh session');

  const accessToken = signAccessToken(user._id);
  const newRefreshToken = signRefreshToken(user._id);
  user.refreshTokenHash = await hashRefreshToken(newRefreshToken);
  await user.save();

  res.json({ success: true, data: { tokens: { accessToken, refreshToken: newRefreshToken } } });
});

const logout = asyncHandler(async (req, res) => {
  const header = req.headers.authorization || '';
  const [, accessToken] = header.split(' ');
  if (!accessToken) throw new ApiError(401, 'Missing Authorization token');

  // With stateless access tokens, logout invalidates refresh session.
  const user = await User.findById(req.user._id).select('+refreshTokenHash');
  if (user) {
    user.refreshTokenHash = undefined;
    await user.save();
  }

  res.json({ success: true });
});

module.exports = { register, login, me, refresh, logout };

