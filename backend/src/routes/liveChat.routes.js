import { Router } from "express";

import {
  startChat,
  getChatMessages,
  sendChatMessage,
} from "../controllers/liveChat.controller.js";

import { enquiryRateLimiter } from "../middleware/rateLimiter.middleware.js";

const router = Router();

router.post("/start/:publicId", enquiryRateLimiter, startChat);

router.get("/messages", getChatMessages);

router.post("/messages", enquiryRateLimiter, sendChatMessage);

export default router;
