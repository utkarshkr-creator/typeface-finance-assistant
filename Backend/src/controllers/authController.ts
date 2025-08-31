import { Request, Response } from "express";
import * as AuthService from "../services/authService";

export async function register(req: Request, res: Response) {
  const { name, email, password } = req.body;
  const result = await AuthService.register(name, email, password);
  res.json(result);
}

export async function login(req: Request, res: Response) {
  const { email, password } = req.body;
  const tx = await AuthService.login(email, password);
  res.json(tx);
}

export async function googleLogin(req: Request, res: Response) {
  console.log("in controller");
  console.log(req.body);
  const { code } = req.body;
  const { token, userId } = await AuthService.googleLogin(code);
  res.json({ token, userId });
}

export async function githubLogin(req: Request, res: Response) {
  const { code } = req.body;
  const { token, userId } = await AuthService.githubLogin(code);
  res.json({ token, userId });
}