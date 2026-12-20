import api from "./client";

export const getConversations = (params) =>
  api.get("/conversations", { params });

export const getConversationById = (conversationId) =>
  api.get(`/conversations/${conversationId}`);

export const updateConversationStatus = (conversationId, status) =>
  api.patch(`/conversations/${conversationId}/status`, { status });

export const markConversationRead = (conversationId) =>
  api.patch(`/conversations/${conversationId}/read`);

export const getMessages = (conversationId, params) =>
  api.get(`/conversations/${conversationId}/messages`, { params });

export const sendMessage = (conversationId, content) =>
  api.post(`/conversations/${conversationId}/messages`, { content });
