import express from "express";
import { generateImage } from "../controllers/GenerateImage.js";
import requireAuth from "../middleware/requireAuth.js";

const router = express.Router();

router.post("/", requireAuth, generateImage);

export default router;
