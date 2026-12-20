import { User } from "../models/user.model.js";
import { ingestMessage } from "../services/message-ingestion.service.js";
import { notifyNewMessage } from "../config/socket.js";

const handleError = (error, res) => {
  if (error.code === 11000) {
    return res.status(409).json({
      success: false,
      message: "Duplicate data detected. Please retry.",
    });
  }

  console.error("Integration error:", error);

  return res.status(error.statusCode || 500).json({
    success: false,
    message: error.statusCode
      ? error.message
      : "Failed to process incoming message",
  });
};

// Public business information
export const getPublicBusiness = async (req, res) => {
  try {
    const business = await User.findOne({
      publicId: req.params.publicId,
    }).select("businessName publicId -_id");

    if (!business) {
      return res.status(404).json({
        success: false,
        message: "Business not found",
      });
    }

    return res.status(200).json({
      success: true,
      business,
    });
  } catch (error) {
    return handleError(error, res);
  }
};

// Real website enquiry
export const receiveWebsiteEnquiry = async (req, res) => {
  try {
    const { publicId } = req.params;
    const { name, email, content } = req.body;

    if (typeof email !== "string" || !email.trim()) {
      return res.status(400).json({
        success: false,
        message: "Email is required",
      });
    }

    const business = await User.findOne({ publicId }).select("_id");

    if (!business) {
      return res.status(404).json({
        success: false,
        message: "Business not found",
      });
    }

    await ingestMessage({
      ownerId: business._id,
      channel: "website",
      name,
      email,
      content,
      isSimulated: false,
    });

    return res.status(201).json({
      success: true,
      message: "Your enquiry has been submitted successfully",
    });
  } catch (error) {
    return handleError(error, res);
  }
};

// Simulated WhatsApp webhook
export const receiveWhatsAppMessage = async (req, res) => {
  try {
    const { name, phone, content, externalMessageId } = req.body;

    if (
      typeof phone !== "string" ||
      !phone.trim() ||
      typeof externalMessageId !== "string" ||
      !externalMessageId.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Phone and external message ID are required",
      });
    }

    const result = await ingestMessage({
      ownerId: req.user._id,
      channel: "whatsapp",
      name,
      phone,
      content,
      externalMessageId,
      isSimulated: true,
    });

    if (!result.duplicate) {
      notifyNewMessage(result.conversation.ownerId, result.conversation._id);
    }

    return res.status(result.duplicate ? 200 : 201).json({
      success: true,
      simulated: true,
      message: result.duplicate
        ? "Duplicate message ignored"
        : "WhatsApp event processed successfully",
      data: result,
    });
  } catch (error) {
    return handleError(error, res);
  }
};

// Simulated Instagram webhook
export const receiveInstagramMessage = async (req, res) => {
  try {
    const { name, instagramHandle, content, externalMessageId } = req.body;

    if (
      typeof instagramHandle !== "string" ||
      !instagramHandle.trim() ||
      typeof externalMessageId !== "string" ||
      !externalMessageId.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Instagram handle and external message ID are required",
      });
    }

    const result = await ingestMessage({
      ownerId: req.user._id,
      channel: "instagram",
      name,
      instagramHandle,
      content,
      externalMessageId,
      isSimulated: true,
    });

    if (!result.duplicate) {
      notifyNewMessage(result.conversation.ownerId, result.conversation._id);
    }

    return res.status(result.duplicate ? 200 : 201).json({
      success: true,
      simulated: true,
      message: result.duplicate
        ? "Duplicate message ignored"
        : "Instagram event processed successfully",
      data: result,
    });
  } catch (error) {
    return handleError(error, res);
  }
};
