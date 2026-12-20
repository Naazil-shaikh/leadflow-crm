import mongoose from "mongoose";
import { randomBytes, createHash } from "node:crypto";

import { User } from "../models/user.model.js";
import { Customer } from "../models/customer.model.js";
import { Conversation } from "../models/conversation.model.js";
import { Message } from "../models/message.model.js";
import { ChatSession } from "../models/chatSession.model.js";
import { notifyNewMessage } from "../config/socket.js";

const hashToken = (token) => createHash("sha256").update(token).digest("hex");

// Start a customer chat session
export const startChat = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    const { publicId } = req.params;
    const { name, content } = req.body;

    if (
      typeof name !== "string" ||
      !name.trim() ||
      name.length > 120 ||
      typeof content !== "string" ||
      !content.trim() ||
      content.length > 5000
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid name and message are required",
      });
    }

    const business = await User.findOne({ publicId });

    if (!business) {
      return res.status(404).json({
        success: false,
        message: "Business not found",
      });
    }

    const token = randomBytes(32).toString("hex");

    const result = await session.withTransaction(async () => {
      const [customer] = await Customer.create(
        [
          {
            ownerId: business._id,
            name: name.trim(),
            leadStatus: "new",
          },
        ],
        { session },
      );

      const [conversation] = await Conversation.create(
        [
          {
            ownerId: business._id,
            customerId: customer._id,
            channel: "website",
            status: "open",
            lastMessage: content.trim(),
            lastMessageAt: new Date(),
            unreadCount: 1,
          },
        ],
        { session },
      );

      const [message] = await Message.create(
        [
          {
            ownerId: business._id,
            conversationId: conversation._id,
            direction: "incoming",
            content: content.trim(),
            deliveryStatus: "received",
            isSimulated: false,
          },
        ],
        { session },
      );

      await ChatSession.create(
        [
          {
            ownerId: business._id,
            customerId: customer._id,
            conversationId: conversation._id,
            tokenHash: hashToken(token),
            expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
          },
        ],
        { session },
      );

      return {
        conversationId: conversation._id,
        message,
      };
    });

    notifyNewMessage(business._id, result.conversationId);

    return res.status(201).json({
      success: true,
      sessionToken: token,
      conversationId: result.conversationId,
      message: result.message,
    });
  } catch (error) {
    console.error("Start chat error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to start chat",
    });
  } finally {
    await session.endSession();
  }
};

// Retrieve authenticated customer chat session
export const findChatSession = async (token) => {
  if (typeof token !== "string" || !/^[a-f0-9]{64}$/.test(token)) {
    return null;
  }

  return ChatSession.findOne({
    tokenHash: hashToken(token),
    expiresAt: { $gt: new Date() },
  });
};

// Retrieve customer message history
export const getChatMessages = async (req, res) => {
  try {
    const chat = await findChatSession(req.headers["x-chat-token"]);

    const token = req.headers["x-chat-token"];

    console.log("Token received:", Boolean(token));
    console.log("Token length:", token?.length);
    console.log("Valid format:", /^[a-f0-9]{64}$/.test(token || ""));

    if (!chat) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired chat session",
      });
    }

    const messages = await Message.find({
      ownerId: chat.ownerId,
      conversationId: chat.conversationId,
    })
      .select("direction content createdAt")
      .sort({ createdAt: -1, _id: -1 })
      .limit(100);

    return res.status(200).json({
      success: true,
      messages: messages.reverse(),
    });
  } catch (error) {
    console.error("Chat history error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch messages",
    });
  }
};

// Receive another customer message
export const sendChatMessage = async (req, res) => {
  try {
    const chat = await findChatSession(req.headers["x-chat-token"]);

    if (!chat) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired chat session",
      });
    }

    const { content } = req.body;

    if (
      typeof content !== "string" ||
      !content.trim() ||
      content.length > 5000
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid message content",
      });
    }

    const result = await mongoose.connection.transaction(async (session) => {
      const [message] = await Message.create(
        [
          {
            ownerId: chat.ownerId,
            conversationId: chat.conversationId,
            direction: "incoming",
            content: content.trim(),
            deliveryStatus: "received",
            isSimulated: false,
          },
        ],
        { session },
      );

      const conversation = await Conversation.findOneAndUpdate(
        {
          _id: chat.conversationId,
          ownerId: chat.ownerId,
        },
        {
          $set: {
            lastMessage: message.content,
            lastMessageAt: message.createdAt,
            status: "open",
          },
          $inc: { unreadCount: 1 },
        },
        { new: true, session },
      );

      if (!conversation) {
        throw new Error("Conversation not found");
      }

      return message;
    });

    notifyNewMessage(chat.ownerId, chat.conversationId);

    return res.status(201).json({
      success: true,
      message: result,
    });
  } catch (error) {
    console.error("Chat message error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to send message",
    });
  }
};
