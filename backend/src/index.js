// import "dotenv/config";

// import { app } from "./app.js";
// import connectDB from "./db/index.js";

// const PORT = process.env.PORT || 8000;

// const startServer = async () => {
//   try {
//     await connectDB();

//     app.listen(PORT, () => {
//       console.log(`Server running on port: ${PORT}`);
//     });
//   } catch (error) {
//     console.error("Server startup failed:", error);
//     process.exit(1);
//   }
// };

// startServer();

import "dotenv/config";
import { createServer } from "node:http";
import { app } from "./app.js";
import connectDB from "./db/index.js";
import { initializeSocket } from "./config/socket.js";

const PORT = process.env.PORT || 8000;

const startServer = async () => {
  try {
    await connectDB();

    const server = createServer(app);

    initializeSocket(server);

    server.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error);
    process.exit(1);
  }
};

startServer();
