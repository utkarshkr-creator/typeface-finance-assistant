import { Request, Response } from "express";
import * as CategoriesService from "../services/categoriesService";

export async function categories(req: Request, res: Response) {
  const tx = await CategoriesService.categories();
  res.json(tx);
}
