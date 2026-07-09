import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";

import {
  createRoomHandler,
  joinRoomHandler,
  getRoomHandler,
  getMyRoomsHandler,
  saveCodeHandler,
  loadCodeHandler,
  getCodeHistoryHandler,
  restoreCodeHandler,
} from "../controllers/roomController.js";

const router = express.Router();

router.use(authMiddleware);

router.post("/create", createRoomHandler);
router.post("/join/:roomId", joinRoomHandler);
router.get("/my-rooms", getMyRoomsHandler);
router.get("/:roomId", getRoomHandler);

router.post("/:roomId/save-code", saveCodeHandler);
router.get("/:roomId/load-code", loadCodeHandler);
router.get("/:roomId/history", getCodeHistoryHandler);
router.post("/:roomId/restore/:snapshotId", restoreCodeHandler);

export default router;

