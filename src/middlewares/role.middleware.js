const { formatResponse } = require("../utils/responseFormatter");

exports.restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json(formatResponse(false, "Forbidden"));
    }
    next();
  };
};
