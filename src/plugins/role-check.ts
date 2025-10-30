import { FastifyPluginAsync, FastifyRequest, FastifyReply } from "fastify";
import fp from "fastify-plugin";

declare module "fastify" {
  interface FastifyInstance {
    checkRoles: (
      roles: (
        | "CEO"
        | "ADMIN"
        | "BAKER" // Yopuvchi
        | "DRIVER" // Haydovchi
        | "SUPPLIER" // Ta'minotchi
        | "DIVIDER" // Parkashchi
        | "DOUGHMAKER" // Xamirchi
        | "DISPATCHER"
        | "DIVIDER_TABLET"
        | "BAKER_TABLET"
        | "CLIENT"
      )[]
    ) => (request: FastifyRequest, reply: FastifyReply) => Promise<void>;
  }
}

const roleCheckPlugin: FastifyPluginAsync = async (fastify) => {
  fastify.decorate(
    "checkRoles",
    (
      roles: (
        | "CEO"
        | "ADMIN"
        | "BAKER" // Yopuvchi
        | "DRIVER" // Haydovchi
        | "SUPPLIER" // Ta'minotchi
        | "DIVIDER" // Parkashchi
        | "DOUGHMAKER" // Xamirchi
        | "DIVIDER_TABLET"
        | "BAKER_TABLET"
        | "DISPATCHER"
        | "CLIENT"
      )[]
    ) => {
      async function checkRoles(request: FastifyRequest, reply: FastifyReply) {
        const { id: userId } = request.user as { id: string };
        const targetUser = await fastify.mongoose.user.findById(userId);

        if (!targetUser) {
          reply.notFound("User not found");
          return;
        }

        if (!roles.includes(targetUser.role)) {
          reply.forbidden("You are not authorized to perform this action");
          return;
        }
      }
      return checkRoles;
    }
  );
};

export default fp(roleCheckPlugin);
