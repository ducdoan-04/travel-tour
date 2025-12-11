import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// Get user conversations
export const getUserConversations = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("aiConversations")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .order("desc")
      .collect();
  },
});

// Get conversation by ID
export const getConversation = query({
  args: { conversationId: v.id("aiConversations") },
  handler: async (ctx, args) => {
    const conversation = await ctx.db.get(args.conversationId);
    if (!conversation) return null;

    // Load recommendations for messages that have recommendation IDs in metadata
    const messagesWithRecommendations = await Promise.all(
      conversation.messages.map(async (msg) => {
        if (msg.metadata?.recommendationIds && Array.isArray(msg.metadata.recommendationIds)) {
          const recommendations = await Promise.all(
            msg.metadata.recommendationIds.map(async (recId: any) => {
              const rec = await ctx.db.get(recId);
              if (!rec) return null;
              return {
                id: rec._id,
                name: rec.name,
                type: rec.type,
                location: rec.location || '',
                price: rec.price,
                rating: rec.rating,
                image: rec.image,
                description: rec.description,
              };
            })
          );
          return {
            ...msg,
            recommendations: recommendations.filter((r) => r !== null),
          };
        }
        return { ...msg, recommendations: [] };
      })
    );

    return {
      ...conversation,
      messages: messagesWithRecommendations,
    };
  },
});

// Create new conversation
export const createConversation = mutation({
  args: {
    userId: v.id("users"),
    title: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const conversationId = await ctx.db.insert("aiConversations", {
      userId: args.userId,
      title: args.title,
      messages: [],
      recommendations: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });

    return conversationId;
  },
});


// Patch conversation (internal mutation)
export const patchConversation = mutation({
  args: {
    conversationId: v.id("aiConversations"),
    messages: v.optional(
      v.array(
        v.object({
          id: v.string(),
          text: v.string(),
          isUser: v.boolean(),
          timestamp: v.number(),
          metadata: v.optional(v.any()),
        })
      )
    ),
    recommendations: v.optional(v.array(v.id("aiRecommendations"))),
    updatedAt: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const updates: any = {};
    if (args.messages !== undefined) updates.messages = args.messages;
    if (args.recommendations !== undefined) updates.recommendations = args.recommendations;
    if (args.updatedAt !== undefined) updates.updatedAt = args.updatedAt;

    await ctx.db.patch(args.conversationId, updates);
  },
});

// Insert recommendation (internal mutation)
export const insertRecommendation = mutation({
  args: {
    conversationId: v.id("aiConversations"),
    type: v.union(
      v.literal("hotel"),
      v.literal("flight"),
      v.literal("attraction"),
      v.literal("restaurant"),
      v.literal("transport"),
      v.literal("itinerary")
    ),
    name: v.string(),
    location: v.optional(v.string()),
    price: v.optional(v.number()),
    rating: v.optional(v.number()),
    image: v.optional(v.string()),
    description: v.optional(v.string()),
    data: v.any(),
    createdAt: v.number(),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("aiRecommendations", {
      conversationId: args.conversationId,
      type: args.type,
      name: args.name,
      location: args.location,
      price: args.price,
      rating: args.rating,
      image: args.image,
      description: args.description,
      data: args.data,
      createdAt: args.createdAt,
    });
  },
});

