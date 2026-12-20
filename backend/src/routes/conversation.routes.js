import { Router } from "express";

import {
  getConversations,
  getConversationById,
  updateConversationStatus,
  markAsRead,
} from "../controllers/conversation.controller.js";

import { getMessages, sendMessage } from "../controllers/message.controller.js";

import { verifyToken } from "../middleware/auth.middleware.js";

const router = Router();

router.use(verifyToken);

router.get("/", getConversations);

router.get("/:conversationId", getConversationById);

router.patch("/:conversationId/status", updateConversationStatus);

router.patch("/:conversationId/read", markAsRead);

router.get("/:conversationId/messages", getMessages);

router.post("/:conversationId/messages", sendMessage);

export default router;
