const jwt = require("jsonwebtoken");

function signToken(user, secret) {
  return jwt.sign({ id: user.id, name: user.name }, secret, { expiresIn: "7d" });
}

/** Express middleware: requires a valid `Authorization: Bearer <token>`. */
function requireAuth(secret) {
  return (req, res, next) => {
    const [scheme, token] = (req.headers.authorization || "").split(" ");
    if (scheme !== "Bearer" || !token) {
      return res.status(401).json({ error: "Missing token" });
    }
    try {
      req.user = jwt.verify(token, secret);
      next();
    } catch {
      res.status(401).json({ error: "Invalid or expired token" });
    }
  };
}

module.exports = { signToken, requireAuth };
