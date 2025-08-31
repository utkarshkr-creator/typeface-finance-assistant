// transaction.routes.ts
import { Router } from "express";
import { authMiddleware } from "../middlewares/authMiddleware";
import * as TxController from "../controllers/transactionController";
import * as ImportController from "../controllers/transactionImportController";
import { uploadPDF, handleMulterError } from "../middlewares/uploadMiddleware";

const routes = Router();
routes.use(authMiddleware);

routes.post("/", TxController.create);
routes.get(
  "/",
  TxController.list
);

routes.get(
  "/by-category",
  TxController.byCategory
);

routes.get(
  "/by-category/:category/by-date",
  TxController.byCategoryByDate
);

routes.put("/:id", TxController.update);
routes.delete("/:id", TxController.remove);
routes.post("/import", uploadPDF,handleMulterError,ImportController.importTransactions);

export default routes;