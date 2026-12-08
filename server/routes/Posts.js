import express from "express";
import {
  createPost,
  getAllPosts,
  getMyPosts,
  getSharedPost,
  publishPost,
  savePostAsDraft,
} from "../controllers/Posts.js";
import requireAuth from "../middleware/requireAuth.js";

const router = express.Router();

router.get("/mine", requireAuth, getMyPosts);
router.get("/", getAllPosts);
router.get("/:id", getSharedPost);
router.post("/", requireAuth, createPost);
router.patch("/:id/publish", requireAuth, publishPost);
router.patch("/:id/draft", requireAuth, savePostAsDraft);

export default router;
