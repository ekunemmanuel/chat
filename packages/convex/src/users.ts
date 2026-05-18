import { query } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

export const get = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.userId);
  },
});

export const viewer = query({
    args: {},
    handler: async (ctx) => {
        const userId = await getAuthUserId(ctx);
        if (userId === null) {
            return null;
        }
        return await ctx.db.get(userId);
    }
});
export const listOthers = query({
    args: {},
    handler: async (ctx) => {
        const userId = await getAuthUserId(ctx);
        const users = await ctx.db.query("users").collect();
        return users.filter(user => user._id !== userId);
    }
});
