import mongoose from "mongoose";

const customerSchema = new mongoose.Schema(
  {
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      lowercase: true,
      trim: true,
    },
    phone: {
      type: String,
      trim: true,
    },
    instagramHandle: {
      type: String,
      trim: true,
    },
    leadStatus: {
      type: String,
      enum: ["new", "contacted", "qualified", "won", "lost"],
      default: "new",
    },
    notes: [
      {
        content: {
          type: String,
          required: true,
          trim: true,
        },
        createdAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    followUpDate: {
      type: Date,
      default: null,
    },
    tags: [
      {
        type: String,
        trim: true,
      },
    ],
  },
  { timestamps: true },
);

customerSchema.index({ ownerId: 1, leadStatus: 1 });
// customerSchema.index({ ownerId: 1, email: 1 });
// customerSchema.index({ ownerId: 1, phone: 1 });
customerSchema.index({ ownerId: 1, followUpDate: 1 });

customerSchema.index(
  { ownerId: 1, email: 1 },
  {
    unique: true,
    partialFilterExpression: {
      email: { $type: "string" },
    },
  },
);

customerSchema.index(
  { ownerId: 1, phone: 1 },
  {
    unique: true,
    partialFilterExpression: {
      phone: { $type: "string" },
    },
  },
);

customerSchema.index(
  { ownerId: 1, instagramHandle: 1 },
  {
    unique: true,
    partialFilterExpression: {
      instagramHandle: { $type: "string" },
    },
  },
);

export const Customer = mongoose.model("Customer", customerSchema);
