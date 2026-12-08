import mongoose from "mongoose";
import Post from "../models/Posts.js";
import { createError } from "../error.js";
import cloudinary from "../config/cloudinary.js";

// Get all posts
export const getAllPosts = async (req, res, next) => {
  try {
    const posts = await Post.find({
      $or: [{ isPublished: true }, { isPublished: { $exists: false } }],
    }).sort({ createdAt: -1 });
    return res.status(200).json({ success: true, data: posts });
  } catch (error) {
    return next(createError(error.status || 500, error.message));
  }
};

export const getSharedPost = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return next(createError(400, "Invalid image ID"));
    }

    const post = await Post.findOne({
      _id: req.params.id,
      $or: [{ isPublished: true }, { isPublished: { $exists: false } }],
    });

    if (!post) {
      return next(createError(404, "Published image not found"));
    }

    return res.status(200).json({
      success: true,
      data: {
        _id: post._id,
        name: post.name,
        prompt: post.prompt,
        photo: post.photo,
        createdAt: post.createdAt,
      },
    });
  } catch (error) {
    return next(createError(error.status || 500, error.message));
  }
};

export const getMyPosts = async (req, res, next) => {
  try {
    const status = req.query.status || "all";
    if (!["all", "drafts", "published"].includes(status)) {
      return next(createError(400, "Status must be all, drafts, or published"));
    }

    const query = { ownerId: req.user.sub };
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

export const publishPost = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return next(createError(400, "Invalid image ID"));
    }

    const post = await Post.findOneAndUpdate(
      { _id: req.params.id, ownerId: req.user.sub },
      { $set: { isPublished: true } },
      { new: true, runValidators: true }
    );

    if (!post) {
      return next(createError(404, "Image not found in your content library"));
    }

    return res.status(200).json({ success: true, data: post });
  } catch (error) {
    return next(createError(error.status || 500, error.message));
  }
};

export const savePostAsDraft = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return next(createError(400, "Invalid image ID"));
    }

    const post = await Post.findOneAndUpdate(
      { _id: req.params.id, ownerId: req.user.sub },
      { $set: { isPublished: false } },
      { new: true, runValidators: true }
    );

    if (!post) {
      return next(createError(404, "Image not found in your content library"));
    }

    return res.status(200).json({ success: true, data: post });
  } catch (error) {
    return next(createError(error.status || 500, error.message));
  }
};

// Create new post
export const createPost = async (req, res, next) => {
  try {
    const { prompt, photo } = req.body;
    const uploadedPhoto = await cloudinary.uploader.upload(photo);
    const newPost = await Post.create({
      name: req.user.name,
      prompt,
      photo: uploadedPhoto.secure_url,
      photoPublicId: uploadedPhoto.public_id,
      ownerId: req.user.sub,
      isPublished: true,
    });

    return res.status(200).json({ success: true, data: newPost });
  } catch (error) {
    return next(createError(error.status || 500, error.message));
  }
};
