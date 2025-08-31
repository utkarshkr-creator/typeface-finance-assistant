// jwt.ts
import jwt from "jsonwebtoken";
const JWT_SECRET = process.env.JWT_SECRET || "secret";

export const signToken = (userId: number) =>
  jwt.sign({ userId: userId.toString() }, JWT_SECRET, { expiresIn: "1d" });

export const verifyToken = (token: string) =>
  jwt.verify(token, JWT_SECRET) as { userId: string };