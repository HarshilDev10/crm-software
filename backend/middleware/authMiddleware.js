const jwt = require("jsonwebtoken");

// Read and clean JWT secret from environment; server startup already verifies it exists
const getJwtSecret = () => {
  return process.env.JWT_SECRET.trim().replace(/;$/, "");
};

// Build consistent HTTP-only cookie options for both local HTTP and deployed HTTPS
const getCookieOptions = (req) => {
  const isProduction = process.env.NODE_ENV === "production";
  const isHttps = req
    ? req.secure || req.headers["x-forwarded-proto"] === "https"
    : false;
  const useSecure = isProduction || isHttps;

  return {
    httpOnly: true,
    secure: useSecure,
    sameSite: useSecure ? "none" : "lax",
    path: "/",
  };
};

// Verify the JWT stored in the cookie before allowing access to protected routes
const verifyToken = (req, res, next) => {
  const token = req.cookies && req.cookies.token;

  if (!token) {
    return res.status(401).json({ message: "Unauthorized: Please login first" });
  }

  try {
    const decoded = jwt.verify(token, getJwtSecret());
    // Attach the decoded user info (id, email, role) so controllers know who is logged in
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ message: "Session expired or invalid token" });
  }
};

// Restrict a route to specific roles (for example: authorize("admin"))
const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ message: "Access denied" });
    }
    next();
  };
};

module.exports = {
  getJwtSecret,
  getCookieOptions,
  verifyToken,
  authorize,
};

