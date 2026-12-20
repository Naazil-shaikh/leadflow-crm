import mongoose from "mongoose";

const conversationSchema = new mongoose.Schema(
  {
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
      required: true,
    },
    channel: {
      type: String,
      enum: ["website", "whatsapp", "instagram"],
      required: true,
    },
    status: {
      type: String,
      enum: ["open", "resolved"],
      default: "open",
    },
    lastMessage: {
      type: String,
      default: "",
    },
    lastMessageAt: {
      type: Date,
      default: Date.now,
    },
    unreadCount: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { timestamps: true },
);

conversationSchema.index({
  ownerId: 1,
  lastMessageAt: -1,
});

conversationSchema.index(
  { ownerId: 1, customerId: 1, channel: 1 },
  { unique: true },
);

export const Conversation = mongoose.model("Conversation", conversationSchema);
