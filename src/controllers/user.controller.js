const User = require("../models/user.model");
const bcrypt = require("bcryptjs");
const { formatResponse } = require("../utils/responseFormatter");

exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find({ isDeleted: false }).select(
      "-password -refreshToken"
    );
    res.json(formatResponse(true, "Users fetched", users));
  } catch (error) {
    res.status(500).json(formatResponse(false, "Error fetching users"));
  }
};

exports.getProfile = (req, res) => {
  res.json(formatResponse(true, "Profile fetched", req.user));
};

exports.updateProfile = async (req, res) => {
  try {
    const { name, email } = req.body;
    const updateData = {};

    if (name) updateData.name = name;
    if (email) updateData.email = email;

    const updated = await User.findByIdAndUpdate(req.user.id, updateData, {
      new: true,
      runValidators: true,
    }).select("-password -refreshToken");

    if (!updated) {
      return res.status(404).json(formatResponse(false, "User not found"));
    }

    res.json(formatResponse(true, "Profile updated", updated));
  } catch (error) {
    if (error.code === 11000) {
      return res
        .status(400)
        .json(formatResponse(false, "Email already exists"));
    }
    res.status(500).json(formatResponse(false, "Error updating profile"));
  }
};

exports.changePassword = async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;

    if (!oldPassword || !newPassword) {
      return res
        .status(400)
        .json(formatResponse(false, "Both old and new password are required"));
    }

    if (newPassword.length < 6) {
      return res
        .status(400)
        .json(
          formatResponse(false, "New password must be at least 6 characters")
        );
    }

    const user = await User.findById(req.user.id).select("+password");

    if (!user) {
      return res.status(404).json(formatResponse(false, "User not found"));
    }

    const isMatch = await bcrypt.compare(oldPassword, user.password);
    if (!isMatch) {
      return res
        .status(400)
        .json(formatResponse(false, "Old password incorrect"));
    }

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    res.json(formatResponse(true, "Password changed successfully"));
  } catch (error) {
    res.status(500).json(formatResponse(false, "Error changing password"));
  }
};

exports.hardDelete = async (req, res) => {
  try {
    const deleted = await User.findByIdAndDelete(req.user.id);

    if (!deleted) {
      return res.status(404).json(formatResponse(false, "User not found"));
    }

    res.json(formatResponse(true, "User deleted successfully"));
  } catch (error) {
    res.status(500).json(formatResponse(false, "Error deleting user"));
  }
};

// Keep the soft delete function as well for reference
exports.softDelete = async (req, res) => {
  try {
    const deleted = await User.findByIdAndDelete(req.user.id);

    if (!deleted) {
      return res.status(404).json(formatResponse(false, "User not found"));
    }

    res.json(formatResponse(true, "User deleted successfully"));
  } catch (error) {
    res.status(500).json(formatResponse(false, "Error deleting user"));
  }
};
