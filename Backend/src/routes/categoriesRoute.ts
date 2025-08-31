// auth.routes.ts
import { Router } from "express";
import * as CategoriesController from "../controllers/categoriesController";

const routes = Router();
routes.get("/", CategoriesController.categories);

export default routes;