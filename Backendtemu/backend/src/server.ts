import cors from "cors";
import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import { AppDataSource } from "./database";

import authRoutes from "./routes/auth";
import ordersRoutes from "./routes/orders";
import productsRoutes from "./routes/products";

import { errorHandler } from "./middlewares/errorMiddleware";
import { setupSocket } from "./socket";

const app = express();
const httpServer = createServer(app);

const io = new Server(httpServer, {
  cors: {
    origin: "*",
    methods: ["GET", "POST", "PATCH", "DELETE"],
    credentials: true,
  },
});

app.use(
  cors({
    origin: "*",
    methods: ["GET", "POST", "PATCH", "DELETE"],
  })
);

app.use(express.json());

app.get("/health", (_req, res) => res.json({ ok: true }));

app.use("/auth", authRoutes);
app.use("/products", productsRoutes);
app.use("/orders", ordersRoutes);

// error handler MUST be last
app.use(errorHandler);

AppDataSource.initialize()
  .then(() => {
    console.log("Baza podataka povezana");
    setupSocket(io);

    httpServer.listen(3001, () => {
      console.log("Server radi na http://localhost:3001");
    });
  })
  .catch((error) => console.error("Greška pri povezivanju sa bazom:", error));
