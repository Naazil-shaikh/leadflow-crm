import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";

const app = express();

// app.use(helmet());

app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true,
  }),
);

app.use(express.json());
app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));

import userRoutes from "./routes/auth.routes.js";
import customerRoutes from "./routes/customer.routes.js";
import conversationRoutes from "./routes/conversation.routes.js";
import integrationRoutes from "./routes/integration.routes.js";
import dashboardRoutes from "./routes/dashboard.routes.js";
import liveChatRoutes from "./routes/liveChat.routes.js";

app.use("/api/v1/auth", userRoutes);
app.use("/api/v1/customers", customerRoutes);
app.use("/api/v1/conversations", conversationRoutes);
app.use("/api/v1/integrations", integrationRoutes);
app.use("/api/v1/dashboard", dashboardRoutes);
app.use("/api/v1/chat", liveChatRoutes);

app.get("/api/v1/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "LeadFlow API is running",
  });
});

export { app };
