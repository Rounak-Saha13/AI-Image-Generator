import mongoose from "mongoose";
import User from "../models/User.js";
import Post from "../models/Posts.js";
import cloudinary from "../config/cloudinary.js";
import { createError } from "../error.js";

export const getEditors = async (req, res, next) => {
  try {
    const editors = await User.find({ role: "user" })
      .select("name email isBlocked createdAt")
      .sort({ createdAt: -1 });
    return res.status(200).json({ success: true, data: editors });
  } catch (error) {
    return next(createError(error.status || 500, error.message));
  }
};

export const setEditorBlocked = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return next(createError(400, "Invalid editor ID"));
    }
    if (typeof req.body.blocked !== "boolean") {
      return next(createError(400, "Blocked status must be true or false"));
    }

    const editor = await User.findOneAndUpdate(
      { _id: req.params.id, role: "user" },
      { $set: { isBlocked: req.body.blocked } },
      { new: true, runValidators: true, projection: "name email isBlocked createdAt" }
    );
    if (!editor) {
      return next(createError(404, "Editor account not found"));
    }

    return res.status(200).json({ success: true, data: editor });
  } catch (error) {
    return next(createError(error.status || 500, error.message));
  }
};

export const getAllContent = async (req, res, next) => {
  try {
    const status = req.query.status || "all";
    if (!["all", "drafts", "published"].includes(status)) {
      return next(createError(400, "Status must be all, drafts, or published"));
    }

    const query = {};
    if (status === "drafts") {
      query.isPublished = false;
    } else if (status === "published") {
      query.$or = [
        { isPublished: true },
        { isPublished: { $exists: false } },
      ];
    }

    const posts = await Post.find(query).sort({ createdAt: -1 });
    return res.status(200).json({ success: true, data: posts });
  } catch (error) {
    return next(createError(error.status || 500, error.message));
  }
};

export const deleteContent = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return next(createError(400, "Invalid image ID"));
    }

    const post = await Post.findById(req.params.id);
    if (!post) {
      return next(createError(404, "Image not found"));
    }

    if (post.photoPublicId) {
      const result = await cloudinary.uploader.destroy(post.photoPublicId);
      if (!["ok", "not found"].includes(result.result)) {
        return next(createError(502, "The image could not be removed from storage"));
      }
    }

    await Post.deleteOne({ _id: post._id });
    return res.status(200).json({ success: true, data: { id: post.id } });
  } catch (error) {
    return next(createError(error.status || 500, error.message));
  }
};
