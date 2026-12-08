import { Router } from "express";
import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";

const router = Router();
const messagesPath = path.resolve(process.cwd(), "src/data/messages.json");

interface QuestionMessage {
  id: string;
  userId: string;
  name: string;
  email:string;
  question: string;
  createdAt: string;
}

const getMessages = async (): Promise<QuestionMessage[]> => {
  try {
    const data = await fs.readFile(messagesPath, "utf-8");
    return data.trim() ? JSON.parse(data) : [];
  } catch {
    return [];
  }
};

const saveMessages = async (messages: QuestionMessage[]) => {
  await fs.mkdir(path.dirname(messagesPath), { recursive: true });
  await fs.writeFile(messagesPath, JSON.stringify(messages, null, 2));
};

router.post("/", async (req, res) => {
  const userId = req.body?.userId?.trim();
  const name = req.body?.name?.trim();
  const email = req.body?.email?.trim().toLowerCase() || "";
  const question = req.body?.question?.trim();

  if (!userId || !name) {
    return res.status(401).json({ message: "Please sign in to ask a question." });
  }

  if (!question) {
    return res.status(400).json({ message: "Question cannot be empty." });
  }

  const messages = await getMessages();

  const newEntry: QuestionMessage = {
    id: crypto.randomUUID(),
    userId,
    name,
    email,
    question,
    createdAt: new Date().toISOString(),
  };

  messages.push(newEntry);
  await saveMessages(messages);

  return res.status(201).json({
    message: "Your question has been submitted! We will get back to you soon.",
    data: newEntry,
  });
});

export default router;