import api from "./client";

export const getPublicBusiness = (publicId) =>
  api.get(`/integrations/business/${publicId}`);

export const submitWebsiteEnquiry = (publicId, payload) =>
  api.post(`/integrations/website/${publicId}`, payload);

export const simulateWhatsApp = (payload) =>
  api.post("/integrations/simulate/whatsapp", payload);

export const simulateInstagram = (payload) =>
  api.post("/integrations/simulate/instagram", payload);
