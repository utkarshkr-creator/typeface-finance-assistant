// transaction.routes.ts
import { Router } from "express";
import { authMiddleware } from "../middlewares/authMiddleware";
import * as TxController from "../controllers/transactionController";
import * as ImportController from "../controllers/transactionImportController";
import * as TxMiddleware from "../middlewares/transactionMiddleware";
import { uploadPDF, handleMulterError } from "../middlewares/uploadMiddleware";

const routes = Router();
routes.use(authMiddleware);

routes.post("/", TxMiddleware.createTxMiddleware,TxController.create);
routes.get(
  "/",
  TxMiddleware.listTxMiddleware,  
  TxController.list
);

routes.get(
  "/by-category",
  TxMiddleware.byCategoryMiddleware,
  TxController.byCategory
);

routes.get(
  "/by-category/:name/by-date",
  TxMiddleware.byCategoryByDateMiddleware,
  TxController.byCategoryByDate
);

routes.put("/:id",TxMiddleware.updateTxMiddleware, TxController.update);
routes.delete("/:id",TxMiddleware.removeTxMiddleware, TxController.remove);
routes.post("/import", uploadPDF,handleMulterError,ImportController.importTransactions);

export default routes;