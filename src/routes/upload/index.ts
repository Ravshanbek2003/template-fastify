import { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import * as path from "path";
import * as fs from "fs/promises";
import { randomUUID } from "crypto";
import { uploadImageSchema } from "../../validators/upload.js";

const uploadRouter: FastifyPluginAsyncTypebox = async (fastify, opts) => {
  // Create uploads directory if it doesn't exist
  const uploadDir = path.join(process.cwd(), "uploads");
  try {
    await fs.access(uploadDir);
  } catch {
    await fs.mkdir(uploadDir);
  }

  fastify.post(
    "/",
    {
      schema: {
        ...uploadImageSchema,
        consumes: ["multipart/form-data"],
        security: [{ bearerAuth: [] }],
      },
      preHandler: [fastify.auth([fastify.verifyBearerAuth!])],
    },
    async function (request, reply) {
      try {
        const data = request.body.file;

        if (!data) {
          reply.badRequest("No file uploaded");
          return;
        }

        // Check if file is an image
        if (!data.mimetype.startsWith("image/")) {
          reply.badRequest("File must be an image");
          return;
        }

        // Generate unique filename
        const ext = path.extname(data.filename);
        const filename = `${randomUUID()}${ext}`;
        const filepath = path.join(uploadDir, filename);

        // Save file
        await fs.writeFile(filepath, await data.toBuffer());

        // Return URL
        return {
          url: `${fastify.config.API_URL}/uploads/${filename}`,
        };
      } catch (err) {
        console.error("Upload error:", err);
        reply.badRequest("Error uploading file");
        return;
      }
    }
  );
};

export default uploadRouter;
