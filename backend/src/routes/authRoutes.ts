import { Router } from "express";
import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";

const router = Router();
const usersPath = path.resolve(process.cwd(), "src/data/users.json");

interface User {
  id: string;
  name: string;
  email: string;
  username: string;
  password: string;
}

const getUsers = async (): Promise<User[]> => {
  try {
    const data = await fs.readFile(usersPath, "utf-8");
    return data.trim() ? JSON.parse(data) : [];
  } catch {
    return [];
  }
};

const saveUsers = async (users: User[]) => {
  await fs.mkdir(path.dirname(usersPath), { recursive: true });
  await fs.writeFile(usersPath, JSON.stringify(users, null, 2));
};

router.post("/signup", async (req, res) => {
  const name = req.body?.name?.trim();
  const email = req.body?.email?.trim().toLowerCase();
  const username = req.body?.username?.trim();
  const password = req.body?.password;

  if (!name || !email || !username || !password) {
    return res
      .status(400)
      .json({ message: "Name, email, username, and password are required." });
  }

  const users = await getUsers();

  if (users.some((u) => (u.email ?? "").toLowerCase() === email)) {
    return res.status(409).json({ message: "Email already exists." });
  }

  if (users.some((u) => u.username.toLowerCase() === username.toLowerCase())) {
    return res.status(409).json({ message: "Username already exists." });
  }

  const newUser: User = {
    id: crypto.randomUUID(),
    name,
    email,
    username,
    password,
  };

  users.push(newUser);
  await saveUsers(users);

  return res.status(201).json({
    message: "Account created successfully.",
    user: {
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
      username: newUser.username,
    },
  });
});

router.post("/login", async (req, res) => {
  const username = req.body?.username?.trim();
  const password = req.body?.password;

  if (!username || !password) {
    return res.status(400).json({ message: "Username and password required." });
  }

  const users = await getUsers();
  const user = users.find(
    (u) =>
      u.username.toLowerCase() === username.toLowerCase() &&
      u.password === password
  );

  if (!user) {
    return res.status(401).json({ message: "Invalid username or password." });
  }

  return res.json({
    message: "Signed in successfully.",
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      username: user.username,
    },
  });
});

export default router;