import { v } from "convex/values";
import { api } from "./_generated/api";
import { action } from "./_generated/server";

// Helper function to map city names to Amadeus city codes
function getCityCode(cityName: string): string | null {
  const cityCodeMap: Record<string, string> = {
    "hà nội": "HAN",
    "hanoi": "HAN",
    "hồ chí minh": "SGN",
    "ho chi minh": "SGN",
    "sài gòn": "SGN",
    "saigon": "SGN",
    "đà nẵng": "DAD",
    "da nang": "DAD",
    "danang": "DAD",
    "nha trang": "CXR",
    "nhatrang": "CXR",
    "phú quốc": "PQC",
    "phu quoc": "PQC",
    "hạ long": "VDO",
    "ha long": "VDO",
    "halong": "VDO",
    "hội an": "DAD",
    "hoi an": "DAD",
    "hoian": "DAD",
    "huế": "HUI",
    "hue": "HUI",
    "đà lạt": "DLI",
    "da lat": "DLI",
    "dalat": "DLI",
    "cần thơ": "VCA",
    "can tho": "VCA",
    "cantho": "VCA",
    "sapa": "HAN", // Sapa uses Hanoi airport
    "sapa": "HAN",
  };
  
  const normalizedName = cityName.toLowerCase().trim();
  return cityCodeMap[normalizedName] || null;
}

// Amadeus API integration for hotels and flights
export const searchHotels = action({
  args: {
    cityCode: v.optional(v.string()), // Can be city code or city name
    cityName: v.optional(v.string()), // Alternative: city name
    checkInDate: v.optional(v.string()),
    checkOutDate: v.optional(v.string()),
    adults: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const AMADEUS_API_KEY = process.env.AMADEUS_API_KEY;
    const AMADEUS_API_SECRET = process.env.AMADEUS_API_SECRET;

    // Determine city code
    let cityCode = args.cityCode;
    if (!cityCode && args.cityName) {
      cityCode = getCityCode(args.cityName);
    }
    
    if (!cityCode) {
      console.warn("No city code found, falling back to mock data");
      return await ctx.runAction(api.api.getMockHotels, {
        city: args.cityName || "Đà Nẵng",
      });
    }

    if (!AMADEUS_API_KEY || !AMADEUS_API_SECRET) {
      console.warn("Amadeus API credentials not configured, using mock data");
      return await ctx.runAction(api.api.getMockHotels, {
        city: args.cityName || "Đà Nẵng",
      });
    }

    try {
      // Get access token
      const tokenResponse = await fetch("https://test.api.amadeus.com/v1/security/oauth2/token", {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          grant_type: "client_credentials",
          client_id: AMADEUS_API_KEY,
          client_secret: AMADEUS_API_SECRET,
        }),
      });

      if (!tokenResponse.ok) {
        throw new Error(`Failed to get Amadeus token: ${tokenResponse.status}`);
      }

      const tokenData = await tokenResponse.json();
      const accessToken = tokenData.access_token;

      if (!accessToken) {
        throw new Error("No access token received from Amadeus");
      }

      // Search hotels by city code
      const hotelsResponse = await fetch(
        `https://test.api.amadeus.com/v1/reference-data/locations/hotels/by-city?cityCode=${cityCode}`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      if (!hotelsResponse.ok) {
        const errorText = await hotelsResponse.text();
        console.error(`Amadeus hotels API error ${hotelsResponse.status}:`, errorText);
        throw new Error(`Amadeus API error: ${hotelsResponse.status}`);
      }

      const hotelsData = await hotelsResponse.json();
      
      // Transform Amadeus response to our format
      if (hotelsData.data && Array.isArray(hotelsData.data)) {
        const transformedHotels = hotelsData.data.map((hotel: any, index: number) => ({
          id: hotel.hotelId || `amadeus-${index}`,
          name: hotel.name || hotel.hotelName || "Hotel",
          location: hotel.address?.cityName || args.cityName || cityCode,
          address: hotel.address?.lines?.[0] || hotel.address?.cityName || "",
          price: 0, // Amadeus reference API doesn't provide prices
          rating: 0, // Amadeus reference API doesn't provide ratings
          image: "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=400",
          description: hotel.description?.text || hotel.name || "Khách sạn",
          category: hotel.category || "hotel",
          tags: hotel.tags || [],
          amenities: [], // Would need hotel details API for amenities
          checkIn: "14:00",
          checkOut: "12:00",
          coordinates: hotel.geoCode ? {
            lat: hotel.geoCode.latitude || 0,
            lng: hotel.geoCode.longitude || 0,
          } : undefined,
        }));
        
        console.log(`Amadeus returned ${transformedHotels.length} hotels for ${cityCode}`);
        return transformedHotels;
      }
      
      // If no data, return empty array
      console.warn("Amadeus returned no hotel data");
      return [];
    } catch (error: any) {
      console.error("Amadeus API error:", error.message || error);
      // Fallback to mock data on error
      console.log("Falling back to mock hotels");
      return await ctx.runAction(api.api.getMockHotels, {
        city: args.cityName || "Đà Nẵng",
      });
    }
  },
});

