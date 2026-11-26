import ContactMessage from "../models/ContactMessage.js";

export async function createContactMessage(req, res) {
  const { name, email, message } = req.body ?? {};

  if (!name || !email || !message) {
    return res.status(400).json({ message: "Name, email, and message are required." });
  }

  const record = await ContactMessage.create({ name, email, message });
  return res.status(201).json({ message: "Contact message received.", data: record });
}
