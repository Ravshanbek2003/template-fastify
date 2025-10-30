import { Type } from "@fastify/type-provider-typebox";

export const complaintSchema = {
  tags: ["complaint"],
  body: Type.Object({
    content: Type.Required(
      Type.String({ examples: ["hamma pulni olib ketayabdi"] })
    ),
    to: Type.Required(
      Type.String({ examples: ["2457bf08-c4b4-4986-8cc3-619809bc110c"] })
    ),
  }),
  security: [{ bearerAuth: [] }],
};

