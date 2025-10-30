import {
  FastifyPluginAsyncTypebox,
  Type,
} from "@fastify/type-provider-typebox";
import {
  getChatSchema,
  getChatsSchema,
  sendMessageSchema,
} from "../../validators/chat.js";
import { randomUUID } from "crypto";

interface RequestUser {
  id: string;
  session: string;
}

const chatRouter: FastifyPluginAsyncTypebox = async (
  fastify,
  opts
): Promise<void> => {
  // Xabar yuborish
  fastify.post(
    "/message",
    {
      preHandler: [fastify.auth([fastify.verifyBearerAuth!])],
      schema: {
        ...sendMessageSchema,
        tags: ["chat"],
        description: "Yangi xabar yuborish",
        security: [{ bearerAuth: [] }],
      },
    },
    async function (request, reply) {
      const { receiverId, content } = request.body;
      const user = request.user as RequestUser;
      const senderId = user.id;

      const now = new Date();
      const newMessage = {
        _id: randomUUID(),
        sender: senderId,
        receiver: receiverId,
        content,
        isRead: false,
        createdAt: now,
      };

      // Sender uchun
      let senderChat = await fastify.mongoose.chat.findOne({
        userId: senderId,
      });
      if (!senderChat) {
        senderChat = await fastify.mongoose.chat.create({
          userId: senderId,
          chats: [],
        });
      }

      let senderWithChat = senderChat.chats.find(
        (c: any) => c.withUser === receiverId
      );
      if (!senderWithChat) {
        senderChat.chats.push({
          withUser: receiverId,
          messages: [newMessage],
          lastMessage: now,
        });
      } else {
        senderWithChat.messages.push(newMessage);
        senderWithChat.lastMessage = now;
      }

      await senderChat.save();

      // Receiver uchun ham yozamiz
      let receiverChat = await fastify.mongoose.chat.findOne({
        userId: receiverId,
      });
      if (!receiverChat) {
        receiverChat = await fastify.mongoose.chat.create({
          userId: receiverId,
          chats: [],
        });
      }

      let receiverWithChat = receiverChat.chats.find(
        (c: any) => c.withUser === senderId
      );
      const receivedMessage = { ...newMessage, isRead: false };

      if (!receiverWithChat) {
        receiverChat.chats.push({
          withUser: senderId,
          messages: [receivedMessage],
          lastMessage: now,
        });
      } else {
        receiverWithChat.messages.push(receivedMessage);
        receiverWithChat.lastMessage = now;
      }

      await receiverChat.save();

      // WebSocket yuborish
      fastify.io.to(receiverId).emit("newMessage", {
        senderId,
        content,
        createdAt: now,
      });

      return { success: true, message: "Xabar yuborildi" };
    }
  );

  // Barcha chatlar ro‘yxati
  fastify.get(
    "/",
    {
      preHandler: [fastify.auth([fastify.verifyBearerAuth!])],
      schema: {
        ...getChatsSchema,
        tags: ["chat"],
        description: "Barcha chatlar ro'yxatini olish",
        security: [{ bearerAuth: [] }],
      },
    },
    async function (request, reply) {
      const user = request.user as RequestUser;
      const userId = String(user.id);

      const chatDoc = await fastify.mongoose.chat
        .findOne({ userId })
        .sort({ createdAt: -1 })
        .populate("chats.withUser", "username fullName avatar");

      if (!chatDoc) {
        console.log("Chat topilmadi:", userId);
        return [];
      }

      return chatDoc.chats.map((chat: any) => {
        const lastMessage = chat.messages[chat.messages.length - 1];
        return {
          user: {
            _id: chat.withUser?._id,
            username: chat.withUser?.username,
            fullName: chat.withUser?.fullName,
            avatar: chat.withUser?.avatar,
          },
          lastMessage: lastMessage
            ? {
                content: lastMessage.content,
                sender: lastMessage.sender,
                createdAt:
                  lastMessage.createdAt?.toISOString() ||
                  new Date().toISOString(),
              }
            : null,
          unreadCount: chat.messages.filter((msg: any) => msg.isRead === false)
            .length,
          lastMessageAt:
            chat.lastMessage?.toISOString() || new Date().toISOString(),
        };
      });
    }
  );

  // Bitta foydalanuvchi bilan chatni olish
  fastify.get(
    "/:withUserId",
    {
      preHandler: [fastify.auth([fastify.verifyBearerAuth!])],
      schema: {
        ...getChatSchema,
        tags: ["chat"],
        description: "Bitta foydalanuvchi bilan chatni olish",
        security: [{ bearerAuth: [] }],
      },
    },
    async function (request, reply) {
      const user = request.user as RequestUser;
      const userId = user.id;
      const { withUserId } = request.params;

      const chatDoc = await fastify.mongoose.chat
        .findOne({ userId })
        .populate("chats.withUser", "username fullName");

      if (!chatDoc) return reply.notFound("Chat topilmadi");

      const chatData = chatDoc.chats.find(
        (c: any) => c.withUser?._id.toString() === withUserId
      );
      if (!chatData) return reply.notFound("Chat topilmadi");

      return {
        withUser: {
          _id: (chatData.withUser as any)._id,
          username: (chatData.withUser as any).username,
          fullName: (chatData.withUser as any).fullName,
        },
        messages: chatData.messages.map((msg: any) => ({
          _id: msg._id || randomUUID(),
          sender: msg.sender,
          receiver: msg.receiver,
          content: msg.content,
          isRead: msg.isRead,
          createdAt: msg.createdAt?.toISOString() || new Date().toISOString(),
        })),
        lastMessage:
          chatData.lastMessage?.toISOString() || new Date().toISOString(),
      };
    }
  );
  // routes/message.ts yoki messages router ichida

  fastify.patch(
    "/messages/read/one/:withUserId/:messageId",
    {
      preHandler: [fastify.auth([fastify.verifyBearerAuth!])],
      schema: {
        tags: ["chat"],
        summary: "Bitta xabarni o‘qilgan deb belgilash",
        description:
          "Berilgan user bilan chatdagi berilgan xabarni isRead: true deb belgilaydi",
        params: Type.Object({
          withUserId: Type.String({ format: "uuid" }),
          messageId: Type.String({ format: "uuid" }),
        }),
        response: {
          200: Type.Object({
            updated: Type.Boolean(),
            message: Type.String(),
          }),
        },
        security: [{ bearerAuth: [] }],
      },
    },
    async (req, reply) => {
      const userId = req.targetUser.id;
      const { withUserId, messageId } = req.params;

      const chatDoc = await fastify.mongoose.chat.findOne({ userId });
      if (!chatDoc) return reply.notFound("Chat topilmadi");

      const chatWithUser = chatDoc.chats.find(
        (c: any) => c.withUser.toString() === withUserId
      );
      if (!chatWithUser)
        return reply.notFound("Foydalanuvchi bilan chat topilmadi");

      const message = chatWithUser.messages.find(
        (m: any) => m._id === messageId
      );
      if (!message) return reply.notFound("Xabar topilmadi");

      if (!message.isRead) {
        message.isRead = true;
        await chatDoc.save();
        return reply.send({
          updated: true,
          message: "Xabar o‘qilgan deb belgilandi",
        });
      }

      return reply.send({
        updated: false,
        message: "Xabar allaqachon o‘qilgan",
      });
    }
  );
};

export default chatRouter;
