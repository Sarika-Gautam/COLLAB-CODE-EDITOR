import express from "express";
import { runCode } from "../controllers/executeController.js";
// app.use("/api/execute", executeRoutes);
const router = express.Router();

router.post("/", runCode);

export default router;