export const searchFlights = action({
  args: {
    origin: v.string(),
    destination: v.string(),
    departureDate: v.string(),
    adults: v.number(),
  },
  handler: async (ctx, args) => {
    const AMADEUS_API_KEY = process.env.AMADEUS_API_KEY;
    const AMADEUS_API_SECRET = process.env.AMADEUS_API_SECRET;

    if (!AMADEUS_API_KEY || !AMADEUS_API_SECRET) {
      throw new Error("Amadeus API credentials not configured");
    }

    try {
      // Get access token
      const tokenResponse = await fetch("https://test.api.amadeus.com/v1/security/oauth2/token", {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          grant_type: "client_credentials",
          client_id: AMADEUS_API_KEY,
          client_secret: AMADEUS_API_SECRET,
        }),
      });

      const tokenData = await tokenResponse.json();
      const accessToken = tokenData.access_token;

      // Search flights
      const flightsResponse = await fetch(
        `https://test.api.amadeus.com/v2/shopping/flight-offers?originLocationCode=${args.origin}&destinationLocationCode=${args.destination}&departureDate=${args.departureDate}&adults=${args.adults}`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      const flightsData = await flightsResponse.json();
      return flightsData;
    } catch (error) {
      console.error("Amadeus API error:", error);
      throw new Error("Failed to fetch flight data");
    }
  },
});

// Foursquare Places API integration for attractions and restaurants
// Free tier: 1,000 requests/day, no credit card required

// Helper function to search Foursquare places
async function searchFoursquarePlaces(
  location: string,
  categoryId: string,
  apiKey: string,
  limit: number = 50 // Increased limit to get more results
) {
  // Foursquare API v3 requires Authorization header with API key
  // Try different formats: Bearer, fsq3 prefix, or direct
  console.log('Foursquare API key (first 15 chars):', apiKey.substring(0, 15) + '...');
  
  // Try formats in order: Bearer, direct, fsq3 prefix
  const formats = [
    `Bearer ${apiKey}`,           // Format 1: Bearer token
    apiKey,                       // Format 2: Direct key
    `fsq3${apiKey}`,              // Format 3: With fsq3 prefix
  ];
  
  let response: Response | null = null;
  let lastError: string = '';
  
  for (const authHeader of formats) {
    try {
      // Use higher limit to get more results (max 50 for free tier)
      response = await fetch(
        `https://api.foursquare.com/v3/places/search?query=${encodeURIComponent(location)}&categories=${categoryId}&limit=${limit}`,
        {
          headers: {
            "Accept": "application/json",
            "Authorization": authHeader,
          },
        }
      );
      
      if (response.ok) {
        console.log(`✅ Foursquare API success with format: ${authHeader.substring(0, 20)}... (limit: ${limit})`);
        break;
      }
      
      if (response.status !== 401) {
        // If not 401, don't try other formats
        break;
      }
      
      const errorText = await response.text();
      lastError = errorText;
      console.log(`❌ Format failed (401): ${authHeader.substring(0, 20)}...`);
    } catch (error: any) {
      lastError = error.message;
      console.log(`❌ Format error: ${authHeader.substring(0, 20)}...`);
    }
  }
  
  if (!response) {
    throw new Error('Failed to make Foursquare API request');
  }

  if (!response.ok) {
    const errorText = await response.text();
    console.error(`Foursquare API error ${response.status}:`, errorText);
    console.error('Tried all formats, all failed. Please check API key in Foursquare Developer Portal.');
    throw new Error(`Foursquare API error: ${response.status} - ${errorText}`);
  }

  const data = await response.json();
  console.log(`Foursquare returned ${data.results?.length || 0} results for ${location}`);
  return data;
}

