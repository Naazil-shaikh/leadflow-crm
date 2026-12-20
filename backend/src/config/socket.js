import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import { User } from "../models/user.model.js";
import { findChatSession } from "../controllers/liveChat.controller.js";

let io;

export const initializeSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: process.env.FRONTEND_URL || "http://localhost:5173",
      credentials: true,
    },
  });

  // Authenticate socket connections
  io.use(async (socket, next) => {
    try {
      const chatToken = socket.handshake.auth?.chatToken;

      // Customer connection
      if (chatToken) {
        const chat = await findChatSession(chatToken);

        if (!chat) {
          return next(new Error("Invalid chat session"));
        }

        socket.data.role = "customer";
        socket.data.conversationId = String(chat.conversationId);

        return next();
      }

      // Business connection
      const cookies = socket.handshake.headers.cookie || "";

      const token = cookies
        .split(";")
        .map((cookie) => cookie.trim())
        .find((cookie) => cookie.startsWith("accessToken="))
        ?.slice("accessToken=".length);

      if (!token) {
        return next(new Error("Unauthorized"));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id);

      if (!user) {
        return next(new Error("Unauthorized"));
      }

      socket.data.role = "business";
      socket.data.ownerId = String(user._id);

      next();
    } catch {
      next(new Error("Authentication failed"));
    }
  });

  io.on("connection", (socket) => {
    if (socket.data.role === "business") {
      socket.join(`business:${socket.data.ownerId}`);
    } else {
      socket.join(`chat:${socket.data.conversationId}`);
    }

    console.log("Socket connected:", socket.data.role);

    socket.on("disconnect", () => {
      console.log("Socket disconnected");
    });
  });

  return io;
};

export const notifyNewMessage = (ownerId, conversationId) => {
  if (!io) return;

  const event = {
    conversationId: String(conversationId),
  };

  io.to(`business:${ownerId}`).emit("message:new", event);
  io.to(`chat:${conversationId}`).emit("message:new", event);
};
