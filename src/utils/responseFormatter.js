exports.formatResponse = (
  success,
  message,
  data = null,
  error = null,
  token = null
) => {
  return { success, message, data, error, token };
};
