import fp from "fastify-plugin";
import auth from "@fastify/auth";
import fastifyBearerAuth from "@fastify/bearer-auth";
import { IUser } from "../models/user.js";

declare module "fastify" {
  interface FastifyRequest {
    targetUser: IUser & { currentSession?: IUser["sessions"][number] };
  }
}

export default fp(async (fastify) => {
  fastify.register(auth);
  fastify.register(fastifyBearerAuth, {
    addHook: false,
    keys: [fastify.config.JWT_SECRET, fastify.config.REFRESH_SECRET],
    auth: async (token, request) => {
      try {
        const payload = fastify.verifySession(token);
        if (!payload.id || !payload.session) {
          return false;
        }
        const targetUser = await fastify.mongoose.user.findById(payload.id);
        if (!targetUser) {
          throw fastify.httpErrors.notFound("Foydalanuvchi topilmadi");
        }
        const currentSession = targetUser.sessions.find(
          (session) => session._id === payload.session
        );
        if (!currentSession) {
          throw fastify.httpErrors.forbidden("Sessiya topilmadi");
        }
        request.user = {
          id: targetUser._id,
          role: targetUser.role,
          fullName: targetUser.fullName,
          username: targetUser.username,
          avatar: targetUser.avatar,
          branch: targetUser.branch,
          session: currentSession._id,
        };
        request.targetUser = targetUser;
        request.targetUser.currentSession = currentSession;
        return true;
      } catch (err) {
        return false;
      }
    },
  });
});
