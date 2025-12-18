import { v } from "convex/values";
import { action, query } from "./_generated/server";
import { api } from "./_generated/api";

// Get item details by ID and type
// This will fetch from API or return cached data
export const getItemDetails = action({
  args: {
    itemId: v.string(),
    itemType: v.union(
      v.literal("hotel"),
      v.literal("flight"),
      v.literal("attraction"),
      v.literal("restaurant"),
      v.literal("transport")
    ),
    location: v.optional(v.string()), // For weather and context
  },
  handler: async (ctx, args) => {
    try {
      let itemData: any = null;

      // Fetch based on type
      if (args.itemType === "hotel") {
        // Try to get from Amadeus API or use mock
        try {
          // For now, use mock data (can integrate real API later)
          const mockHotels = await ctx.runAction(api.api.getMockHotels, {
            city: args.location || "Đà Nẵng",
          });
          itemData = mockHotels.find((h: any) => h.id === args.itemId) || mockHotels[0];
        } catch (error) {
          console.error("Error fetching hotel:", error);
          // Fallback to mock
          itemData = {
            id: args.itemId,
            name: "InterContinental Đà Nẵng",
            location: args.location || "Đà Nẵng",
            price: 2500000,
            rating: 4.5,
            image: "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800",
            description: "Khách sạn 5 sao với view biển tuyệt đẹp",
            amenities: ["WiFi", "Pool", "Spa", "Restaurant", "Bar", "Parking", "Air Conditioning"],
            checkIn: "14:00",
            checkOut: "12:00",
          };
        }
      } else if (args.itemType === "flight") {
        // Flight details (mock for now)
        itemData = {
          id: args.itemId,
          airline: "Vietnam Airlines",
          departure: "Hà Nội (HAN)",
          arrival: "Đà Nẵng (DAD)",
          departureTime: "08:00",
          arrivalTime: "10:30",
          price: 2500000,
          duration: "2h 30m",
          stops: 0,
          rating: 4.3,
        };
      } else if (args.itemType === "attraction") {
        // Use unifiedSearch with SerpAPI (consistent with search results)
        try {
          const searchResult = await ctx.runAction(api.api.unifiedSearch, {
            query: args.location || "Đà Nẵng",
            filters: {},
            limit: 20, // Get more results to find the matching item
          });
          const attractions = (searchResult.results || []).filter((r: any) => r.type === "attraction");
          itemData = attractions.find((a: any) => String(a.id) === String(args.itemId)) || attractions[0];
          
          // If not found, use mock as fallback
          if (!itemData) {
            const mockAttractions = await ctx.runAction(api.api.getMockAttractions, {
              city: args.location || "Đà Nẵng",
            });
            itemData = mockAttractions.find((a: any) => a.id === args.itemId) || mockAttractions[0] || {
              id: args.itemId,
              name: "Bà Nà Hills",
              location: args.location || "Đà Nẵng",
              price: 200000, // Estimate price for attractions
              rating: 4.8,
              image: "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800",
              description: "Khu du lịch trên núi với cầu Vàng nổi tiếng",
              category: "attraction",
              duration: "4-6 giờ",
              openingHours: "07:00 - 22:00",
            };
          }
        } catch (error) {
          console.error("Error fetching attraction:", error);
          // Fallback to mock data
          try {
            const mockAttractions = await ctx.runAction(api.api.getMockAttractions, {
              city: args.location || "Đà Nẵng",
            });
            itemData = mockAttractions.find((a: any) => a.id === args.itemId) || mockAttractions[0] || {
              id: args.itemId,
              name: "Bà Nà Hills",
              location: args.location || "Đà Nẵng",
              price: 0,
              rating: 4.8,
              image: "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800",
              description: "Khu du lịch trên núi với cầu Vàng nổi tiếng",
              category: "attraction",
              duration: "4-6 giờ",
              openingHours: "07:00 - 22:00",
            };
          } catch (mockError) {
            itemData = {
              id: args.itemId,
              name: "Bà Nà Hills",
              location: args.location || "Đà Nẵng",
              price: 0,
              rating: 4.8,
              image: "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800",
              description: "Khu du lịch trên núi với cầu Vàng nổi tiếng",
              category: "attraction",
              duration: "4-6 giờ",
              openingHours: "07:00 - 22:00",
            };
          }
        }
      } else if (args.itemType === "restaurant") {
        // Try to get from Foursquare API or use mock
        try {
          const restaurantsResult = await ctx.runAction(api.api.searchRestaurants, {
            location: args.location || "Đà Nẵng",
          });
          const restaurants = restaurantsResult.results || [];
          itemData = restaurants.find((r: any) => r.id === args.itemId) || restaurants[0];
          
          // If not found, try to get details by searching again or use mock
          if (!itemData) {
            const mockRestaurants = await ctx.runAction(api.api.getMockRestaurants, {
              city: args.location || "Đà Nẵng",
            });
            itemData = mockRestaurants.find((r: any) => r.id === args.itemId) || mockRestaurants[0];
          }
        } catch (error) {
          console.error("Error fetching restaurant:", error);
          // Fallback to mock data
          try {
            const mockRestaurants = await ctx.runAction(api.api.getMockRestaurants, {
              city: args.location || "Đà Nẵng",
            });
            itemData = mockRestaurants.find((r: any) => r.id === args.itemId) || mockRestaurants[0];
          } catch (mockError) {
            itemData = {
              id: args.itemId,
              name: "Nhà hàng Hải Sản Mỹ Khê",
              location: args.location || "Đà Nẵng",
              price: 500000,
              rating: 4.3,
              image: "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800",
              description: "Hải sản tươi ngon với view biển",
              category: "seafood",
              cuisine: "Hải sản",
              openingHours: "10:00 - 22:00",
            };
          }
        }
      } else {
        // Transport or other types
        itemData = {
          id: args.itemId,
          name: `${args.itemType} Service`,
          location: args.location || "N/A",
          price: 500000,
          rating: 4.0,
          image: "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800",
          description: `Dịch vụ ${args.itemType}`,
        };
      }

      // Ensure price is always > 0
      if (itemData && (!itemData.price || itemData.price === 0)) {
        const itemType = args.itemType;
        const rating = itemData.rating || 0;
        
        if (itemType === 'hotel') {
          if (rating >= 4.5) {
            itemData.price = 5000000;
          } else if (rating >= 4.0) {
            itemData.price = 3000000;
          } else if (rating >= 3.5) {
            itemData.price = 1500000;
          } else {
            itemData.price = 1000000;
          }
        } else if (itemType === 'restaurant') {
          if (rating >= 4.5) {
            itemData.price = 500000;
          } else if (rating >= 4.0) {
            itemData.price = 300000;
          } else {
            itemData.price = 200000;
          }
        } else if (itemType === 'attraction') {
          itemData.price = 200000;
        } else if (itemType === 'flight') {
          itemData.price = 2500000;
        } else {
          itemData.price = 200000;
        }
        
        console.log(`[getItemDetails] 💰 Estimated price for ${itemData.name} (${itemType}): ${itemData.price} VND`);
      }

      return itemData;
    } catch (error) {
      console.error("Error getting item details:", error);
      throw new Error("Failed to fetch item details");
    }
  },
});

