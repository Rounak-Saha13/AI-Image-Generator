import express from "express";
import { login, register, updateProfile } from "../controllers/Auth.js";
import requireAuth from "../middleware/requireAuth.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.patch("/me", requireAuth, updateProfile);

export default router;
