import express from "express";
import {
  deleteContent,
  getAllContent,
  getEditors,
  setEditorBlocked,
} from "../controllers/Admin.js";
import requireAuth, { requireAdmin } from "../middleware/requireAuth.js";

const router = express.Router();
router.use(requireAuth, requireAdmin);

router.get("/users", getEditors);
router.patch("/users/:id/block", setEditorBlocked);
router.get("/posts", getAllContent);
router.delete("/posts/:id", deleteContent);

export default router;
