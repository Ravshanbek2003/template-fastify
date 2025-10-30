import { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { Role } from "../../constants/index.js";
import { appUpdateSchema } from "../../validators/index.js";

const appRouter: FastifyPluginAsyncTypebox = async (fastify, opts) => {
  fastify.get("/", { schema: { tags: ["mobile"] } }, async (req, res) => {
    const [{ data } = { data: {} }] = await fastify.mongoose.app.aggregate([
      {
        $group: {
          _id: null,
          data: {
            $push: {
              k: "$_id",
              v: "$url",
            },
          },
        },
      },
      {
        $project: {
          _id: 0,
          data: {
            $arrayToObject: "$data",
          },
        },
      },
    ]);
    res.send(data);
  });

  fastify.patch(
    "/",
    {
      preHandler: [
        fastify.auth([fastify.verifyBearerAuth!]),
        fastify.checkRoles([Role.CEO]),
      ],
      schema: {
        tags: ["mobile"],
        security: [{ bearerAuth: [] }],
        body: appUpdateSchema,
      },
    },
    async function (req, res) {
      const apps = req.body as Partial<Record<Role, string>>;
      const updates = Object.entries(apps).map(([role, url]) => ({
        updateOne: {
          filter: { _id: role },
          update: { $set: { url }, $setOnInsert: { _id: role } },
          upsert: true,
        },
      }));

      await fastify.mongoose.app.bulkWrite(updates);
      res.send({ success: true });
    }
  );
};

export default appRouter;
