import * as path from "node:path";
import AutoLoad, { AutoloadPluginOptions } from "@fastify/autoload";
import { FastifyPluginAsync } from "fastify";
import { fileURLToPath } from "node:url";
import { TypeBoxTypeProvider } from "@fastify/type-provider-typebox";
import fastifySwagger, { SwaggerOptions } from "@fastify/swagger";
import fastifySwaggerUi, { FastifySwaggerUiOptions } from "@fastify/swagger-ui";
import fastifyMultipart from "@fastify/multipart";
import fastifyStatic from "@fastify/static";
import fastifyCors from "@fastify/cors";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export type AppOptions = {
  // Place your custom options for app below here.
} & Partial<AutoloadPluginOptions>;

// Pass --options via CLI arguments in command to enable these options.
const options: AppOptions = {};

const app: FastifyPluginAsync<AppOptions> = async (
  fastify,
  opts
): Promise<void> => {
  // eslint-disable-next-line no-void
  void fastify.withTypeProvider<TypeBoxTypeProvider>();

  // Register multipart plugin
  await fastify.register(fastifyMultipart, {
    limits: {
      fileSize: 15 * 1024 * 1024, // 15MB limit
    },
    attachFieldsToBody: true,
    sharedSchemaId: "UploadImageSchema",
  });

  // Register static plugin for serving uploaded files
  await fastify.register(fastifyStatic, {
    root: path.join(process.cwd(), "uploads"),
    prefix: "/uploads/",
  });

  // await fastify.register(fastifyCors, {
  //   origin: true, // Allow all origins
  //   methods: ["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
  // });

  await fastify.register(fastifyCors, {
    origin: (_, cb) => cb(null, true),
    credentials: true,
    methods: ["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
  });

  const swaggerOptions: SwaggerOptions = {
    openapi: {
      openapi: "3.0.0",
      info: {
        title: "Bakery API",
        description: "API documentation for the Bakery application",
        version: "0.1.0",
      },
      components: {
        securitySchemes: {
          bearerAuth: {
            type: "http",
            scheme: "bearer",
          },
        },
      },
    },
  };

  const swaggerUiOptions: FastifySwaggerUiOptions = {
    routePrefix: "/docs",
    uiConfig: {
      docExpansion: "list",
      deepLinking: false,
      persistAuthorization: true,
    },
  };
  void fastify.register(fastifySwagger, swaggerOptions);
  void fastify.register(fastifySwaggerUi, swaggerUiOptions);

  // Do not touch the following lines

  // This loads all plugins defined in plugins
  // those should be support plugins that are reused
  // through your application
  // eslint-disable-next-line no-void
  void fastify.register(AutoLoad, {
    dir: path.join(__dirname, "plugins"),
    options: opts,
    forceESM: true,
  });

  // This loads all plugins defined in routes
  // define your routes in one of these
  // eslint-disable-next-line no-void
  void fastify.register(AutoLoad, {
    dir: path.join(__dirname, "routes"),
    options: opts,
    forceESM: true,
  });
};

export default app;
export { app, options };
