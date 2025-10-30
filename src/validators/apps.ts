import { Type } from "@fastify/type-provider-typebox";
import { Role } from "../constants/index.js";

export const appUpdateSchema = Type.Partial(
  Type.Object(
    Object.fromEntries(
      Object.values(Role).map((role) => [role, Type.String({ format: "uri" })])
    )
  )
);
