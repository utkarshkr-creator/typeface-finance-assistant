import express from "express";
import cors from "cors";
import morgan from "morgan";
import 'dotenv/config';

import authRoutes from "./routes/authRoutes";
import txRoutes from "./routes/transactionRoutes";
import catRoutes from "./routes/categoriesRoute";

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({extended:true}))
app.use(morgan("dev"));

app.use("/api/auth", authRoutes);
app.use("/api/transactions", txRoutes);
app.use("/api/categories",catRoutes)

app.listen(4000, () => console.log("API running on http://localhost:4000"));