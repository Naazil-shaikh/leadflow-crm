import mongoose from "mongoose";
import { Message } from "../models/message.model.js";
import { Conversation } from "../models/conversation.model.js";
import { notifyNewMessage } from "../config/socket.js";

// Get conversation message history
export const getMessages = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const { page = 1, limit = 50 } = req.query;

    if (!mongoose.isValidObjectId(conversationId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid conversation ID",
      });
    }

    const conversation = await Conversation.findOne({
      _id: conversationId,
      ownerId: req.user._id,
    });

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found",
      });
    }

    const pageNumber = Math.max(1, parseInt(page, 10) || 1);
    const pageSize = Math.min(100, Math.max(1, parseInt(limit, 10) || 50));

    const filter = {
      conversationId,
      ownerId: req.user._id,
    };

    const [messages, total] = await Promise.all([
      Message.find(filter)
        .sort({ createdAt: -1, _id: -1 })
        .skip((pageNumber - 1) * pageSize)
        .limit(pageSize),

      Message.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      messages: messages.reverse(),
      pagination: {
        total,
        page: pageNumber,
        limit: pageSize,
        totalPages: Math.ceil(total / pageSize),
      },
    });
  } catch (error) {
    console.error("Get messages error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch messages",
    });
  }
};

// Record an outgoing reply
export const sendMessage = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const { content } = req.body;

    if (!mongoose.isValidObjectId(conversationId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid conversation ID",
      });
    }

    if (
      typeof content !== "string" ||
      !content.trim() ||
      content.length > 5000
    ) {
      return res.status(400).json({
        success: false,
        message: "Message must contain 1–5000 characters",
      });
    }

    const conversation = await Conversation.findOne({
      _id: conversationId,
      ownerId: req.user._id,
    });

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found",
      });
    }

    const message = await Message.create({
      ownerId: req.user._id,
      conversationId,
      direction: "outgoing",
      content: content.trim(),
      deliveryStatus: "recorded",
      isSimulated: conversation.channel !== "website",
    });

    await Conversation.updateOne(
      {
        _id: conversationId,
        ownerId: req.user._id,
        lastMessageAt: { $lte: message.createdAt },
      },
      {
        $set: {
          lastMessage: message.content,
          lastMessageAt: message.createdAt,
          status: "open",
        },
      },
    );

    notifyNewMessage(req.user._id, conversationId);

    return res.status(201).json({
      success: true,
      message: "Reply recorded successfully",
      data: message,
    });
  } catch (error) {
    console.error("Send message error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to record message",
    });
  }
};
