// auth.service.ts
import { prisma } from "../config/prisma";

export async function categories() {
  const tx = await prisma.category.findMany()
  return tx;
}

