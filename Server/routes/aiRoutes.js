import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";

import {
  explainHandler,
  reviewHandler,
  fixHandler,
  optimizeHandler,
  complexityHandler,
  generateHandler,
} from "../controllers/aiController.js";

const router = express.Router();

router.use(authMiddleware);

router.post("/explain", explainHandler);
router.post("/review", reviewHandler);
router.post("/fix", fixHandler);
router.post("/optimize", optimizeHandler);
router.post("/complexity", complexityHandler);
router.post("/generate", generateHandler);

export default router;
