import { randomUUID } from "crypto";
import { Document, Schema } from "mongoose";

export interface IMessage {
  _id?: string;
  sender: string;
  receiver: string;
  content: string;
  isRead: boolean;
  createdAt?: Date;
}

interface IChatEntry {
  withUser: string;
  messages: IMessage[];
  lastMessage?: Date;
}

export interface IChat extends Document {
  _id: string;
  userId: string; // <-- add this field
  chats: IChatEntry[];
  createdAt?: string;
  updatedAt?: string;
}

const MessageSchema = new Schema<IMessage>(
  {
    _id: { type: String, default: randomUUID },
    sender: {
      type: String,
      required: true,
      ref: "user",
    },
    receiver: {
      type: String,
      required: true,
      ref: "user",
    },
    content: { type: String, required: true },
    isRead: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const ChatEntrySchema = new Schema<IChatEntry>(
  {
    withUser: {
      type: String,
      required: true,
      ref: "user",
    },
    messages: {
      type: [MessageSchema],
      default: [],
    },
    lastMessage: { type: Date, default: Date.now },
  },
  { _id: false }
);

export default new Schema<IChat>(
  {
    _id: { type: String, default: randomUUID },
    userId: { type: String, required: true, ref: "user" },
    chats: {
      type: [ChatEntrySchema],
      default: [],
    },
  },
  { timestamps: true, versionKey: false }
);
