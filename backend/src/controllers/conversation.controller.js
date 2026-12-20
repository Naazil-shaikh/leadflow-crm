import mongoose from "mongoose";
import { Conversation } from "../models/conversation.model.js";
import { Message } from "../models/message.model.js";

// Get all conversations
export const getConversations = async (req, res) => {
  try {
    const { channel, status, unread, page = 1, limit = 20 } = req.query;

    const filter = { ownerId: req.user._id };

    if (channel) {
      if (!["website", "whatsapp", "instagram"].includes(channel)) {
        return res.status(400).json({
          success: false,
          message: "Invalid channel",
        });
      }

      filter.channel = channel;
    }

    if (status) {
      if (!["open", "resolved"].includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid status",
        });
      }

      filter.status = status;
    }

    if (unread === "true") {
      filter.unreadCount = { $gt: 0 };
    }

    const pageNumber = Math.max(1, parseInt(page, 10) || 1);
    const pageSize = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));

    const [conversations, total] = await Promise.all([
      Conversation.find(filter)
        .populate("customerId", "name email phone leadStatus")
        .sort({ lastMessageAt: -1 })
        .skip((pageNumber - 1) * pageSize)
        .limit(pageSize),

      Conversation.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      conversations,
      pagination: {
        total,
        page: pageNumber,
        limit: pageSize,
        totalPages: Math.ceil(total / pageSize),
      },
    });
  } catch (error) {
    console.error("Get conversations error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch conversations",
    });
  }
};

// Get individual conversation
export const getConversationById = async (req, res) => {
  try {
    const { conversationId } = req.params;

    if (!mongoose.isValidObjectId(conversationId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid conversation ID",
      });
    }

    const conversation = await Conversation.findOne({
      _id: conversationId,
      ownerId: req.user._id,
    }).populate("customerId");

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found",
      });
    }

    return res.status(200).json({
      success: true,
      conversation,
    });
  } catch (error) {
    console.error("Get conversation error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch conversation",
    });
  }
};

// Update conversation status
export const updateConversationStatus = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const { status } = req.body;

    if (!mongoose.isValidObjectId(conversationId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid conversation ID",
      });
    }

    if (!["open", "resolved"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid conversation status",
      });
    }

    const conversation = await Conversation.findOneAndUpdate(
      {
        _id: conversationId,
        ownerId: req.user._id,
      },
      { $set: { status } },
      { new: true, runValidators: true },
    );

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Conversation status updated",
      conversation,
    });
  } catch (error) {
    console.error("Update conversation error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update conversation",
    });
  }
};

// Mark conversation as read
export const markAsRead = async (req, res) => {
  try {
    const { conversationId } = req.params;

    if (!mongoose.isValidObjectId(conversationId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid conversation ID",
      });
    }

    const conversation = await Conversation.findOneAndUpdate(
      {
        _id: conversationId,
        ownerId: req.user._id,
      },
      { $set: { unreadCount: 0 } },
      { new: true },
    );

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Conversation marked as read",
      conversation,
    });
  } catch (error) {
    console.error("Mark as read error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to mark conversation as read",
    });
  }
};
