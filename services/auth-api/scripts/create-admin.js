/**
 * Creates (or promotes) an Admin account in the auth database.
 *
 * Usage:
 *   npm run create-admin -w @bluecycle/auth-api -- "Admin Name" admin@example.com "StrongPassword123"
 */
import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import User from "../src/models/User.js";

dotenv.config();

const [name, email, password] = process.argv.slice(2);

if (!name || !email || !password || password.length < 8) {
  console.error('Usage: npm run create-admin -- "Full Name" email@example.com "password (8+ chars)"');
  process.exit(1);
}

await mongoose.connect(process.env.MONGO_URI);

const normalizedEmail = email.toLowerCase().trim();
const hash = await bcrypt.hash(password, 12);
const existing = await User.findOne({ email: normalizedEmail });

if (existing) {
  existing.role = "Admin";
  existing.status = "active";
  existing.password = hash;
  await existing.save();
  console.log(`Promoted ${normalizedEmail} to Admin.`);
} else {
  await User.create({ name, email: normalizedEmail, password: hash, role: "Admin" });
  console.log(`Created Admin account ${normalizedEmail}.`);
}

await mongoose.disconnect();
