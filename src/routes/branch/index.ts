import {
  FastifyPluginAsyncTypebox,
  Type,
} from "@fastify/type-provider-typebox";

const branchRouter: FastifyPluginAsyncTypebox = async (fastify, opts) => {
  fastify.get(
    "/all-branch",
    {
      preHandler: [
        fastify.auth([fastify.verifyBearerAuth!]),
        fastify.checkRoles(["CEO"]),
      ],
      schema: {
        tags: ["branch"],
        security: [{ bearerAuth: [] }],
      },
    },
    async (request, reply) => {
      const stores = await fastify.mongoose.branch.find({
        status: 1,
      });
      return reply.status(200).send(stores);
    }
  );

  fastify.get(
    "/:id",
    {
      preHandler: [
        fastify.auth([fastify.verifyBearerAuth!]),
        fastify.checkRoles(["CEO"]),
      ],
      schema: {
        tags: ["branch"],
        security: [{ bearerAuth: [] }],
        params: Type.Object({ id: Type.String() }),
      },
    },
    async (request, reply) => {
      const { id } = request.params;
      const branch = await fastify.mongoose.branch.findById(id);
      if (!branch || branch.status === 0) {
        return reply.notFound("Branch not found");
      }

      return reply.status(200).send(branch);
    }
  );
  fastify.post(
    "",
    {
      preHandler: [
        fastify.auth([fastify.verifyBearerAuth!]),
        fastify.checkRoles(["CEO"]),
      ],
      schema: {
        tags: ["branch"],
        body: Type.Object({
          title: Type.Required(Type.String({ examples: ["termiz"] })),
          balance: Type.Required(Type.Number({ default: 0, examples: [0] })),
        }),
        security: [{ bearerAuth: [] }],
      },
    },
    async (request, reply) => {
      const { title, balance } = request.body;
      const branch = await fastify.mongoose.branch.create({ title, balance });
      return reply.status(201).send(branch);
    }
  );
  fastify.delete(
    "/:id",
    {
      preHandler: [
        fastify.auth([fastify.verifyBearerAuth!]),
        fastify.checkRoles(["CEO"]),
      ],
      schema: {
        tags: ["branch"],
        security: [{ bearerAuth: [] }],
        params: Type.Object({ id: Type.String() }),
      },
    },
    async (request, reply) => {
      const { id } = request.params;
      const branch = await fastify.mongoose.branch.findById(id);
      if (!branch) {
        return reply.notFound("branch not found");
      }
      const today = new Date();
      const formattedDate = today
        .toLocaleDateString("uz-UZ")
        .replace(/\//g, ".");

      const newTitle = `${branch.title}-${formattedDate}`;

      const result = await fastify.mongoose.branch.updateOne(
        { _id: id },
        { $set: { status: 0, title: newTitle } },
        { runValidators: true }
      );
      if (result.modifiedCount === 0) {
        return reply.status(404).send({ message: "Branch o'chirilmadi." });
      }
      const updatedComplaint = await fastify.mongoose.branch
        .findById(id)
        .lean();
      reply.send(updatedComplaint);
    }
  );
  fastify.patch(
    "/:id",
    {
      preHandler: [
        fastify.auth([fastify.verifyBearerAuth!]),
        fastify.checkRoles(["CEO"]),
      ],
      schema: {
        tags: ["branch"],
        security: [{ bearerAuth: [] }],
        params: Type.Object({
          id: Type.String(),
        }),
        body: Type.Object({
          title: Type.String(),
          balance: Type.Number(),
        }),
      },
    },
    async (request, reply) => {
      const { id } = request.params;
      const { title, balance } = request.body;
      const branch = await fastify.mongoose.branch.findById(id);
      if (!branch) {
        return reply.notFound("branch not found");
      }
      const result = await fastify.mongoose.branch.updateOne(
        { _id: id },
        { $set: { title, balance } },
        { runValidators: true }
      );
      if (result.modifiedCount === 0) {
        return reply.status(404).send({ message: "Branch o'chirilmadi." });
      }
      const updatedComplaint = await fastify.mongoose.branch
        .findById(id)
        .lean();
      reply.send(updatedComplaint);
    }
  );
};

export default branchRouter;
