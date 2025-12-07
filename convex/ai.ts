import { v } from "convex/values";
import { action, mutation, query } from "./_generated/server";
import { api } from "./_generated/api";
import { sendMessageToAI, generateItinerary } from "../services/aiService";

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
    return await ctx.db.get(args.conversationId);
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

// Send message to AI (action)
export const sendMessage = action({
  args: {
    conversationId: v.id("aiConversations"),
    message: v.string(),
    userId: v.id("users"),
  },
  handler: async (ctx, args) => {
    // Get conversation
    const conversation = await ctx.runQuery(api.ai.getConversation, {
      conversationId: args.conversationId,
    });

    if (!conversation) {
      throw new Error("Conversation not found");
    }

    // Get user preferences
    const user = await ctx.runQuery(api.users.getUserById, {
      userId: args.userId,
    });

    // Add user message
    const userMessage = {
      id: `msg-${Date.now()}-user`,
      text: args.message,
      isUser: true,
      timestamp: Date.now(),
    };

    const updatedMessages = [...conversation.messages, userMessage];

    // Update conversation with user message
    await ctx.runMutation(api.ai.patchConversation, {
      conversationId: args.conversationId,
      messages: updatedMessages,
      updatedAt: Date.now(),
    });

    // Call AI service
    const aiMessages = updatedMessages.map((msg) => ({
      role: msg.isUser ? ("user" as const) : ("assistant" as const),
      content: msg.text,
    }));

    const aiResponse = await sendMessageToAI(aiMessages, {
      budget: user?.preferences?.budget,
      interests: user?.preferences?.interests,
      currency: user?.preferences?.currency,
    });

    // Add AI response message
    const aiMessage = {
      id: `msg-${Date.now()}-ai`,
      text: aiResponse.message,
      isUser: false,
      timestamp: Date.now(),
    };

    const finalMessages = [...updatedMessages, aiMessage];

    // Create recommendations if any
    const recommendationIds: any[] = [];
    if (aiResponse.recommendations && aiResponse.recommendations.length > 0) {
      for (const rec of aiResponse.recommendations) {
        const recId = await ctx.runMutation(api.ai.insertRecommendation, {
          conversationId: args.conversationId,
          type: rec.type,
          name: rec.name,
          location: rec.location,
          price: rec.price,
          rating: rec.rating,
          image: rec.image,
          description: rec.description,
          data: rec,
          createdAt: Date.now(),
        });
        recommendationIds.push(recId);
      }
    }

    // Update conversation with AI response and recommendations
    await ctx.runMutation(api.ai.patchConversation, {
      conversationId: args.conversationId,
      messages: finalMessages,
      recommendations: [...conversation.recommendations, ...recommendationIds],
      updatedAt: Date.now(),
    });

    return {
      message: aiMessage,
      recommendations: aiResponse.recommendations || [],
    };
  },
});

// Generate itinerary from conversation
export const generateItineraryFromConversation = action({
  args: {
    conversationId: v.id("aiConversations"),
    preferences: v.optional(
      v.object({
        destination: v.optional(v.string()),
        duration: v.optional(v.number()),
        budget: v.optional(v.number()),
      })
    ),
  },
  handler: async (ctx, args) => {
    const itinerary = await generateItinerary(args.conversationId, args.preferences);
    return itinerary;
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

