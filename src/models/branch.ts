import { randomUUID } from "crypto";
import { Document, Schema } from "mongoose";

export interface IBranch extends Document {
  _id: string;
  title: string;
  balance: number;
  status: 1 | 0;
  createdAt?: Date;
  updatedAt?: Date;
}

export default new Schema<IBranch>(
  {
    _id: { type: String, default: randomUUID },
    title: { type: String, required: true },
    balance: { type: Number, default: 0 },
    status: { type: Number, default: 1,enum: [0, 1] },
  },
  { timestamps: true, versionKey: false }
);
