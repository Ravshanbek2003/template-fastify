import fp from "fastify-plugin";
import fastifyEnv from "@fastify/env";
import { FastifyPluginAsync } from "fastify";

const schema = {
  type: "object",
  required: ["MONGO_URI", "JWT_SECRET", "REFRESH_SECRET", "REG_KEY", "API_URL"],
  properties: {
    MONGO_URI: { type: "string" },
    PORT: { type: "string", default: "8080" },
    JWT_SECRET: { type: "string" },
    REFRESH_SECRET: { type: "string" },
    REG_KEY: { type: "string" },
    API_URL: { type: "string" },
    NODE_ENV: { type: "string", default: "development" },
  },
};

export type EnvConfig = {
  MONGO_URI: string;
  PORT: string;
  JWT_SECRET: string;
  REFRESH_SECRET: string;
  REG_KEY: string;
  API_URL: string;
  NODE_ENV: string;
};

declare module "fastify" {
  interface FastifyInstance {
    config: EnvConfig;
  }
}

const envPlugin: FastifyPluginAsync = async (fastify) => {
  await fastify.register(fastifyEnv, {
    schema,
    dotenv: true,
    data: process.env,
  });
};

export default fp(envPlugin);