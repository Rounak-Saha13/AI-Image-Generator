import dotenv from "dotenv";
import mongoose from "mongoose";
import Post from "../models/Posts.js";
import cloudinary from "../config/cloudinary.js";
import { createError } from "../error.js";

dotenv.config();

export const generateImage = async (req, res, next) => {
  try {
    const prompt =
      typeof req.body.prompt === "string" ? req.body.prompt.trim() : "";
    const postId = req.body.postId;

    if (!prompt || prompt.length > 2000) {
      return next(createError(400, "Prompt must be between 1 and 2000 characters"));
    }

    let existingPost = null;
    if (postId) {
      if (!mongoose.isValidObjectId(postId)) {
        return next(createError(400, "Invalid image ID"));
      }
      const postQuery = { _id: postId };
      if (req.user.role !== "admin") {
        postQuery.ownerId = req.user.sub;
      }
      existingPost = await Post.findOne(postQuery);
      if (!existingPost) {
        return next(createError(404, "Image not found"));
      }
    }

    if (!process.env.CF_API_TOKEN || !process.env.CF_ACCOUNT_ID) {
      return next(
        createError(
          500,
          "CF_API_TOKEN and CF_ACCOUNT_ID must be configured"
        )
      );
    }

    const model = process.env.CF_IMAGE_MODEL || "@cf/black-forest-labs/flux-1-schnell";
    const imageResponse = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${process.env.CF_ACCOUNT_ID}/ai/run/${model}`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.CF_API_TOKEN}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ prompt }),
      }
    );

    if (!imageResponse.ok) {
      const errorBody = await imageResponse.text();
      const error = new Error(errorBody || "Cloudflare image generation failed");
      error.status = imageResponse.status;
      throw error;
    }

    const generatedImage = await imageResponse.json();
    const imageData = generatedImage.result?.image;

    if (!imageData) {
      throw new Error("Cloudflare did not return an image");
    }

    const uploadOptions = existingPost?.photoPublicId
      ? {
          public_id: existingPost.photoPublicId,
          overwrite: true,
          invalidate: true,
        }
      : { folder: "visioncraft" };
    const uploadedPhoto = await cloudinary.uploader.upload(
      `data:image/jpeg;base64,${imageData}`,
      uploadOptions
    );

    const post =
      existingPost ||
      new Post({
        name: req.user.name,
        ownerId: req.user.sub,
        isPublished: false,
      });
    post.prompt = prompt;
    post.photo = uploadedPhoto.secure_url;
    post.photoPublicId = uploadedPhoto.public_id;
    await post.save();

    res.status(200).json({
      photo: post.photo,
      postId: post.id,
    });
  } catch (error) {
    next(
      createError(
        error.status || error.response?.status || 500,
        error.response?.data?.error?.message ||
          error.message ||
          "Image generation failed."
      )
    );
  }
};