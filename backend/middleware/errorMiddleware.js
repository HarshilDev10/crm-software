// Handle unknown API routes cleanly
const notFoundHandler = (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
};

// Centralized Express error handler so unexpected errors return safe JSON instead of crashing
const errorHandler = (err, req, res, next) => {
  console.error("Unhandled Server Error:", err.message);

  // Handle Multer upload limit errors clearly for the user
  if (err.code === "LIMIT_FILE_SIZE") {
    return res.status(400).json({
      success: false,
      error: "File is too large. Maximum allowed size is 15 MB.",
    });
  }

  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    error: err.message || "Internal Server Error",
  });
};

module.exports = {
  notFoundHandler,
  errorHandler,
};