// Get weather for item location
export const getItemWeather = action({
  args: {
    location: v.string(),
  },
  handler: async (ctx, args) => {
    try {
      // Try to get real weather data
      try {
        const weatherData = await ctx.runAction(api.api.getWeather, {
          city: args.location,
          date: new Date().toISOString(),
        });

        // Transform OpenWeatherMap response to our format
        if (weatherData && weatherData.main) {
          return {
            temperature: Math.round(weatherData.main.temp),
            description: weatherData.weather[0]?.description || "N/A",
            humidity: weatherData.main.humidity,
            windSpeed: weatherData.wind?.speed || 0,
            icon: weatherData.weather[0]?.icon || "01d",
            city: weatherData.name,
          };
        }
      } catch (error) {
        console.error("Error fetching weather:", error);
        // Fallback to mock weather
      }

      // Mock weather data as fallback
      return {
        temperature: 28,
        description: "Nắng đẹp",
        humidity: 75,
        windSpeed: 15,
        icon: "01d",
        city: args.location,
      };
    } catch (error) {
      console.error("Error getting weather:", error);
      return null;
    }
  },
});

// Get reviews for item (mock for now, can integrate TripAdvisor later)
export const getItemReviews = query({
  args: {
    itemId: v.string(),
    itemType: v.union(
      v.literal("hotel"),
      v.literal("flight"),
      v.literal("attraction"),
      v.literal("restaurant"),
      v.literal("transport")
    ),
  },
  handler: async (ctx, args) => {
    // Mock reviews - in real app, this would come from database or TripAdvisor API
    return [
      {
        id: "1",
        userName: "Nguyễn Văn A",
        rating: 5,
        date: "2 tuần trước",
        comment: "Tuyệt vời! Dịch vụ tốt, giá cả hợp lý. Sẽ quay lại!",
        helpful: 12,
      },
      {
        id: "2",
        userName: "Trần Thị B",
        rating: 4,
        date: "1 tháng trước",
        comment: "Khá tốt, nhưng có một số điểm cần cải thiện.",
        helpful: 8,
      },
      {
        id: "3",
        userName: "Lê Văn C",
        rating: 5,
        date: "3 tuần trước",
        comment: "Trải nghiệm tuyệt vời! Đáng giá từng đồng.",
        helpful: 15,
      },
    ];
  },
});

