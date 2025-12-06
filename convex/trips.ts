import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// Tạo trip mới
export const createTrip = mutation({
  args: {
    userId: v.id("users"),
    title: v.string(),
    destination: v.string(),
    startDate: v.string(),
    endDate: v.string(),
    budget: v.number(),
  },
  handler: async (ctx, args) => {
    const tripId = await ctx.db.insert("trips", {
      userId: args.userId,
      title: args.title,
      destination: args.destination,
      startDate: args.startDate,
      endDate: args.endDate,
      budget: args.budget,
      status: "planning",
      itinerary: [],
      participants: [],
      isShared: false,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });

    return tripId;
  },
});

// Lấy trips của user
export const getUserTrips = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("trips")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .order("desc")
      .collect();
  },
});

// Lấy trip theo ID
export const getTrip = query({
  args: { tripId: v.id("trips") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.tripId);
  },
});

// Cập nhật itinerary
export const updateItinerary = mutation({
  args: {
    tripId: v.id("trips"),
    itinerary: v.array(v.object({
      day: v.number(),
      date: v.string(),
      activities: v.array(v.object({
        id: v.string(),
        name: v.string(),
        type: v.string(),
        location: v.object({
          name: v.string(),
          address: v.string(),
          coordinates: v.object({
            lat: v.number(),
            lng: v.number(),
          }),
        }),
        time: v.string(),
        duration: v.number(),
        cost: v.optional(v.number()),
        description: v.optional(v.string()),
        image: v.optional(v.string()),
        bookingId: v.optional(v.string()),
      })),
    })),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.tripId, {
      itinerary: args.itinerary,
      updatedAt: Date.now(),
    });
  },
});

// Cập nhật status trip
export const updateTripStatus = mutation({
  args: {
    tripId: v.id("trips"),
    status: v.union(
      v.literal("planning"),
      v.literal("confirmed"),
      v.literal("ongoing"),
      v.literal("completed"),
      v.literal("cancelled")
    ),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.tripId, {
      status: args.status,
      updatedAt: Date.now(),
    });
  },
});

// Cập nhật thông tin trip
export const updateTrip = mutation({
  args: {
    tripId: v.id("trips"),
    title: v.optional(v.string()),
    destination: v.optional(v.string()),
    startDate: v.optional(v.string()),
    endDate: v.optional(v.string()),
    budget: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const updateData: any = {
      updatedAt: Date.now(),
    };
    
    if (args.title !== undefined) updateData.title = args.title;
    if (args.destination !== undefined) updateData.destination = args.destination;
    if (args.startDate !== undefined) updateData.startDate = args.startDate;
    if (args.endDate !== undefined) updateData.endDate = args.endDate;
    if (args.budget !== undefined) updateData.budget = args.budget;
    
    await ctx.db.patch(args.tripId, updateData);
  },
});

// Xóa trip
export const deleteTrip = mutation({
  args: {
    tripId: v.id("trips"),
  },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.tripId);
  },
});

// Chia sẻ trip
export const shareTrip = mutation({
  args: {
    tripId: v.id("trips"),
    shareLink: v.string(),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.tripId, {
      isShared: true,
      shareLink: args.shareLink,
      updatedAt: Date.now(),
    });
  },
});
