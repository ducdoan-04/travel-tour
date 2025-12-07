import { v } from "convex/values";
import { action } from "./_generated/server";
import { api } from "./_generated/api";

// Amadeus API integration for hotels and flights
export const searchHotels = action({
  args: {
    cityCode: v.string(),
    checkInDate: v.string(),
    checkOutDate: v.string(),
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

      // Search hotels
      const hotelsResponse = await fetch(
        `https://test.api.amadeus.com/v1/reference-data/locations/hotels/by-city?cityCode=${args.cityCode}`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      const hotelsData = await hotelsResponse.json();
      return hotelsData;
    } catch (error) {
      console.error("Amadeus API error:", error);
      throw new Error("Failed to fetch hotel data");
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
  apiKey: string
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
      response = await fetch(
        `https://api.foursquare.com/v3/places/search?query=${encodeURIComponent(location)}&categories=${categoryId}&limit=20`,
        {
          headers: {
            "Accept": "application/json",
            "Authorization": authHeader,
          },
        }
      );
      
      if (response.ok) {
        console.log('✅ Foursquare API success with format:', authHeader.substring(0, 20) + '...');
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
      console.log(`Searching Foursquare for: ${args.location}`);
      const data = await searchFoursquarePlaces(
        args.location,
        '16000',
        FOURSQUARE_API_KEY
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
      const data = await searchFoursquarePlaces(
        args.location,
        '13000',
        FOURSQUARE_API_KEY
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
        cuisine: "Quốc tế",
        openingHours: "18:00 - 23:00",
      },
    ];

    return mockRestaurants.filter(restaurant => 
      restaurant.location.toLowerCase().includes(args.city.toLowerCase())
    );
  },
});
