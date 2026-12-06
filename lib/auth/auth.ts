import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import db from "@/drizzle/db";
import { sendBulkEmail } from "@/lib/email";

export const auth = betterAuth({
  // user model
  baseURL:
    process.env.NODE_ENV === "development"
      ? "http://localhost:3000"
      : process.env.BETTER_AUTH_URL || process.env.NEXT_PUBLIC_APP_URL,
  trustedOrigins: [
    "https://casthandasa.space",
    "https://forcast-olive.vercel.app",
    "http://localhost:3000",
  ],
  user: {
    additionalFields: {
      completedProfile: {
        type: "boolean",
        defaultValue: false,
      },
      role: {
        type: "string",
        defaultValue: "user",
      },
    },
  },
  // Options
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: false,
    autoSignIn: true,
    revokeSessionsOnPasswordReset: true,
    sendResetPassword: async ({ user, token }) => {
      await sendBulkEmail({
        to: [user.email],
        type: "password_reset",
        subject: "Reset your password",
        message:
          "Someone asked to reset your Cast Handasa password. The link works for 1 hour. If it wasn't you, ignore this email.",
        link: `/reset-password?token=${token}`,
      });
    },
  },

  // DataBase Config
  database: drizzleAdapter(db, {
    provider: "pg",
  }),
});
