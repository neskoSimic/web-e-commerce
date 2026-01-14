import jwt from "jsonwebtoken";
import { Server } from "socket.io";

export let io: Server;

export const setupSocket = (serverIo: Server) => {
  io = serverIo;

  io.use((socket, next) => {
    const auth = socket.handshake.auth?.token;
    if (!auth || typeof auth !== "string" || !auth.startsWith("Bearer ")) {
      return next(new Error("Token nije obezbeđen."));
    }

    const token = auth.slice("Bearer ".length);
    try {
      const secret = process.env.JWT_SECRET || "dev_secret";
      const decoded = jwt.verify(token, secret) as {
        user_id: string;
        username: string;
      };
      socket.data.user = decoded;
      return next();
    } catch {
      return next(new Error("Nevažeći token."));
    }
  });

  io.on("connection", (socket) => {
    // uđe u sobu proizvoda
    socket.on("product:join", (productId: string) => {
      socket.join(`product:${productId}`);
    });

    socket.on("product:leave", (productId: string) => {
      socket.leave(`product:${productId}`);
    });
  });
};
