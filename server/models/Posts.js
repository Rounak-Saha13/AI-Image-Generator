import mongoose from "mongoose";

const PostSchema = new mongoose.Schema({
  name: { type: String, required: true },
  prompt: { type: String, required: true },
  photo: { type: String, required: true },
  photoPublicId: { type: String },
  ownerId: { type: String, index: true },
  isPublished: { type: Boolean, default: true },
}, { timestamps: true });

const Post = mongoose.model("Post", PostSchema);

export default Post;
