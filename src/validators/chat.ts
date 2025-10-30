// src/validators/chat.ts
import { Type } from "@fastify/type-provider-typebox";

// Xabar yuborish uchun validatsiya
export const sendMessageSchema = {
  body: Type.Object({
    receiverId: Type.String({ 
      description: "Qabul qiluvchi ID",
      examples: ["user123"]
    }),
    content: Type.String({ 
      description: "Xabar matni",
      examples: ["Salom!"],
      minLength: 1,
      maxLength: 1000
    })
  }),
  response: {
    200: Type.Object({
      success: Type.Boolean(),
      message: Type.String()
    })
  }
};

// Chatlar ro'yxatini olish uchun validatsiya
export const getChatsSchema = {
  response: {
    200: Type.Array(
      Type.Object({
        user: Type.Object({
          _id: Type.String(),
          username: Type.String(),
          fullName: Type.String(),
          avatar: Type.Optional(Type.String())
        }),
        lastMessage: Type.Union([
          Type.Object({
            content: Type.String(),
            sender: Type.String(),
            createdAt: Type.String({ format: 'date-time' })
          }),
          Type.Null()
        ]),
        unreadCount: Type.Number(),
        lastMessageAt: Type.String({ format: 'date-time' })
      })
    )
  }
};

// Bitta foydalanuvchi bilan chatni olish uchun validatsiya
export const getChatSchema = {
  params: Type.Object({
    withUserId: Type.String({ 
      description: "Chat qilish kerak bo'lgan foydalanuvchi ID",
      examples: ["user123"]
    })
  }),
  response: {
    200: Type.Object({
      withUser: Type.Object({
        _id: Type.String(),
        username: Type.String(),
        fullName: Type.String()
      }),
      messages: Type.Array(
        Type.Object({
          _id: Type.String(),
          sender: Type.String(),
          receiver: Type.String(),
          content: Type.String(),
          isRead: Type.Boolean(),
          createdAt: Type.String({ format: 'date-time' })
        })
      ),
      lastMessage: Type.String({ format: 'date-time' })
    })
  }
};