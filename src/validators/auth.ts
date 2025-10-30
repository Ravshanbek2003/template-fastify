import { Type } from "@fastify/type-provider-typebox";
import { Role } from "../constants/roles.js";

export const registerCeoSchema = {
  tags: ["auth"],
  body: Type.Object({
    fullName: Type.Required(
      Type.String({ examples: ["Islombek Abdurakhmonov"] })
    ),
    username: Type.Required(Type.String({ examples: ["islombek"] })),
    password: Type.Required(
      Type.String({
        examples: ["Password.123"],
        format: "password",
      })
    ),
    branch: Type.Optional(Type.String({ examples: ["Initial branch name"] })),
    regKey: Type.Required(Type.String({ examples: ["ask-from-developer"] })),
  }),
};

export const loginSchema = {
  tags: ["auth"],
  body: Type.Object({
    username: Type.Required(Type.String({ examples: ["islombek"] })),
    password: Type.Required(
      Type.String({
        examples: ["Password.123"],
        format: "password",
      })
    ),
  }),
};

export const registerUserSchema = {
  tags: ["auth"],
  body: Type.Object({
    fullName: Type.String({ minLength: 3, examples: ["John Doe"] }),
    username: Type.String({ minLength: 3, examples: ["john"] }),
    password: Type.String({ minLength: 6, examples: ["Passwor.123"] }),
    role: Type.Enum(
      {
        DRIVER: "DRIVER",
        SUPPLIER: "SUPPLIER",
        BAKER: "BAKER",
        DISPATCHER: "DISPATCHER",
        CLIENT: "CLIENT",
        DIVIDER: "DIVIDER",
      },
      { examples: ["BAKER"] }
    ),
  }),
};
export const createStaff = {
  security: [{ bearerAuth: [] }],
  tags: ["auth"],
  summary: "Yangi xodim qo'shish",
  body: Type.Object({
    doughroom: Type.Optional(Type.String()),
    balance: Type.Optional(Type.Number({ default: 0 })),
    fullName: Type.Required(Type.String({ examples: ["Izzat Shukurov"] })),
    username: Type.Required(Type.String({ examples: ["izzat"] })),
    phone: Type.Optional(Type.String({ examples: ["998901234567"] })),
    password: Type.Required(
      Type.String({
        examples: ["Password.123"],
        format: "password",
      })
    ),
    role: Type.Required(Type.Enum(Role, { examples: ["BAKER"] })),
  }),
};

export const saveFcmTokenSchema = {
  security: [{ bearerAuth: [] }],
  tags: ["auth"],
  body: Type.Object({
    fcmToken: Type.String({ examples: ["fcm-token-example"] }),
  }),
};

export const getAllUsersSchema = {
  response: {
    200: Type.Array(
      Type.Object({
        _id: Type.String(),
        fullName: Type.String(),
        username: Type.String(),
        role: Type.String(),
        createdAt: Type.String(),
      })
    ),
  },
};
