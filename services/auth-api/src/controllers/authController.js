import bcrypt from "bcrypt";
import User, { signupRoles } from "../models/User.js";

const SALT_ROUNDS = 12;
const isValidEmail = (email) => /^\S+@\S+\.\S+$/.test(email);

export async function signup(req, res) {
  const { name, email, password, role } = req.body ?? {};

  if (!name || !email || !password || !role) {
    return res.status(400).json({ message: "Name, email, password, and role are required." });
  }
  if (typeof password !== "string" || password.length < 8) {
    return res.status(400).json({ message: "Password must be at least 8 characters long." });
  }
  if (!isValidEmail(String(email))) {
    return res.status(400).json({ message: "Please enter a valid email address." });
  }
  if (!signupRoles.includes(role)) {
    return res.status(400).json({ message: "Selected role is not valid." });
  }

  const normalizedEmail = String(email).toLowerCase().trim();
  if (await User.exists({ email: normalizedEmail })) {
    return res.status(409).json({ message: "Email is already registered." });
  }

  const user = await User.create({
    name: String(name).trim(),
    email: normalizedEmail,
    password: await bcrypt.hash(password, SALT_ROUNDS),
    role
  });

  return res.status(201).json({ message: "Signup successful.", user: user.toPublic() });
}

export async function login(req, res) {
  const { email, password } = req.body ?? {};

  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required." });
  }

  const user = await User.findOne({ email: String(email).toLowerCase().trim() }).select("+password");
  const passwordMatches = user ? await bcrypt.compare(String(password), user.password) : false;

  if (!user || !passwordMatches) {
    return res.status(401).json({ message: "Invalid email or password." });
  }
  if (user.status === "inactive") {
    return res.status(403).json({ message: "This account has been deactivated. Contact an administrator." });
  }

  return res.status(200).json({ message: "Login successful.", user: user.toPublic() });
}
