export default function requireAdmin(req, res, next) {
  const roleHeader = req.headers["x-admin-role"];

  if (roleHeader !== "ADMIN") {
    return res.status(403).json({ message: "Forbidden: Admin access required." });
  }

  return next();
}
