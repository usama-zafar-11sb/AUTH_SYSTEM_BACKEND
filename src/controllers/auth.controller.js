const { validationResult } = require("express-validator");
const {
  registerUser,
  loginUser,
  refreshUserToken,
} = require("../services/auth.service");
const { formatResponse } = require("../utils/responseFormatter");

exports.register = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty())
    return res
      .status(400)
      .json(formatResponse(false, "Validation failed", null, errors.array()));

  try {
    const { user, token } = await registerUser(req.body);

    const safeUser = {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      isDeleted: user.isDeleted,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };

    // Set cookies
    res.cookie("accessToken", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 60 * 60 * 1000, // 1 hour
    });

    res
      .status(201)
      .json(
        formatResponse(true, "User registered", { user: safeUser }, null, token)
      );
  } catch (err) {
    res.status(400).json(formatResponse(false, err.message));
  }
};

exports.login = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty())
    return res
      .status(400)
      .json(formatResponse(false, "Validation failed", null, errors.array()));

  try {
    const { user, token } = await loginUser(req.body);

    const safeUser = {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      isDeleted: user.isDeleted,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };

    // Set cookies
    res.cookie("accessToken", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 60 * 60 * 1000, // 1 hour
    });

    res.json(
      formatResponse(true, "Login successful", { user: safeUser }, null, token)
    );
  } catch (err) {
    res.status(401).json(formatResponse(false, err.message));
  }
};

exports.logout = (req, res) => {
  try {
    res.clearCookie("accessToken");
    res.clearCookie("refreshToken");
    res.json(formatResponse(true, "Logged out successfully"));
  } catch (error) {
    res.status(500).json(formatResponse(false, "Error during logout"));
  }
};

exports.refreshToken = async (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res
        .status(400)
        .json(formatResponse(false, "Refresh token is required"));
    }

    const { user, token } = await refreshUserToken(refreshToken);

    const safeUser = {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      isDeleted: user.isDeleted,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };

    // Set new access token cookie
    res.cookie("accessToken", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 60 * 60 * 1000, // 1 hour
    });

    res.json(
      formatResponse(true, "Token refreshed", { user: safeUser }, null, token)
    );
  } catch (err) {
    res.status(401).json(formatResponse(false, err.message));
  }
};
