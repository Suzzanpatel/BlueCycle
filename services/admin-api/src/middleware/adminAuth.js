/**
 * Placeholder admin guard.
 *
 * WARNING: this only checks for a fixed header that the admin client always sends, so it does
 * NOT provide real security — anyone can send the header. Replace it with token-based auth
 * (e.g. a JWT issued by auth-api and checked for role === "Admin") before deploying.
 * See docs/SECURITY.md.
 */
export default function requireAdmin(req, res, next) {
  if (req.headers["x-admin-role"] !== "ADMIN") {
    return res.status(403).json({ message: "Forbidden: Admin access required." });
  }
  return next();
}
