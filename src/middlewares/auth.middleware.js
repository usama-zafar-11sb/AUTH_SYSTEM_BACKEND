const jwt = require("jsonwebtoken");
const { formatResponse } = require("../utils/responseFormatter");

exports.protect = (req, res, next) => {
  let token;

  // ✅ Check cookie first
  if (req.cookies && req.cookies.accessToken) {
    token = req.cookies.accessToken;
  }

  // ✅ Then check Authorization header (Bearer token)
  else if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer ")
  ) {
    token = req.headers.authorization.split(" ")[1];
  }

  // ❌ No token found
  if (!token) {
    return res
      .status(401)
      .json(formatResponse(false, "No token provided", null, null, null));
  }

  // ✅ Verify token
  try {
    if (!process.env.JWT_ACCESS_SECRET) {
      throw new Error("JWT secret not configured");
    }

    const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res
      .status(401)
      .json(formatResponse(false, "Token invalid", null, null, null));
  }
};
