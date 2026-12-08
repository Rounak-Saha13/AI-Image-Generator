import mongoose from "mongoose";

const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 60 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 254,
    },
    passwordHash: { type: String, required: true, select: false },
    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
      immutable: true,
    },
    isBlocked: { type: Boolean, default: false },
  },
  { timestamps: true }
);

UserSchema.index(
  { role: 1 },
  { unique: true, partialFilterExpression: { role: "admin" } }
);

const User = mongoose.model("User", UserSchema);

export default User;
