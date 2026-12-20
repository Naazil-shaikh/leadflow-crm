import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
  {
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    conversationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Conversation",
      required: true,
    },
    direction: {
      type: String,
      enum: ["incoming", "outgoing"],
      required: true,
    },
    content: {
      type: String,
      required: true,
      trim: true,
      maxlength: 5000,
    },
    externalMessageId: {
      type: String,
    },
    deliveryStatus: {
      type: String,
      enum: ["received", "recorded", "sent", "failed"],
      required: true,
    },
    isSimulated: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

messageSchema.index({
  ownerId: 1,
  conversationId: 1,
  createdAt: 1,
});

messageSchema.index(
  { ownerId: 1, conversationId: 1, externalMessageId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      externalMessageId: { $type: "string" },
    },
  },
);

export const Message = mongoose.model("Message", messageSchema);
