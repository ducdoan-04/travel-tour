import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// Tạo user mới khi đăng ký
export const createUser = mutation({
  args: {
    clerkId: v.string(),
    email: v.string(),
    name: v.optional(v.string()),
    avatar: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const existingUser = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.clerkId))
      .first();

    if (existingUser) {
      // Nếu user đã tồn tại, update name và avatar nếu có thay đổi
      const updates: any = {
        updatedAt: Date.now(),
      };
      
      // Update name nếu:
      // 1. Có name mới và name hiện tại khác
      // 2. Hoặc user chưa có name (null/undefined/empty) và có name mới
      if (args.name && (args.name !== existingUser.name || !existingUser.name)) {
        updates.name = args.name;
      }
      
      // Update avatar nếu:
      // 1. Có avatar mới và avatar hiện tại khác
      // 2. Hoặc user chưa có avatar (null/undefined/empty) và có avatar mới
      if (args.avatar && (args.avatar !== existingUser.avatar || !existingUser.avatar)) {
        updates.avatar = args.avatar;
      }
      
      if (Object.keys(updates).length > 1) { // Có thay đổi ngoài updatedAt
        await ctx.db.patch(existingUser._id, updates);
      }
      
      return existingUser._id;
    }

    const userId = await ctx.db.insert("users", {
      clerkId: args.clerkId,
      email: args.email,
      name: args.name,
      avatar: args.avatar,
      preferences: {
        interests: [],
        currency: "VND",
        language: "vi",
      },
      searchHistory: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });

    return userId;
  },
});

// Update user name
export const updateUserName = mutation({
  args: {
    userId: v.id("users"),
    name: v.string(),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.userId, {
      name: args.name,
      updatedAt: Date.now(),
    });
  },
});

// Update user avatar
export const updateAvatar = mutation({
  args: {
    userId: v.id("users"),
    avatar: v.string(),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.userId, {
      avatar: args.avatar,
      updatedAt: Date.now(),
    });
  },
});

// Lấy thông tin user
export const getUser = query({
  args: { clerkId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.clerkId))
      .first();
  },
});

// Get user by ID
export const getUserById = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.userId);
  },
});

// Cập nhật preferences
export const updatePreferences = mutation({
  args: {
    userId: v.id("users"),
    preferences: v.object({
      budget: v.optional(v.number()),
      interests: v.array(v.string()),
      currency: v.optional(v.string()),
      language: v.optional(v.string()),
    }),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.userId, {
      preferences: args.preferences,
      updatedAt: Date.now(),
    });
  },
});

// Thêm vào search history
export const addSearchHistory = mutation({
  args: {
    userId: v.id("users"),
    query: v.string(),
  },
  handler: async (ctx, args) => {
    const user = await ctx.db.get(args.userId);
    if (!user) return;

    const updatedHistory = [args.query, ...user.searchHistory.slice(0, 9)]; // Giữ 10 tìm kiếm gần nhất

    await ctx.db.patch(args.userId, {
      searchHistory: updatedHistory,
      updatedAt: Date.now(),
    });
  },
});

// Lấy search history
export const getSearchHistory = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const user = await ctx.db.get(args.userId);
    return user?.searchHistory || [];
  },
});

