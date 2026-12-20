import { Router } from "express";

import {
  getPublicBusiness,
  receiveWebsiteEnquiry,
  receiveWhatsAppMessage,
  receiveInstagramMessage,
} from "../controllers/integration.controller.js";

import { verifyToken } from "../middleware/auth.middleware.js";

import { enquiryRateLimiter } from "../middleware/rateLimiter.middleware.js";

const router = Router();

// Public endpoints
router.get("/business/:publicId", getPublicBusiness);

router.post("/website/:publicId", enquiryRateLimiter, receiveWebsiteEnquiry);

// Protected simulation endpoints
router.post("/simulate/whatsapp", verifyToken, receiveWhatsAppMessage);

router.post("/simulate/instagram", verifyToken, receiveInstagramMessage);

export default router;
