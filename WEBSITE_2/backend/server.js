const http = require("http");
const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");
const app = require("./app");
const connectDB = require("./config/db");
const config = require("./config/env");
const User = require("./models/User");

async function startServer() {
  try {
    await connectDB();
    console.log("MongoDB connected successfully.");

    const server = http.createServer(app);
    const io = new Server(server, {
      cors: {
        origin: [config.clientUrl, "http://127.0.0.1:5173", "http://localhost:5173"],
        methods: ["GET", "POST"],
        credentials: true
      }
    });

    io.use(async (socket, next) => {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error("Authentication token required"));
      try {
        const decoded = jwt.verify(token, config.jwtSecret);
        const user = await User.findById(decoded.id).select("_id role isActive").lean();
        if (!user || !user.isActive) {
          return next(new Error("User account is inactive or no longer exists"));
        }
        socket.userId = String(user._id);
        socket.userRole = user.role;
        return next();
      } catch {
        return next(new Error("Invalid socket authentication token"));
      }
    });

    io.on("connection", (socket) => {
      if (socket.userId) {
        socket.join(`user:${socket.userId}`);
      }
      socket.on("disconnect", () => {});
    });

    app.set("io", io);

    server.listen(config.port, () => {
      console.log(`MarketPulse API & Socket.IO server listening on port ${config.port}`);
    });
  } catch (err) {
    console.error("Failed to start MarketPulse server:", err.message);
    process.exit(1);
  }
}

startServer();
