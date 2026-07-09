import express from "express";
import { runCode } from "../controllers/executeController.js";

const router = express.Router();

router.post("/", runCode);

export default router;