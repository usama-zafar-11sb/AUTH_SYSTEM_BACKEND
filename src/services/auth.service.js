const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/user.model");
const { generateTokens } = require("./token.service");

exports.registerUser = async ({ name, email, password, role }) => {
  const existing = await User.findOne({ email });
  if (existing) throw new Error("User already exists");

  const hashed = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email, password: hashed, role });

  const tokens = generateTokens(user);

  // ✅ Save refreshToken to DB
  user.refreshToken = tokens.refreshToken;
  await user.save();

  return { user, token: tokens.accessToken }; // 👈 sirf accessToken bhejna hai
};

exports.loginUser = async ({ email, password }) => {
  const user = await User.findOne({ email }).select("+password");

  // ✅ Step 1: Email check
  if (!user) {
    throw new Error("Invalid credentials");
  }

  // ✅ Step 2: Password check
  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw new Error("Invalid credentials");
  }

  // ✅ Step 3: Token generation
  const tokens = generateTokens(user);

  // ✅ Save refreshToken to DB
  user.refreshToken = tokens.refreshToken;
  await user.save();

  return { user, token: tokens.accessToken };
};

exports.refreshUserToken = async (refreshToken) => {
  try {
    if (!process.env.JWT_REFRESH_SECRET) {
      throw new Error("JWT refresh secret not configured");
    }

    // Verify refresh token
    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);

    // Find user with this refresh token
    const user = await User.findById(decoded.id);

    if (!user || user.refreshToken !== refreshToken) {
      throw new Error("Invalid refresh token");
    }

    // Generate new tokens
    const tokens = generateTokens(user);

    // Update refresh token in database
    user.refreshToken = tokens.refreshToken;
    await user.save();

    return { user, token: tokens.accessToken };
  } catch (error) {
    if (error.name === "JsonWebTokenError") {
      throw new Error("Invalid refresh token");
    }
    if (error.name === "TokenExpiredError") {
      throw new Error("Refresh token expired");
    }
    throw error;
  }
};
