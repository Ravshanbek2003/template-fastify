import { Document } from "mongoose";
import { Role } from "../constants/roles.js";
import { Schema } from "mongoose";

export interface IApp extends Document<Role> {
  _id: Role;
  url: string;
}

export default new Schema<IApp>(
  {
    _id: { type: String, required: true, enum: Object.values(Role) },
    url: { type: String, required: true },
  },
  {
    versionKey: false,
  }
);
