import { Request, Response, NextFunction } from "express";
import { verifyToken } from "../utils/jwt";

export function authMiddleware(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers["authorization"];
  if (!authHeader) return res.status(401).json({ message: "No token" });

  const token = authHeader.startsWith("Bearer ")
    ? authHeader.substring(7) // remove "Bearer "
    : authHeader;

  try {
    const payload = verifyToken(token);
    (req as any).userId = payload.userId;
    next();
  } catch {
    res.status(401).json({ message: "Invalid token" });
  }
}


export function loginMiddleware(req:Request,res:Response,next:NextFunction){
  const {email,password}=req.body;
  if(!email){
    return res.status(401).json({message:"empty Email"});
  }
  if(!password){
    return res.status(401).json({message:"empty Email"});
  }
  next();
}

export function registerMiddleware(req:Request,res:Response,next:NextFunction){
  const { name, email, password } = req.body;

  if (!name) {
    return res.status(401).json({ message: "empty Name" });
  }
  if (!email) {
    return res.status(401).json({ message: "empty Email" });
  }
  if (!password) {
    return res.status(401).json({ message: "empty Password" });
  }

  next();
}