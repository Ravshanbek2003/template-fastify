import { loginSchema, registerCeoSchema } from "../../validators/auth.js";
import { createStaff, getAllUsersSchema } from "../../validators/auth.js";
import {
  FastifyPluginAsyncTypebox,
  Type,
} from "@fastify/type-provider-typebox";
import { Role } from "../../constants/roles.js";

const authRouter: FastifyPluginAsyncTypebox = async (
  fastify,
  opts
): Promise<void> => {
  fastify.get(
    "/me",
    {
      preHandler: [fastify.auth([fastify.verifyBearerAuth!])],
      schema: {
        tags: ["auth"],
        security: [{ bearerAuth: [] }],
      },
    },
    async function (request, reply) {
      const user = request.user as { id: string; session?: string };
      const userDoc = await fastify.mongoose.user.findById(user.id);
      if (!userDoc) {
        fastify.log.error(
          "User not found" + JSON.stringify({ user, userDoc }, null, 2)
        );
        reply.notFound("User not found");
        return;
      }
      return userDoc.toObject();
    }
  );

  fastify.post(
    "/login",
    { schema: loginSchema },
    async function (request, reply) {
      const { username, password } = request.body;
      const user = await fastify.mongoose.user
        .findOne({ username })
        .select("+password");
      if (!user) {
        reply.unauthorized("Invalid username or password");
        return;
      }
      const isValidPassword = await fastify.comparePasswords(
        password,
        user.password
      );
      if (!isValidPassword) {
        reply.unauthorized("Invalid username or password");
        return;
      }

      const token = fastify.signSession({ id: user._id }, { expiresIn: "7d" });
      return { role: user.role, token };
    }
  );

  fastify.patch(
    "/refresh-token",
    {
      schema: {
        tags: ["auth"],
        body: Type.Object({
          session: Type.String({ description: "Session ID to refresh" }),
          user: Type.String({ description: "User ID" }),
        }),
      },
    },
    async function (request, reply) {
      const { user } = request.body;
      const userDoc = await fastify.mongoose.user.findById(user);
      if (!userDoc) {
        reply.notFound("User not found");
        return;
      }

      const token = fastify.signSession(
        { id: userDoc._id },
        { expiresIn: "7d" }
      );
      reply.send({ token });
    }
  );

  fastify.post(
    "/register-ceo",
    {
      schema: registerCeoSchema,
    },
    async function (request, reply) {
      const existing = await fastify.mongoose.user
        .findOne({ role: "CEO" })
        .lean();
      if (existing) {
        reply.conflict("A CEO already exists. You can only have one CEO.");
        return;
      }
      const { fullName, username, password, regKey } = request.body;
      if (regKey !== fastify.config.REG_KEY) {
        reply.forbidden("Invalid registration key.");
        return;
      }
      // const initialBranch = await fastify.mongoose.branch.create({
      //   name: branch || "Asosiy",
      // });
      await fastify.mongoose.user.create({
        role: "CEO",
        fullName,
        username,
        password: await fastify.hashPassword(password),
        // branch: initialBranch._id,
      });

      reply.status(201).send({
        message: "CEO registered successfully",
      });
    }
  );

  fastify.post(
    "/create-staff",
    {
      preHandler: [
        fastify.auth([fastify.verifyBearerAuth!]),
        fastify.checkRoles(["CEO", "ADMIN"]),
      ],
      schema: createStaff,
    },
    async function (request, reply) {
      const { branch, currentSession } = request.targetUser;
      if (currentSession?.approved !== true) {
        reply.forbidden("Sessiya tasdiqlanmagan!");
        return;
      }
      const { fullName, username, password, role, balance, doughroom, phone } =
        request.body;
      const existing = await fastify.mongoose.user.findOne({ username });
      if (existing) {
        reply.conflict("A staff already exists with this username.");
        return;
      }
      const createNewStaff = {
        role,
        balance,
        branch,
        fullName,
        username,
        doughroom,
        phone,
        password: await fastify.hashPassword(password),
      } as any;

      if (role === "ADMIN") {
        const existing = await fastify.mongoose.user.findOne({
          role: "ADMIN",
          branch,
          status: 1,
        });
        if (existing) {
          reply.conflict("Admin filialda bitta bo'lishi kerak");
          return;
        }
      }

      await fastify.mongoose.user.create(createNewStaff);

      reply.status(201).send({
        message: "Staff created successfully",
      });
    }
  );

  fastify.get(
    "/get-all-users",
    {
      preHandler: [fastify.auth([fastify.verifyBearerAuth!])],
      schema: {
        getAllUsersSchema,
        querystring: Type.Object({
          roles: Type.Array(
            Type.Enum(Role, {
              description: "User roles",
              examples: [Role.CEO, Role.ADMIN, Role.CLIENT],
            }),
            { minItems: 1 }
          ),
          search: Type.Optional(Type.String({ minLength: 1 })),
        }),
        tags: ["auth"],
        security: [{ bearerAuth: [] }],
      },
    },
    async function (request, reply) {
      const { branch } = request.targetUser;
      const { roles, search } = request.query;
      const filter: any = {};

      if (roles?.length > 0) {
        filter.role = { $in: roles };
      }

      if (branch) {
        filter.branch = branch;
      }

      if (search) {
        const searchRegex = new RegExp(search, "i"); // case-insensitive
        filter.$or = [{ fullName: searchRegex }, { username: searchRegex }];
      }
      filter.status = 1;

      const users = await fastify.mongoose.user
        .find(filter, {
          password: 0,
          sessions: 0,
        })
        .sort({ createdAt: -1 });

      return users.map((user) => ({
        _id: user._id.toString(),
        fullName: user.fullName,
        username: user.username,
        role: user.role,
        balance: user.balance,
        address: user.address,
        phone: user.phone,
        createdAt: user.createdAt?.toISOString() || new Date().toISOString(),
      }));
    }
  );

  fastify.get(
    "/user/:id",
    {
      preHandler: [fastify.auth([fastify.verifyBearerAuth!])],
      schema: {
        security: [{ bearerAuth: [] }],
        tags: ["auth"],
        params: Type.Object({
          id: Type.String({ description: "User ID" }),
        }),
      },
    },
    async function (request, reply) {
      const { id } = request.params;
      const user = await fastify.mongoose.user.findById(id);
      if (!user) {
        reply.notFound("User not found");
        return;
      }
      return user;
    }
  );

  fastify.patch(
    "/user/:id",
    {
      preHandler: [
        fastify.auth([fastify.verifyBearerAuth!]),
        fastify.checkRoles(["CEO", "ADMIN"]),
      ],
      schema: {
        security: [{ bearerAuth: [] }],
        tags: ["auth"],
        summary: "Foydalanuvchini yangilash FAQAT CEO VA ADMIN UCHUN",
        params: Type.Object({
          id: Type.String({ description: "User ID" }),
        }),
        body: Type.Object({
          fullName: Type.Optional(Type.String({ description: "Full Name" })),
          username: Type.Optional(Type.String({ description: "Username" })),
          password: Type.Optional(Type.String({ description: "Password" })),
          avatar: Type.Optional(Type.String({ description: "Avatar" })),
          phone: Type.Optional(Type.String({ description: "Phone" })),
        }),
      },
    },
    async function (request, reply) {
      const { id } = request.params;
      const { fullName, username, password, avatar, phone } = request.body;

      const updateData: any = {};
      if (fullName) updateData.fullName = fullName;
      if (username) updateData.username = username;
      if (password) updateData.password = await fastify.hashPassword(password);
      if (avatar) updateData.avatar = avatar;
      if (phone) updateData.phone = phone;

      const user = await fastify.mongoose.user.findByIdAndUpdate(
        id,
        updateData,
        { new: true }
      );
      return user;
    }
  );

  fastify.patch(
    "/update-password",
    {
      preHandler: [fastify.auth([fastify.verifyBearerAuth!])],
      schema: {
        tags: ["profile"],
        summary: "Parolni yangilash",
        body: Type.Object({
          oldPassword: Type.String(),
          newPassword: Type.String({ minLength: 6 }),
          confirmPassword: Type.String(),
        }),
        security: [{ bearerAuth: [] }],
      },
    },
    async function (request, reply) {
      const userId = request.targetUser._id;
      const { oldPassword, newPassword, confirmPassword } = request.body;

      if (newPassword !== confirmPassword) {
        throw fastify.httpErrors.badRequest("Yangi parollar mos emas");
      }

      const user = await fastify.mongoose.user
        .findById(userId)
        .select("+password");
      if (!user) {
        throw fastify.httpErrors.notFound("Foydalanuvchi topilmadi");
      }

      if (!user || !user.password) {
        return reply.badRequest("Foydalanuvchi yoki parol topilmadi");
      }
      const isMatch = await fastify.comparePasswords(
        oldPassword,
        user.password
      );
      if (!isMatch) {
        throw fastify.httpErrors.unauthorized("Eski parol noto‘g‘ri");
      }

      user.password = await fastify.hashPassword(newPassword);

      await user.save();

      return { success: true, message: "Parol muvaffaqiyatli yangilandi" };
    }
  );
  fastify.patch(
    "/update-avatar",
    {
      preHandler: [fastify.auth([fastify.verifyBearerAuth!])],
      schema: {
        security: [{ bearerAuth: [] }],
        tags: ["profile"],
        summary: "Client yoki hodim uchun avatar yangilash",

        body: Type.Object({
          avatar: Type.Optional(Type.String({ description: "Username" })),
        }),
      },
    },
    async function (request, reply) {
      const userId = request.targetUser._id;
      const { avatar } = request.body;

      const updateData: any = {};
      if (avatar) updateData.avatar = avatar;

      const user = await fastify.mongoose.user.findByIdAndUpdate(
        userId,
        updateData,
        {
          new: true,
        }
      );

      return user;
    }
  );

  fastify.delete(
    "/logout",
    {
      preHandler: [fastify.auth([fastify.verifyBearerAuth!])],
      schema: {
        tags: ["auth"],
        security: [{ bearerAuth: [] }],
      },
    },
    async function (request, reply) {
      const user = request.user as { id: string; session?: string };
      const userDoc = await fastify.mongoose.user.findOne({
        _id: user.id,
      });
      if (!userDoc) {
        reply.notFound("User not found");
        return;
      }
      reply.send({ message: "Logged out successfully" });
    }
  );

  //userni o'chirish
  fastify.delete(
    "/user/:id",
    {
      preHandler: [
        fastify.auth([fastify.verifyBearerAuth!]),
        fastify.checkRoles(["CEO", "ADMIN"]),
      ],
      schema: {
        security: [{ bearerAuth: [] }],
        tags: ["auth"],
        summary: "Foydalanuvchini o'chirish FAQAT CEO VA ADMIN UCHUN",
        params: Type.Object({
          id: Type.String({ description: "User ID" }),
        }),
      },
    },
    async function (request, reply) {
      const { id } = request.params;
      const user = await fastify.mongoose.user.findById(id);
      if (!user) {
        reply.notFound("User not found");
        return;
      }
      user.status = 0;
      await user.save();
      reply.send({ message: "User deleted successfully" });
    }
  );
};

export default authRouter;
