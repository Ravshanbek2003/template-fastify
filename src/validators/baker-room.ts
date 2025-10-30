import { Type } from "@fastify/type-provider-typebox";

export const createBakerRoomSchema = {
  tags: ["baker-room"],
  security: [{ bearerAuth: [] }],
  summary: "Yangi nonvoyxona yaratish",
  body: Type.Object({
    title: Type.Required(
      Type.String({ minLength: 3, examples: ["Jo'rabayeva"] })
    ),
    images: Type.Optional(
      Type.String({
        minLength: 3,
        examples: [
          "https://images.unsplash.com/photo-1595798896730-9fdf2e709649?fm=jpg&w=640&q=80",
        ],
      })
    ),
    balance: Type.Optional(Type.Number({ examples: [-1000000] })),
    doughsCount: Type.Optional(Type.Number({ examples: [5] })),
    roundsCount: Type.Optional(Type.Number({ examples: [240] })),
    inOvenCount: Type.Optional(Type.Number({ examples: [120] })),
    breadsCount: Type.Optional(Type.Number({ examples: [600] })),
    deliveredCount: Type.Optional(Type.Number({ examples: [300] })),
    soldCount: Type.Optional(Type.Number({ examples: [1000] })),
    bakerLogin: Type.Required(
      Type.String({
        minLength: 3,
        examples: ["jorabayeva"],
      })
    ),
    bakerPassword: Type.Required(
      Type.String({
        minLength: 6,
        format: "password",
        examples: ["jorabayeva123"],
      })
    ),
    dividerLogin: Type.Required(
      Type.String({
        minLength: 3,
        examples: ["parkashxona"],
      })
    ),
    dividerPassword: Type.Required(
      Type.String({
        minLength: 6,
        format: "password",
        examples: ["parkashxona123"],
      })
    ),
  }),
};
