"use node";

import { v } from "convex/values";
import { action } from "./_generated/server";
import { api } from "./_generated/api";
import { sendMessageToAI, generateItinerary } from "../services/aiService";

// Send message to AI (action with Node.js support)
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

