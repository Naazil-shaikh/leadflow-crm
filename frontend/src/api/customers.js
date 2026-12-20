import api from "./client";

export const getCustomers = (params) => api.get("/customers", { params });

export const getCustomerById = (customerId) =>
  api.get(`/customers/${customerId}`);

export const updateCustomer = (customerId, payload) =>
  api.patch(`/customers/${customerId}`, payload);

export const addCustomerNote = (customerId, content) =>
  api.post(`/customers/${customerId}/notes`, { content });

export const getFollowUps = () => api.get("/customers/follow-ups");
