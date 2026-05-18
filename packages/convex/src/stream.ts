import { action } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";
import { SignJWT } from "jose";

/**
 * Generates a secure Stream Chat JWT for the authenticated user.
 * 
 * NOTE: We use 'jose' for manual signing because the standard Stream Node SDK
 * is not compatible with the Convex V8 runtime (it requires Node-only networking).
 */
export const getStreamToken = action({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Unauthorized. Please sign in first.");
    }

    const secret = process.env.STREAM_SECRET_KEY;
    if (!secret) {
      throw new Error("STREAM_SECRET_KEY not set on backend");
    }

    // Manually sign the JWT using HS256 (fully compatible with Convex)
    const token = await new SignJWT({ user_id: userId })
      .setProtectedHeader({ alg: "HS256" })
      .setIssuedAt()
      .sign(new TextEncoder().encode(secret));

    return token;
  },
});