// Search attractions using Foursquare API
export const searchAttractions = action({
  args: {
    location: v.string(),
    category: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const FOURSQUARE_API_KEY = process.env.FOURSQUARE_API_KEY;

    if (!FOURSQUARE_API_KEY) {
      // Fallback to mock data if API key not configured
      console.warn("Foursquare API key not configured, using mock data");
      return await ctx.runAction(api.api.getMockAttractions, {
        city: args.location,
      });
    }

    try {
      // Foursquare Places API - Search for tourist attractions
      // Category 16000 = Tourist Attractions
      // Using limit=50 to get maximum results from free tier
      console.log(`Searching Foursquare for attractions: ${args.location}`);
      const data = await searchFoursquarePlaces(
        args.location,
        '16000',
        FOURSQUARE_API_KEY,
        50 // Get maximum results (free tier limit)
      );
      
      console.log(`Foursquare returned ${data.results?.length || 0} results`);
      
      // Transform Foursquare response to match our format
      const transformedResults = data.results?.map((place: any) => ({
        id: place.fsq_id,
        name: place.name,
        location: place.location?.formatted_address || args.location,
        coordinates: {
          lat: place.geocodes?.main?.latitude || 0,
          lng: place.geocodes?.main?.longitude || 0,
        },
        category: place.categories?.[0]?.name || 'attraction',
        description: place.description || place.categories?.[0]?.name || '',
        rating: 0, // Foursquare free tier doesn't include ratings
        price: 0, // Price not available in free tier
        image: place.photos?.[0]?.prefix 
          ? `${place.photos[0].prefix}300x300${place.photos[0].suffix}`
          : 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400',
        duration: "2-4 giờ", // Default duration
        openingHours: place.hours?.display || "N/A",
      })) || [];

      return {
        results: transformedResults,
        total: transformedResults.length,
      };
    } catch (error: any) {
      console.error("Foursquare API error:", error.message || error);
      // If API key is invalid (401), fallback to mock data
      if (error.message?.includes('401') || error.message?.includes('Invalid request token')) {
        console.warn("Foursquare API key appears to be invalid, using mock data");
        return await ctx.runAction(api.api.getMockAttractions, {
          city: args.location,
        });
      }
      // Fallback to mock data on other errors
      try {
        return await ctx.runAction(api.api.getMockAttractions, {
          city: args.location,
        });
      } catch (fallbackError) {
        throw new Error("Failed to fetch attraction data");
      }
    }
  },
});

// Search restaurants using Foursquare API
export const searchRestaurants = action({
  args: {
    location: v.string(),
  },
  handler: async (ctx, args) => {
    const FOURSQUARE_API_KEY = process.env.FOURSQUARE_API_KEY;

    if (!FOURSQUARE_API_KEY) {
      // Fallback to mock data if API key not configured
      console.warn("Foursquare API key not configured, using mock data");
      return await ctx.runAction(api.api.getMockRestaurants, {
        city: args.location,
      });
    }

    try {
      // Foursquare Places API - Search for restaurants
      // Category 13000 = Restaurants
      // Using limit=50 to get maximum results from free tier
      console.log(`Searching Foursquare for restaurants: ${args.location}`);
      const data = await searchFoursquarePlaces(
        args.location,
        '13000',
        FOURSQUARE_API_KEY,
        50 // Get maximum results (free tier limit)
      );
      
      // Transform Foursquare response to match our format
      const transformedResults = data.results?.map((place: any) => ({
        id: place.fsq_id,
        name: place.name,
        location: place.location?.formatted_address || args.location,
        coordinates: {
          lat: place.geocodes?.main?.latitude || 0,
          lng: place.geocodes?.main?.longitude || 0,
        },
        category: place.categories?.[0]?.name || 'restaurant',
        cuisine: place.categories?.[0]?.name || 'International',
        description: place.description || place.categories?.[0]?.name || '',
        rating: 0, // Foursquare free tier doesn't include ratings
        price: 0, // Price not available in free tier
        image: place.photos?.[0]?.prefix 
          ? `${place.photos[0].prefix}300x300${place.photos[0].suffix}`
          : 'https://images.unsplash.com/photo-1559339352-11d035aa65de?w=400',
        openingHours: place.hours?.display || "N/A",
      })) || [];

      return {
        results: transformedResults,
        total: transformedResults.length,
      };
    } catch (error) {
      console.error("Foursquare API error:", error);
      // Fallback to mock data on error
      try {
        return await ctx.runAction(api.api.getMockRestaurants, {
          city: args.location,
        });
      } catch (fallbackError) {
        throw new Error("Failed to fetch restaurant data");
      }
    }
  },
});

