import { randomUUID } from "crypto";
import { Schema, Document } from "mongoose";
import { Role } from "../constants/roles.js";

interface BreadPrices {
  _id: string;
  title: string;
  bread_selling_price: number;
}
export interface IUser extends Document {
  _id: string;
  role: Role;
  fullName: string;
  username: string;
  password: string;
  avatar: string;
  branch: string;
  balance: number;
  salaryBalance?: number;
  status: number;
  supplierProducts?: Record<string, number>;
  sessions: Array<{
    _id?: string;
    userAgent: string;
    ip: string;
    fcmToken?: string;
    approved?: boolean;
    createdAt?: Date;
  }>;
  doughroom?: string;
  bakerRoom?: string;
  phone?: string;
  address?: string;
  location?: { lat: number; lng: number };
  breadPrices?: BreadPrices[];
  createdAt?: Date;
  updatedAt?: Date;
}

export default new Schema<IUser>(
  {
    _id: { type: String, default: randomUUID },
    role: { type: String, required: true, enum: Object.values(Role) },
    sessions: [
      {
        _id: { type: String, default: randomUUID },
        userAgent: { type: String, required: true },
        ip: { type: String, required: true },
        fcmToken: { type: String },
        approved: { type: Boolean, default: false },
        createdAt: { type: Date, default: Date.now },
      },
    ],
    status: { type: Number, default: 1 }, // 1 - active, 0 - inactive
    branch: { type: String, required: true, ref: "branch" },
    doughroom: { type: String },
    bakerRoom: { type: String },
    phone: {
      type: String,
    },
    address: { type: String },
    location: {
      lat: { type: Number },
      lng: { type: Number },
    },
    balance: { type: Number, default: 0 },
    salaryBalance: { type: Number, default: 0 },
    fullName: { type: String, required: true },
    avatar: { type: String, default: "" },
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true, select: false },
    supplierProducts: {
      type: Object,
      of: Number,
      default: {},
    },
    breadPrices: {
      type: [
        {
          _id: { type: String, required: true },
          title: { type: String, required: true },
          bread_selling_price: { type: Number, required: true },
        },
      ],
    },
  },
  { timestamps: true, versionKey: false }
);
