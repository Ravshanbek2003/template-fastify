import fp from "fastify-plugin";
import { Server } from "socket.io";
import { FastifyInstance } from "fastify";

export default fp(async (fastify: FastifyInstance) => {
  const io = new Server(fastify.server, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"]
    }
  });

  // Socket connection handler
  io.on("connection", (socket) => {
    console.log("Client connected:", socket.id);

    // Join user's room
    socket.on("join", (userId: string) => {
      socket.join(userId);
      console.log(`User ${userId} joined their room`);
    });

    // Handle disconnection
    socket.on("disconnect", () => {
      console.log("Client disconnected:", socket.id);
    });
  });

  // Decorate fastify with io instance
  fastify.decorate("io", io);
});

declare module "fastify" {
  interface FastifyInstance {
    io: Server;
  }
} 