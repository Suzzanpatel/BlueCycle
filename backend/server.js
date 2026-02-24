import express from "express";
import cors from "cors";

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const users = [];
const messages = [];

app.get("/api/health", (req, res) => {
  res.status(200).json({ ok: true, service: "Ocean Plastic Solution API" });
});

app.post("/api/contact", (req, res) => {
  const { name, email, message } = req.body;

  if (!name || !email || !message) {
    return res.status(400).json({ message: "Name, email, and message are required." });
  }

  const record = {
    id: messages.length + 1,
    name,
    email,
    message,
    createdAt: new Date().toISOString()
  };

  messages.push(record);
  return res.status(201).json({ message: "Contact message received.", data: record });
});

app.post("/api/auth/signup", (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: "Name, email, and password are required." });
  }

  const exists = users.find((user) => user.email.toLowerCase() === email.toLowerCase());

  if (exists) {
    return res.status(409).json({ message: "Account already exists." });
  }

  const user = {
    id: users.length + 1,
    name,
    email,
    password,
    createdAt: new Date().toISOString()
  };

  users.push(user);

  return res.status(201).json({
    message: "Signup successful.",
    user: { id: user.id, name: user.name, email: user.email }
  });
});

app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required." });
  }

  const user = users.find((item) => item.email.toLowerCase() === email.toLowerCase());

  if (!user || user.password !== password) {
    return res.status(401).json({ message: "Invalid credentials." });
  }

  return res.status(200).json({
    message: "Login successful.",
    user: { id: user.id, name: user.name, email: user.email }
  });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
