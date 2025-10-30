import fp from "fastify-plugin";
import mongoose, { model } from "mongoose";
import UserSchema, { IUser } from "../models/user.js";
import ChatSchema, { IChat } from "../models/chat.js";
import BranchSchema, { IBranch } from "../models/branch.js";
import AppSchema, { IApp } from "../models/app.js";

export default fp(async (fastify) => {
  await mongoose.connect(fastify.config.MONGO_URI).catch((err) => {
    console.error("MongoDB connection failed:", err);
    process.exit(1);
  });

  mongoose.plugin((schema) => {
    schema.pre("find", function (next) {
      this.where({ status: { $ne: 0 } });
      next();
    });
  });

  fastify.decorate("mongoose", {
    branch: model("branch", BranchSchema, "branch"),
    user: model("user", UserSchema, "user"),
    chat: model("chat", ChatSchema, "chat"),
    app: model("app", AppSchema, "app"),
    
  });
});

declare module "fastify" {
  interface FastifyInstance {
    mongoose: {
      branch: mongoose.Model<IBranch>;
      user: mongoose.Model<IUser>;
      chat: mongoose.Model<IChat>;
      app: mongoose.Model<IApp>;
      };
  }
}
