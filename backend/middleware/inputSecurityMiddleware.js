const isUnsafeKey = (key) => {
  return (
    key.startsWith("$") ||
    key.includes(".") ||
    key === "__proto__" ||
    key === "prototype" ||
    key === "constructor"
  );
};

// Check incoming JSON objects for unsafe MongoDB keys
const containsUnsafeKeys = (value) => {
  if (Array.isArray(value)) {
    return value.some(containsUnsafeKeys);
  }

  if (value && typeof value === "object") {
    for (const [key, nestedValue] of Object.entries(value)) {
      if (isUnsafeKey(key) || containsUnsafeKeys(nestedValue)) {
        return true;
      }
    }
  }

  return false;
};

const inputSecurityMiddleware = (req, res, next) => {
  if (req.body && containsUnsafeKeys(req.body)) {
    return res.status(400).json({
      success: false,
      message: "Request contains invalid input fields.",
    });
  }

  next();
};

module.exports = inputSecurityMiddleware;
