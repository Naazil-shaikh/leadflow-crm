import mongoose from "mongoose";
import { randomUUID } from "node:crypto";

const userSchema = new mongoose.Schema(
  {
    publicId: {
      type: String,
      unique: true,
      default: randomUUID,
      immutable: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
      minlength: 8,
      select: false,
    },
    businessName: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { timestamps: true },
);

export const User = mongoose.model("User", userSchema);