// OpenWeatherMap API for weather data
export const getWeather = action({
  args: {
    city: v.string(),
    date: v.string(),
  },
  handler: async (ctx, args) => {
    const OPENWEATHER_API_KEY = process.env.OPENWEATHER_API_KEY;

    if (!OPENWEATHER_API_KEY) {
      throw new Error("OpenWeather API key not configured");
    }

    try {
      const response = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(args.city)}&appid=${OPENWEATHER_API_KEY}&units=metric&lang=vi`
      );

      const data = await response.json();
      return data;
    } catch (error) {
      console.error("OpenWeather API error:", error);
      throw new Error("Failed to fetch weather data");
    }
  },
});

// Mock data for development (when APIs are not available)
export const getMockHotels = action({
  args: {
    city: v.string(),
  },
  handler: async (ctx, args) => {
    const mockHotels = [
      {
        id: "1",
        name: "InterContinental Đà Nẵng",
        location: "Đà Nẵng",
        price: 2500000,
        rating: 4.5,
        image: "https://example.com/hotel1.jpg",
        description: "Khách sạn 5 sao với view biển tuyệt đẹp",
        category: "beach",
        tags: ["beach", "luxury"],
        amenities: ["WiFi", "Pool", "Spa", "Restaurant"],
        checkIn: "14:00",
        checkOut: "12:00",
      },
      {
        id: "2",
        name: "Novotel Đà Nẵng",
        location: "Đà Nẵng",
        price: 1800000,
        rating: 4.3,
        image: "https://example.com/hotel2.jpg",
        description: "Khách sạn 4 sao gần trung tâm thành phố",
        category: "city",
        tags: ["city", "urban"],
        amenities: ["WiFi", "Pool", "Gym", "Restaurant"],
        checkIn: "14:00",
        checkOut: "12:00",
      },
      {
        id: "3",
        name: "Hyatt Regency Đà Nẵng",
        location: "Đà Nẵng",
        price: 3200000,
        rating: 4.7,
        image: "https://example.com/hotel3.jpg",
        description: "Khách sạn 5 sao sang trọng với dịch vụ cao cấp",
        category: "luxury",
        tags: ["city", "luxury"],
        amenities: ["WiFi", "Pool", "Spa", "Gym", "Restaurant", "Bar"],
        checkIn: "15:00",
        checkOut: "11:00",
      },
    ];

    return mockHotels.filter(hotel => 
      hotel.location.toLowerCase().includes(args.city.toLowerCase())
    );
  },
});

export const getMockAttractions = action({
  args: {
    city: v.string(),
  },
  handler: async (ctx, args) => {
    const mockAttractions = [
      {
        id: "1",
        name: "Bà Nà Hills",
        location: "Đà Nẵng",
        price: 800000,
        rating: 4.8,
        image: "https://example.com/banahills.jpg",
        description: "Khu du lịch trên núi với cầu Vàng nổi tiếng",
        category: "attraction",
        tags: ["adventure", "nature", "city"],
        duration: "4-6 giờ",
        openingHours: "07:00 - 22:00",
      },
      {
        id: "2",
        name: "Chùa Linh Ứng",
        location: "Đà Nẵng",
        price: 0,
        rating: 4.4,
        image: "https://example.com/chualinhung.jpg",
        description: "Chùa cổ với tượng Phật Quan Âm cao nhất Việt Nam",
        category: "temple",
        tags: ["culture", "historical"],
        duration: "1-2 giờ",
        openingHours: "06:00 - 18:00",
      },
      {
        id: "3",
        name: "Bãi biển Mỹ Khê",
        location: "Đà Nẵng",
        price: 0,
        rating: 4.6,
        image: "https://example.com/mykhebeach.jpg",
        description: "Bãi biển đẹp nhất thế giới với cát trắng mịn",
        category: "beach",
        tags: ["beach", "nature"],
        duration: "2-4 giờ",
        openingHours: "24/7",
      },
    ];

    return mockAttractions.filter(attraction => 
      attraction.location.toLowerCase().includes(args.city.toLowerCase())
    );
  },
});

export const getMockRestaurants = action({
  args: {
    city: v.string(),
  },
  handler: async (ctx, args) => {
    const mockRestaurants = [
      {
        id: "1",
        name: "Nhà hàng Hải Sản Mỹ Khê",
        location: "Đà Nẵng",
        price: 500000,
        rating: 4.3,
        image: "https://example.com/seafood.jpg",
        description: "Hải sản tươi ngon với view biển",
        category: "seafood",
        tags: ["food", "beach"],
        cuisine: "Hải sản",
        openingHours: "10:00 - 22:00",
      },
      {
        id: "2",
        name: "Quán Bún Bò Huế",
        location: "Đà Nẵng",
        price: 80000,
        rating: 4.5,
        image: "https://example.com/bunbo.jpg",
        description: "Bún bò Huế đặc sản miền Trung",
        category: "vietnamese",
        tags: ["food", "culture"],
        cuisine: "Việt Nam",
        openingHours: "06:00 - 14:00",
      },
      {
        id: "3",
        name: "Nhà hàng Sky36",
        location: "Đà Nẵng",
        price: 1200000,
        rating: 4.7,
        image: "https://example.com/sky36.jpg",
        description: "Nhà hàng trên cao với view toàn thành phố",
        category: "fine-dining",
        tags: ["food", "city"],
        cuisine: "Quốc tế",
        openingHours: "18:00 - 23:00",
      },
    ];

    return mockRestaurants.filter(restaurant => 
      restaurant.location.toLowerCase().includes(args.city.toLowerCase())
    );
  },
});

// Unified Search Action - Main search flow with cache
// This is the main entry point for search functionality
export const unifiedSearch = action({
  args: {
    query: v.string(),
    filters: v.optional(v.object({
      budget: v.optional(v.number()),
      duration: v.optional(v.number()),
      interests: v.optional(v.array(v.string())),
      destination: v.optional(v.string()),
    })),
  },
  handler: async (ctx, args) => {
    const filters = args.filters || {
      budget: undefined,
      duration: undefined,
      interests: undefined,
      destination: undefined,
    };

    // If query is empty but has interests, use a default query for category-based search
    // This allows searching by category/filter only
    let searchQuery = args.query.trim();
    
    // If no query but has filters, use default location
    if (!searchQuery && filters.interests && filters.interests.length > 0) {
      searchQuery = "Việt Nam";
      console.log("No query provided but has filters, using default location:", searchQuery);
    }

    // Must have either query or filters to search
    if (!searchQuery && (!filters.interests || filters.interests.length === 0)) {
      console.log("No query and no filters, returning empty results");
      return {
        results: [],
        fromCache: false,
      };
    }
    
    console.log("Unified search called with:", {
      query: searchQuery,
      hasFilters: filters.interests && filters.interests.length > 0,
      filters: filters
    });

    // Step 1: Check cache
    const cacheResult = await ctx.runQuery(api.searchCache.getCachedSearch, {
      query: searchQuery,
      filters,
    });

    if (cacheResult.cached && cacheResult.results) {
      console.log("Cache hit for query:", searchQuery);
      return {
        results: cacheResult.results,
        fromCache: true,
      };
    }

    console.log("Cache miss for query:", searchQuery, "- Fetching from APIs");

      // Step 2: Cache miss - Call all APIs in parallel
      const allResults: any[] = [];

      try {
        // Search hotels (Amadeus API or mock)
        try {
          console.log(`Searching hotels for: ${searchQuery}`);
          // Try to get real hotels from Amadeus API
          const hotels = await ctx.runAction(api.api.searchHotels, {
            cityName: searchQuery,
            // Optional: can add dates if needed
            // checkInDate: new Date().toISOString().split('T')[0],
            // checkOutDate: new Date(Date.now() + 86400000).toISOString().split('T')[0], // +1 day
            // adults: 2,
          });
          
          hotels.forEach((hotel: any) => {
            allResults.push({
              id: hotel.id,
              name: hotel.name,
              type: "hotel",
              location: hotel.location,
              price: hotel.price || 0,
              rating: hotel.rating || 0,
              image: hotel.image || "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=400",
              description: hotel.description || "",
              category: hotel.category || "hotel",
              tags: hotel.tags || [],
              address: hotel.address,
              coordinates: hotel.coordinates,
            });
          });
          console.log(`Added ${hotels.length} hotels from Amadeus API`);
        } catch (error: any) {
          console.error("Error searching hotels:", error.message || error);
          // Continue with other APIs even if hotels fail
        }

        // Search flights (Amadeus API or mock)
        // Note: Flights require origin/destination, so we'll skip for general search
        // In a real implementation, you might want to search flights separately

        // Search attractions (Foursquare API or mock)
        try {
          const attractionsResult = await ctx.runAction(api.api.searchAttractions, {
            location: searchQuery,
          });
          const attractions = attractionsResult.results || [];
          attractions.forEach((attraction: any) => {
            // Infer tags from category and description
            const category = (attraction.category || "").toLowerCase();
            const description = (attraction.description || "").toLowerCase();
            const inferredTags: string[] = [];
            
            if (category.includes("beach") || description.includes("biển") || description.includes("beach")) {
              inferredTags.push("beach", "nature");
            }
            if (category.includes("temple") || category.includes("museum") || description.includes("chùa") || description.includes("temple")) {
              inferredTags.push("culture");
            }
            if (category.includes("adventure") || description.includes("phiêu lưu") || description.includes("adventure")) {
              inferredTags.push("adventure");
            }
            if (category.includes("park") || category.includes("garden") || description.includes("park") || description.includes("thiên nhiên")) {
              inferredTags.push("nature");
            }
            if (category.includes("city") || description.includes("thành phố")) {
              inferredTags.push("city");
            }
            
            allResults.push({
              id: attraction.id,
              name: attraction.name,
              type: "attraction",
              location: attraction.location,
              price: attraction.price || 0,
              rating: attraction.rating || 0,
              image: attraction.image || "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400",
              description: attraction.description || "",
              category: attraction.category || "attraction", // Add category
              tags: attraction.tags || inferredTags, // Use provided tags or inferred tags
            });
          });
        } catch (error) {
          console.error("Error searching attractions:", error);
        }

        // Search restaurants (Foursquare API or mock)
        try {
          const restaurantsResult = await ctx.runAction(api.api.searchRestaurants, {
            location: searchQuery,
          });
          const restaurants = restaurantsResult.results || [];
          restaurants.forEach((restaurant: any) => {
            // All restaurants should match "food" interest
            const inferredTags = ["food"];
            const category = (restaurant.category || "").toLowerCase();
            const description = (restaurant.description || "").toLowerCase();
            
            if (category.includes("seafood") || description.includes("hải sản") || description.includes("seafood")) {
              inferredTags.push("beach");
            }
            if (category.includes("vietnamese") || description.includes("việt nam")) {
              inferredTags.push("culture");
            }
            if (description.includes("thành phố") || description.includes("city")) {
              inferredTags.push("city");
            }
            
            allResults.push({
              id: restaurant.id,
              name: restaurant.name,
              type: "restaurant",
              location: restaurant.location,
              price: restaurant.price || 0,
              rating: restaurant.rating || 0,
              image: restaurant.image || "https://images.unsplash.com/photo-1559339352-11d035aa65de?w=400",
              description: restaurant.description || "",
              category: restaurant.category || "restaurant", // Add category
              tags: restaurant.tags || inferredTags, // Use provided tags or inferred tags
            });
          });
        } catch (error) {
          console.error("Error searching restaurants:", error);
        }

        // Step 2.5: Filter results based on interests/category
        let filteredResults = allResults;
        
        console.log(`Total results before filtering: ${allResults.length}`);
        console.log(`Filters applied:`, filters);
        
        if (filters.interests && filters.interests.length > 0) {
          console.log(`Filtering by interests:`, filters.interests);
          // Map interests to categories/tags
          const interestCategoryMap: Record<string, string[]> = {
            beach: ["beach", "seaside", "coastal", "ocean"],
            culture: ["temple", "museum", "cultural", "historical", "heritage"],
            adventure: ["adventure", "hiking", "climbing", "outdoor", "extreme"],
            food: ["restaurant", "food", "cuisine", "dining", "seafood", "vietnamese"],
            nature: ["nature", "park", "garden", "forest", "mountain", "wildlife"],
            city: ["city", "urban", "downtown", "metropolitan"],
          };

          filteredResults = allResults.filter((item: any) => {
            // Check if item matches any selected interest
            return filters.interests!.some((interest: string) => {
              const categories = interestCategoryMap[interest] || [];
              const itemCategory = (item.category || "").toLowerCase();
              const itemTags = (item.tags || []);
              const description = (item.description || "").toLowerCase();
              const itemType = (item.type || "").toLowerCase();
              
              // Special handling for "food" - match all restaurants
              if (interest === "food" && itemType === "restaurant") {
                return true;
              }
              
              // Check category exact or partial match
              if (itemCategory && categories.some(cat => {
                const catLower = cat.toLowerCase();
                return itemCategory === catLower || 
                       itemCategory.includes(catLower) || 
                       catLower.includes(itemCategory);
              })) {
                return true;
              }
              
              // Check tags match
              if (Array.isArray(itemTags) && itemTags.length > 0) {
                const tagsMatch = itemTags.some((tag: string) => {
                  const tagLower = (tag || "").toLowerCase();
                  return categories.some(cat => {
                    const catLower = cat.toLowerCase();
                    return tagLower === catLower || 
                           tagLower.includes(catLower) || 
                           catLower.includes(tagLower);
                  });
                });
                if (tagsMatch) {
                  return true;
                }
              }
              
              // Check description match for specific interests
              if (interest === "beach" && (
                description.includes("biển") || 
                description.includes("beach") || 
                description.includes("seaside") ||
                description.includes("coastal") ||
                itemCategory.includes("beach")
              )) {
                return true;
              }
              
              if (interest === "culture" && (
                description.includes("chùa") || 
                description.includes("temple") || 
                description.includes("văn hóa") || 
                description.includes("cultural") ||
                description.includes("historical") ||
                itemCategory.includes("temple") ||
                itemCategory.includes("museum")
              )) {
                return true;
              }
              
              if (interest === "adventure" && (
                description.includes("phiêu lưu") || 
                description.includes("adventure") || 
                description.includes("hiking") ||
                description.includes("climbing") ||
                itemCategory.includes("adventure")
              )) {
                return true;
              }
              
              if (interest === "nature" && (
                description.includes("thiên nhiên") || 
                description.includes("nature") || 
                description.includes("park") ||
                description.includes("garden") ||
                itemCategory.includes("nature") ||
                itemCategory.includes("park")
              )) {
                return true;
              }
              
              if (interest === "city" && (
                description.includes("thành phố") ||
                description.includes("city") ||
                description.includes("urban") ||
                itemCategory.includes("city") ||
                itemCategory.includes("urban")
              )) {
                return true;
              }
              
              return false;
            });
          });
          
          console.log(`Filtered ${allResults.length} results to ${filteredResults.length} based on interests:`, filters.interests);
        }

        // Filter by budget if specified
        if (filters.budget !== undefined && filters.budget > 0) {
          filteredResults = filteredResults.filter((item: any) => {
            return item.price <= filters.budget!;
          });
        }

      // Weather is fetched separately in item details, not in search results
      // But we could include weather summary if needed

      // Step 3: Save to cache (save filtered results)
      if (filteredResults.length > 0) {
        try {
          await ctx.runMutation(api.searchCache.saveSearchCache, {
            query: searchQuery,
            filters,
            results: filteredResults,
          });
          console.log("Saved search results to cache");
        } catch (error) {
          console.error("Error saving to cache:", error);
          // Don't fail the search if cache save fails
        }
      }

      return {
        results: filteredResults,
        fromCache: false,
      };
    } catch (error) {
      console.error("Error in unified search:", error);
      throw new Error("Failed to perform search");
    }
  },
});
