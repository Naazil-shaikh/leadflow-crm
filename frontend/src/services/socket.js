import { io } from "socket.io-client";

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || "http://localhost:8000";

export const businessSocket = io(SOCKET_URL, {
  autoConnect: false,
  withCredentials: true,
});

export const createCustomerSocket = (chatToken) => {
  return io(SOCKET_URL, {
    autoConnect: false,
    auth: { chatToken },
  });
};
