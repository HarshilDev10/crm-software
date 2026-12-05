const jwt = require("jsonwebtoken");

const SESSION_IDLE_MS = 10 * 60 * 1000; // 10-minute sliding inactivity expiration

// Read and clean JWT secret from environment; server startup checks it exists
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

// Sign a 10-minute sliding JWT and write it to the HTTP-only cookie
const issueSessionCookie = (res, req, payload) => {
  const token = jwt.sign(
    { id: payload.id, email: payload.email, role: payload.role },
    getJwtSecret(),
    { expiresIn: "10m" }
  );

  res.cookie("token", token, {
    ...getCookieOptions(req),
    maxAge: SESSION_IDLE_MS,
  });

  return token;
};

// Verify the JWT cookie and refresh the 10-minute sliding expiration on active requests
const verifyToken = (req, res, next) => {
  const token = req.cookies && req.cookies.token;

  if (!token) {
    return res.status(401).json({ message: "Unauthorized: Please login first" });
  }

  try {
    const decoded = jwt.verify(token, getJwtSecret());
    // Attach decoded user identity (id, email, role) so controllers know who is logged in
    req.user = decoded;
    // Slide the 10-minute session window forward on every valid authenticated request
    issueSessionCookie(res, req, decoded);
    next();
  } catch {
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
  SESSION_IDLE_MS,
  getJwtSecret,
  getCookieOptions,
  issueSessionCookie,
  verifyToken,
  authorize,
};
