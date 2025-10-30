import { FastifyPluginAsync } from "fastify";

const root: FastifyPluginAsync = async (fastify, opts): Promise<void> => {
  fastify.get("/", { schema: { hide: true } }, function (request, reply) {
    reply.redirect(request.url + "docs");
  });
};

export default root;
