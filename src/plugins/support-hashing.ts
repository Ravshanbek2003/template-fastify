import fastifyJwt from "@fastify/jwt";
import fp from "fastify-plugin";
import { hash, compare } from "bcryptjs";

export default fp(async (fastify, opts) => {
  fastify.register(fastifyJwt, {
    secret: fastify.config.JWT_SECRET,
  });

  fastify.decorate(
    "signSession",
    function (
      payload: { id: string; session?: string },
      options?: { expiresIn?: string }
    ): string {
      return this.jwt.sign(payload, options);
    }
  );

  fastify.decorate("verifySession", function (token: string): {
    id: string;
    session?: string;
  } {
    return this.jwt.verify(token);
  });

  fastify.decorate(
    "hashPassword",
    async function (password: string): Promise<string> {
      return await hash(password, 10);
    }
  );

  fastify.decorate(
    "comparePasswords",
    async function (password: string, hashed: string): Promise<boolean> {
      return await compare(password, hashed);
    }
  );
});

// When using .decorate you have to specify added properties for Typescript
declare module "fastify" {
  export interface FastifyInstance {
    signSession(
      payload: { id: string; session?: string },
      options?: { expiresIn?: string }
    ): string;
    verifySession(token: string): { id: string; session?: string };
    hashPassword(password: string): Promise<string>;
    comparePasswords(password: string, hashed: string): Promise<boolean>;
  }
}
