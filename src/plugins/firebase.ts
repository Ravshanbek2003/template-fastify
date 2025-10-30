import fastifyFirebase from "fastify-firebase";
import fp from "fastify-plugin";
import { existsSync, readFileSync } from "fs";
import { join } from "path";

declare module "fastify" {
  interface FastifyInstance {
    pushNotification: (
      users: string[],
      payload: {
        _id: string;
        title: string;
        body: string;
        type: string;
      }
    ) => Promise<any>;
  }
}

export default fp(async (fastify) => {
  try {
    const certificatePath = join(
      import.meta.dirname,
      "..",
      "..",
      "profileFirebase.json"
    );
    if (!existsSync(certificatePath)) {
      fastify.log.error(
        "Firebase configuration file not found. " +
          "Please ensure 'profileFirebase.json' exists in the root directory."
      );
      return;
    }
    const firebaseConfig = readFileSync(certificatePath, "utf8");
    await fastify.register(fastifyFirebase, JSON.parse(firebaseConfig));

    await fastify.decorate(
      "pushNotification",
      async (
        users: string[],
        payload: {
          _id: string;
          title: string;
          body: string;
          type: string;
        }
      ) => {
        try {
          const fcmTokens = await fastify.mongoose.user.distinct(
            "sessions.fcmToken",
            {
              _id: { $in: users },
              sessions: { $elemMatch: { fcmToken: { $exists: true } } },
            }
          );

          // Filter and ensure tokens are strings
          const validTokens = fcmTokens.filter(
            (token): token is string =>
              typeof token === "string" && token.length > 0
          );

          if (!validTokens || validTokens.length === 0) {
            fastify.log.warn("No FCM tokens found for the specified users.");
            return { success: false, message: "No FCM tokens found." };
          }
          const response = await fastify.firebase.messaging().sendEach(
            validTokens.map((token) => ({
              notification: {
                title: payload.title,
                body: payload.body,
              },
              android: {
                priority: "high",
                notification: {
                  title: payload.title,
                  body: payload.body,
                  channelId: "global",
                  sound: "rn_main_ringtone",
                  priority: "high",
                  sticky: true,
                  clickAction: "default",
                },
              },
              data: {
                _id: payload._id,
                type: payload.type,
              },
              token: token,
            }))
          );
          fastify.log.info(
            `Push notification sent. Result:\n${JSON.stringify(
              response,
              null,
              2
            )}`
          );
          return response;
        } catch (error: any) {
          fastify.log.error("Error sending push notification:" + error.message);
          throw error;
        }
      }
    );
  } catch (error: any) {
    fastify.log.error(
      "Firebase configuration file not found or invalid:" + error.message
    );
  }
});
