// import { io } from 'socket.io-client';

// const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:3001';

// export const socket = io(SOCKET_URL, {
//   autoConnect: true,
//   reconnection: true,
//   reconnectionAttempts: 10,
//   reconnectionDelay: 1000,
//   timeout: 10000,
//   transports: ['websocket', 'polling'] // Try both transport methods
// });

// // Add debug listeners
// socket.on("connect", () => {
//   console.log("Socket connected successfully with ID:", socket.id);
// });

// socket.on("connect_error", (error) => {
//   console.error("Socket connection error:", error.message);
// });

// socket.on("error", (error) => {
//   console.error("Socket error:", error);
// });

// socket.on("disconnect", (reason) => {
//   console.log("Socket disconnected:", reason);
// });

import { io } from "socket.io-client";

// export const socket = io(process.env.NEXT_PUBLIC_SOCKET_SERVER_URL, {
  export const socket = io("http://localhost:4001/", {
  reconnection: true,
  reconnectionAttempts: 5,
  reconnectionDelay: 1000,
  autoConnect: false // اتصال دستی
});