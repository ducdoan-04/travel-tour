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

// Helper function to search places using Geoapify Places API
// Uses Circle filter (radius search) - BEST method for finding places near a location
async function searchGeoapifyPlaces(
  location: string,
  category: 'attraction' | 'restaurant',
  apiKey: string
) {
  console.log(`[Geoapify] Searching for: ${location} (${category})`);
  
  try {
    // Step 1: Geocode location to get coordinates
    const geocodeUrl = `https://api.geoapify.com/v1/geocode/search?text=${encodeURIComponent(location + ', Vietnam')}&limit=1&apiKey=${apiKey}`;
      
    const geocodeResponse = await fetch(geocodeUrl, {
        headers: { "Accept": "application/json" },
      });
      
    if (!geocodeResponse.ok) {
      const errorText = await geocodeResponse.text().catch(() => 'Unknown error');
      console.log(`[Geoapify] ⚠️ Geocoding failed: ${errorText.substring(0, 200)}`);
      throw new Error(`Geoapify Geocoding error: ${geocodeResponse.status}`);
    }
    
    const geocodeData = await geocodeResponse.json();
    
    if (!geocodeData.features || geocodeData.features.length === 0) {
      console.log(`[Geoapify] ⚠️ No geocoding results for: ${location}`);
      throw new Error('No geocoding results');
  }
  
    const feature = geocodeData.features[0];
    const lat = feature.geometry.coordinates[1];
    const lon = feature.geometry.coordinates[0];
    const placeId = feature.properties.place_id;
    
    console.log(`[Geoapify] ✅ Geocoded: lat=${lat}, lon=${lon}`);
    
    // Step 2: Search places using Circle filter (radius search) - BEST method
    const categories = category === 'restaurant' 
      ? 'catering.restaurant' 
      : 'tourism.sights';
    
    // Try multiple formats in order of preference
    const formats = [
      // Format 1: Circle filter with categories (5km radius) - BEST for nearby search
      `https://api.geoapify.com/v2/places?categories=${categories}&filter=circle:${lon},${lat},5000&limit=20&apiKey=${apiKey}`,
      // Format 2: Place filter (search in entire city) - Good fallback
      placeId ? `https://api.geoapify.com/v2/places?categories=${categories}&filter=place:${placeId}&limit=20&apiKey=${apiKey}` : null,
      // Format 3: Circle without categories (broader search)
      `https://api.geoapify.com/v2/places?filter=circle:${lon},${lat},5000&limit=20&apiKey=${apiKey}`,
    ].filter(Boolean) as string[];
    
    let response: Response | null = null;
    let lastError: string = '';
    
    for (const endpoint of formats) {
      try {
      response = await fetch(endpoint, {
          headers: { "Accept": "application/json" },
      });
      
        if (response.ok) {
          console.log(`[Geoapify] ✅ Places API success`);
          break;
        }
        
        if (response.status !== 400) {
          const errorText = await response.text().catch(() => 'Unknown error');
          lastError = `Status ${response.status}: ${errorText}`;
          console.log(`[Geoapify] ⚠️ Format failed (${response.status})`);
          break;
        }
        
      const errorText = await response.text().catch(() => 'Unknown error');
        lastError = errorText;
        console.log(`[Geoapify] ⚠️ Format failed (400), trying next...`);
      } catch (error: any) {
        lastError = error.message;
      }
    }
    
    if (!response || !response.ok) {
      const errorText = lastError || 'Unknown error';
      console.error(`[Geoapify] ❌ API error: ${errorText.substring(0, 200)}`);
      throw new Error(`Geoapify API error: ${response?.status || 'network'} - ${errorText}`);
    }

    const data = await response.json();
    console.log(`[Geoapify] ✅ Found ${data.features?.length || 0} results`);
    
    if (!data.features || data.features.length === 0) {
      return [];
    }
    
    // Filter by category if we didn't use categories in the query
    let filteredFeatures = data.features;
    if (category === 'attraction') {
      filteredFeatures = data.features.filter((f: any) => {
        const cats = f.properties.categories || [];
        return cats.some((c: string) => c.startsWith('tourism') || c.includes('attraction') || c.includes('sight'));
      });
    } else if (category === 'restaurant') {
      filteredFeatures = data.features.filter((f: any) => {
        const cats = f.properties.categories || [];
        return cats.some((c: string) => c.startsWith('catering') || c.includes('restaurant') || c.includes('food'));
      });
    }
    
    // Helper function to get image - Try Wikipedia first for attractions, fallback to curated images
    async function getPlaceImage(placeName: string, category: string, location: string): Promise<string> {
      const WIKIPEDIA_ACCESS_TOKEN = process.env.WIKIPEDIA_ACCESS_TOKEN;
      
      // Try Wikipedia for attractions (not restaurants - they usually don't have Wikipedia pages)
      if (category === 'attraction' && WIKIPEDIA_ACCESS_TOKEN) {
        try {
          // Clean place name for Wikipedia search - remove common Vietnamese prefixes
          const cleanName = placeName
            .replace(/^(Sân bay|Cảng|Chùa|Đền|Nhà thờ|Bảo tàng|Công viên|Bãi biển|Vịnh|Núi|Sông|Hồ|Đài|Tượng đài|Cung|Trung tâm|Khu|Khu vực)\s+/i, '')
            .trim();
          
          const wikiImage = await getWikipediaImage(cleanName || placeName, WIKIPEDIA_ACCESS_TOKEN);
          if (wikiImage) {
            console.log(`[getPlaceImage] ✅ Using Wikipedia image for ${placeName}`);
            return wikiImage;
          }
        } catch (error) {
          console.log(`[getPlaceImage] ⚠️ Wikipedia failed for ${placeName}, using fallback`);
        }
      }
      
      // Fallback to curated images
      const vietnamLocationImages: Record<string, string> = {
        'Đà Nẵng': 'https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=800&q=80&auto=format&fit=crop',
        'Phú Quốc': 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80&auto=format&fit=crop',
        'Hạ Long': 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=800&q=80&auto=format&fit=crop',
        'Hội An': 'https://images.unsplash.com/photo-1573843981267-be1999ff37cd?w=800&q=80&auto=format&fit=crop',
        'Sapa': 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80&auto=format&fit=crop',
        'Nha Trang': 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&q=80&auto=format&fit=crop',
      };
      
      const famousAttractions: Record<string, string> = {
        'Bà Nà Hills': 'https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=800&q=80&auto=format&fit=crop',
        'Cầu Vàng': 'https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=800&q=80&auto=format&fit=crop',
        'Chùa Linh Ứng': 'https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=800&q=80&auto=format&fit=crop',
        'Bãi biển Mỹ Khê': 'https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=800&q=80&auto=format&fit=crop',
        'Phố cổ Hội An': 'https://images.unsplash.com/photo-1573843981267-be1999ff37cd?w=800&q=80&auto=format&fit=crop',
        'Vịnh Hạ Long': 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=800&q=80&auto=format&fit=crop',
        'Vinpearl': 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&q=80&auto=format&fit=crop',
        'Núi Fansipan': 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80&auto=format&fit=crop',
      };
      
      if (famousAttractions[placeName]) {
        return famousAttractions[placeName];
      }
      
      if (vietnamLocationImages[location]) {
        return vietnamLocationImages[location];
      }
      
      return category === 'restaurant' 
        ? 'https://images.unsplash.com/photo-1559339352-11d035aa65de?w=800&q=80&auto=format&fit=crop'
        : 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80&auto=format&fit=crop';
    }
    
    // Transform Geoapify response to our format
    const results = await Promise.all(filteredFeatures.slice(0, 10).map(async (feature: any) => {
      const properties = feature.properties;
      const placeName = properties.name || 'Unnamed Place';
      
      // Get image - try Wikipedia first for attractions
      const image = await getPlaceImage(placeName, category, location);
      
      // Extract additional data from raw datasource
      const raw = properties.datasource?.raw || {};
      const description = properties.description || 
                         raw.description || 
                         properties.categories?.join(', ') || 
                  '';
      
      const phone = properties.contact?.phone || raw.phone || '';
      const website = properties.website || raw.website || '';
      const openingHours = properties.opening_hours || 
                          properties.hours || 
                          raw.opening_hours || 
                          "N/A";
      
      return {
        id: properties.place_id || properties.osm_id || feature.id || Math.random().toString(),
        name: placeName,
        location: properties.formatted || properties.address_line2 || properties.address || location,
        coordinates: {
          lat: feature.geometry?.coordinates?.[1] || properties.lat || 0,
          lng: feature.geometry?.coordinates?.[0] || properties.lon || 0,
        },
        category: category,
        description: description,
        rating: 0, // Geoapify doesn't provide ratings
        price: 0, // Price not available
        image: image,
        duration: category === 'attraction' ? "2-4 giờ" : "1-2 giờ",
        openingHours: openingHours,
        phone: phone || undefined,
        website: website || undefined,
        distance: properties.distance || undefined,
      };
    }));
    
    console.log(`[Geoapify] 📊 Processed ${results.length} places`);
    return results;
  } catch (error: any) {
    console.error('[Geoapify] ❌ Request failed:', error.message);
    throw error;
  }
}

// Helper function to search OpenStreetMap places using Nominatim API (fallback)
async function searchOpenStreetMapPlaces(
  location: string,
  category: 'attraction' | 'restaurant'
) {
  console.log(`[OpenStreetMap] Searching for: ${location} (${category})`);

  let query = location;
  if (category === 'restaurant') {
    query = `${location} vietnam restaurant`;
  } else {
    query = `attraction ${location} vietnam`;
  }

  try {
    const endpoint = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=20&addressdetails=1&extratags=1&countrycodes=vn`;
    
    const response = await fetch(endpoint, {
      headers: {
        "Accept": "application/json",
        "User-Agent": "TravelTourApp/1.0 (contact: support@traveltour.app)",
      },
    });

    if (!response.ok) {
      throw new Error(`OpenStreetMap API error: ${response.status}`);
    }

    const data = await response.json();
    console.log(`[OpenStreetMap] ✅ Found ${data.length || 0} results`);
    
    if (!data || data.length === 0) {
      return [];
    }
    
    // Helper function to get image - Try Wikipedia first for attractions, fallback to curated images
    async function getPlaceImage(placeName: string, category: string, location: string): Promise<string> {
      const WIKIPEDIA_ACCESS_TOKEN = process.env.WIKIPEDIA_ACCESS_TOKEN;
      
      // Try Wikipedia for attractions (not restaurants - they usually don't have Wikipedia pages)
      if (category === 'attraction' && WIKIPEDIA_ACCESS_TOKEN) {
        try {
          // Clean place name for Wikipedia search - remove common Vietnamese prefixes
          const cleanName = placeName
            .replace(/^(Sân bay|Cảng|Chùa|Đền|Nhà thờ|Bảo tàng|Công viên|Bãi biển|Vịnh|Núi|Sông|Hồ|Đài|Tượng đài|Cung|Trung tâm|Khu|Khu vực)\s+/i, '')
            .trim();
          
          const wikiImage = await getWikipediaImage(cleanName || placeName, WIKIPEDIA_ACCESS_TOKEN);
          if (wikiImage) {
            console.log(`[getPlaceImage] ✅ Using Wikipedia image for ${placeName}`);
            return wikiImage;
        }
      } catch (error) {
          console.log(`[getPlaceImage] ⚠️ Wikipedia failed for ${placeName}, using fallback`);
        }
      }
      
      // Fallback to curated images
      const vietnamLocationImages: Record<string, string> = {
        'Đà Nẵng': 'https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=800&q=80&auto=format&fit=crop',
        'Phú Quốc': 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80&auto=format&fit=crop',
        'Hạ Long': 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=800&q=80&auto=format&fit=crop',
        'Hội An': 'https://images.unsplash.com/photo-1573843981267-be1999ff37cd?w=800&q=80&auto=format&fit=crop',
        'Sapa': 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80&auto=format&fit=crop',
        'Nha Trang': 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&q=80&auto=format&fit=crop',
      };
      
      const famousAttractions: Record<string, string> = {
        'Bà Nà Hills': 'https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=800&q=80&auto=format&fit=crop',
        'Cầu Vàng': 'https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=800&q=80&auto=format&fit=crop',
        'Chùa Linh Ứng': 'https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=800&q=80&auto=format&fit=crop',
        'Bãi biển Mỹ Khê': 'https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=800&q=80&auto=format&fit=crop',
        'Phố cổ Hội An': 'https://images.unsplash.com/photo-1573843981267-be1999ff37cd?w=800&q=80&auto=format&fit=crop',
        'Vịnh Hạ Long': 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=800&q=80&auto=format&fit=crop',
        'Vinpearl': 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&q=80&auto=format&fit=crop',
        'Núi Fansipan': 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80&auto=format&fit=crop',
      };
        
      if (famousAttractions[placeName]) {
        return famousAttractions[placeName];
      }
      
      if (vietnamLocationImages[location]) {
        return vietnamLocationImages[location];
      }
      
      return category === 'restaurant' 
        ? 'https://images.unsplash.com/photo-1559339352-11d035aa65de?w=800&q=80&auto=format&fit=crop'
        : 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80&auto=format&fit=crop';
    }
    
    // Transform OSM response to our format
    const results = await Promise.all(data.slice(0, 10).map(async (place: any) => {
      const placeName = place.display_name || place.name || 'Unnamed Place';
      const image = await getPlaceImage(placeName, category, location);
      
      return {
        id: place.place_id?.toString() || place.osm_id?.toString() || Math.random().toString(),
        name: placeName,
        location: place.display_name || location,
        coordinates: {
          lat: parseFloat(place.lat) || 0,
          lng: parseFloat(place.lon) || 0,
        },
        category: category,
        description: place.tags?.description || place.tags?.tourism || '',
        rating: 0,
        price: 0,
        image: image,
        duration: category === 'attraction' ? "2-4 giờ" : "1-2 giờ",
        openingHours: "N/A",
      };
    }));
    
    console.log(`[OpenStreetMap] 📊 Processed ${results.length} places`);
    return results;
  } catch (error: any) {
    console.error('[OpenStreetMap] ❌ Request failed:', error.message);
    throw error;
  }
}

// Helper function to get image from Wikipedia API
async function getWikipediaImage(query: string, accessToken: string): Promise<string | null> {
  try {
    // Map Vietnamese city names to English names for Wikipedia
    const cityNameMap: Record<string, string> = {
      'Đà Nẵng': 'Da Nang',
      'Phú Quốc': 'Phu Quoc',
      'Hạ Long': 'Ha Long Bay',
      'Hội An': 'Hoi An',
      'Sapa': 'Sa Pa', // Wikipedia uses "Sa Pa" with space
      'Nha Trang': 'Nha Trang',
    };
    
    const englishName = cityNameMap[query] || query;
    
    // Try Wikipedia REST API with access token
    const wikiQueries = [englishName, query];
    
    for (const wikiQuery of wikiQueries) {
      try {
        const encodedQuery = encodeURIComponent(wikiQuery);
        const wikiUrl = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodedQuery}`;
        
        console.log(`[Wikipedia] Trying to get image for: ${wikiQuery}`);
        
        // Wikipedia REST API is public and doesn't require authentication
        // Try without Authorization first (most reliable)
        let wikiResponse = await fetch(wikiUrl, {
          headers: {
            "Accept": "application/json",
            "User-Agent": "TravelTourApp/1.0 (contact: support@traveltour.app)",
          },
        });
        
        // If that fails, try with Authorization header (for rate limits)
        if (!wikiResponse.ok && accessToken && accessToken.length > 50) {
          console.log(`[Wikipedia] Retrying with Authorization header for ${wikiQuery}`);
          wikiResponse = await fetch(wikiUrl, {
            headers: {
              "Accept": "application/json",
              "Authorization": `Bearer ${accessToken}`,
              "User-Agent": "TravelTourApp/1.0 (contact: support@traveltour.app)",
            },
          });
        }
        
        if (wikiResponse.ok) {
          const wikiData = await wikiResponse.json();
          
          // Try originalimage first (if available) - this is the full-size image
          if (wikiData.originalimage?.source) {
            const originalUrl = wikiData.originalimage.source;
            if (originalUrl.startsWith('http') && originalUrl.length > 20) {
              console.log(`[Wikipedia] ✅ Found originalimage for ${wikiQuery}: ${originalUrl.substring(0, 100)}`);
              return originalUrl;
            }
          }
          
          // Fallback to thumbnail
          if (wikiData.thumbnail?.source) {
            let imageUrl = wikiData.thumbnail.source;
            
            // Fix Wikipedia thumbnail URL
            // Format: https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/Example.jpg/300px-Example.jpg
            // We want: https://upload.wikimedia.org/wikipedia/commons/a/ab/Example.jpg
            if (imageUrl.includes('/thumb/')) {
              const parts = imageUrl.split('/thumb/');
              if (parts.length === 2) {
                const basePath = parts[0];
                const thumbPath = parts[1];
                const pathParts = thumbPath.split('/');
                if (pathParts.length > 1) {
                  pathParts.pop(); // Remove size suffix
                  const filePath = pathParts.join('/');
                  imageUrl = `${basePath}/${filePath}`;
                }
              }
            }
            
            if (imageUrl.startsWith('http') && imageUrl.length > 20 && !imageUrl.includes('/thumb/')) {
              console.log(`[Wikipedia] ✅ Found thumbnail image for ${wikiQuery}`);
              return imageUrl;
            }
          }
        } else {
          console.log(`[Wikipedia] ⚠️ API error for ${wikiQuery}: ${wikiResponse.status}`);
        }
      } catch (error: any) {
        console.log(`[Wikipedia] ❌ Error fetching ${wikiQuery}:`, error.message);
      }
    }
    
    return null;
  } catch (error: any) {
    console.error('[Wikipedia] ❌ Request failed:', error.message);
    return null;
  }
}

// Get destination image for a city (used by homepage)
export const getDestinationImage = action({
  args: {
    location: v.string(),
  },
  handler: async (ctx, args) => {
    const location = args.location;
    console.log(`[getDestinationImage] Getting image for: ${location}`);
    
    const WIKIPEDIA_ACCESS_TOKEN = process.env.WIKIPEDIA_ACCESS_TOKEN || 'eyJ0eXAiOiJKV1QiLCJhbGciOiJSUzI1NiJ9.eyJhdWQiOiJkNzMzMmU0YWQwZGFmZDE4NDk3MjZhNTMwNDdkMzA2MSIsImp0aSI6ImY1YzU1ZjA4ZDdlZTc1YWUwY2MwOWQ1YjY3OGFjM2JhZjkzMTgzMmU0NmZlNGVlZGI5MTYxZGVmZmJlMzFjMDM3ODAzOGE4Y2VlYjExMjA5IiwiaWF0IjoxNzY1NDk3NjIyLjA2Mzg2NCwibmJmIjoxNzY1NDk3NjIyLjA2Mzg2NywiZXhwIjozMzMyMjQwNjQyMi4wNjExNywic3ViIjoiODExNjUwMTgiLCJpc3MiOiJodHRwczovL21ldGEud2lraW1lZGlhLm9yZyIsInJhdGVsaW1pdCI6eyJyZXF1ZXN0c19wZXJfdW5pdCI6NTAwMCwidW5pdCI6IkhPVVIifSwic2NvcGVzIjpbImJhc2ljIl19.rIAtsYkL0NhNr1DK_Kx1drj_U6sM-eiu_nSnEQMk-S3cZYU-SLoK1SWhnoz2jIH12qYUZAu2-Aaw-yFVi3qTgkjp-eFFNqDP15roCi5uTfncUiNo4Twr_Tg3sTSahD-IoIP0Figuo36iDJOpwncsKD583QDDi7L4rKsKKr8rH2yqv1euikQVxMgyCjJRDB3ZTA2ukbecrvbwMnaktysBltIraSaxUQjASKG9YwIOtR7b5fc92Rf-LN5VYkoFwMGwU-k1XqZOyHmW1bHgHM-DExToz1X0_lCPmEYaQPzKGMvdZwPwPtZFonupIQNBVDm51fGvRh5m8k_w0oR4Xkza5EOWkXMIfefuo_5TJIFCmq4l1a34ZNSIsmKaKQX4Qo5Y3DBnZXjNip5uQ3cj0SedQncoJaOAMoFH7_-w3x8L_IJsfTpReUFPGH-HF4Dw6OpTO_dGA_mgEbor7km7HJ6rDqWmRuHOB2DmVeflAXmyqE7QmgX6sgCIIbIwL9bwpmFRaqwAaBNSExDHWHzRygRCybCy56OwaZ8G44PTAhO2Z9S5cQ11YwpkIRbk7cvfdNJuG_EPl2B7xsrgVmuRsriK89SJiBTLI5Dhu76LEeIOme_fOR11DUjIQRADQHLKqXMUd3DUl1ueUglyb2cPwL-ZesBbV0ul6e-IBQj6gnJmoeo';
    
    if (WIKIPEDIA_ACCESS_TOKEN) {
      console.log(`[getDestinationImage] Trying Wikipedia API for ${location}...`);
      const wikiImage = await getWikipediaImage(location, WIKIPEDIA_ACCESS_TOKEN);
      if (wikiImage) {
        console.log(`[getDestinationImage] ✅ Using Wikipedia image for ${location}: ${wikiImage.substring(0, 100)}`);
        return { image: wikiImage };
      } else {
        console.log(`[getDestinationImage] ⚠️ Wikipedia returned no image for ${location}, using fallback`);
      }
    } else {
      console.log(`[getDestinationImage] ⚠️ No Wikipedia access token, using fallback`);
    }
    
    // Fallback to curated Unsplash images
    const destinationImages: Record<string, string> = {
      'Đà Nẵng': 'https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=800&q=80&auto=format&fit=crop',
      'Phú Quốc': 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80&auto=format&fit=crop',
      'Hạ Long': 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=800&q=80&auto=format&fit=crop',
      'Hội An': 'https://images.unsplash.com/photo-1573843981267-be1999ff37cd?w=800&q=80&auto=format&fit=crop',
      'Sapa': 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80&auto=format&fit=crop',
      'Nha Trang': 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&q=80&auto=format&fit=crop',
    };
    
    const image = destinationImages[location] || 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80&auto=format&fit=crop';
    console.log(`[getDestinationImage] Using fallback image for ${location}`);
    return { image };
  },
});

// Search attractions using Geoapify Places API (with OpenStreetMap as fallback)
export const searchAttractions = action({
  args: {
    location: v.string(),
    category: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const GEOAPIFY_API_KEY = process.env.GEOAPIFY_API_KEY || 'eb78ec7a127445c0a25ea8b5e856442a';
    
    console.log(`[searchAttractions] Location: ${args.location}`);
    console.log(`[searchAttractions] API Key exists: ${!!GEOAPIFY_API_KEY}`);
    
    // Try Geoapify first (has better data)
    if (GEOAPIFY_API_KEY) {
      try {
        console.log(`[searchAttractions] Trying Geoapify...`);
        const geoapifyResults = await searchGeoapifyPlaces(args.location, 'attraction', GEOAPIFY_API_KEY);
        
        console.log(`[searchAttractions] Geoapify returned ${geoapifyResults.length} results`);
        
        if (geoapifyResults.length > 0) {
          console.log(`[searchAttractions] ✅ Using Geoapify results`);
          return {
            results: geoapifyResults,
            total: geoapifyResults.length,
          };
        } else {
          console.log(`[searchAttractions] ⚠️ Geoapify returned 0 results, trying OpenStreetMap`);
        }
      } catch (geoapifyError: any) {
        console.error(`[searchAttractions] ❌ Geoapify failed:`, geoapifyError.message);
        console.error("[searchAttractions] Trying OpenStreetMap fallback...");
      }
    } else {
      console.log(`[searchAttractions] ⚠️ No API key, skipping Geoapify`);
    }
    
    // Fallback to OpenStreetMap
    try {
      console.log(`[searchAttractions] Searching OpenStreetMap for: ${args.location} (attraction)`);
      const osmResults = await searchOpenStreetMapPlaces(args.location, 'attraction');
      
      return {
        results: osmResults,
        total: osmResults.length,
      };
    } catch (osmError: any) {
      console.error("OpenStreetMap failed, using mock data:", osmError.message);
      // Final fallback to mock data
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

// Search restaurants using Geoapify Places API (with OpenStreetMap as fallback)
export const searchRestaurants = action({
  args: {
    location: v.string(),
  },
  handler: async (ctx, args) => {
    const GEOAPIFY_API_KEY = process.env.GEOAPIFY_API_KEY || 'eb78ec7a127445c0a25ea8b5e856442a';
    
    console.log(`[searchRestaurants] Location: ${args.location}`);
    console.log(`[searchRestaurants] API Key exists: ${!!GEOAPIFY_API_KEY}`);
    
    // Try Geoapify first (has better data)
    if (GEOAPIFY_API_KEY) {
      try {
        console.log(`[searchRestaurants] Trying Geoapify...`);
        const geoapifyResults = await searchGeoapifyPlaces(args.location, 'restaurant', GEOAPIFY_API_KEY);
        
        console.log(`[searchRestaurants] Geoapify returned ${geoapifyResults.length} results`);
        
        if (geoapifyResults.length > 0) {
          console.log(`[searchRestaurants] ✅ Using Geoapify results`);
          return {
            results: geoapifyResults,
            total: geoapifyResults.length,
          };
        } else {
          console.log(`[searchRestaurants] ⚠️ Geoapify returned 0 results, trying OpenStreetMap`);
        }
      } catch (geoapifyError: any) {
        console.error(`[searchRestaurants] ❌ Geoapify failed:`, geoapifyError.message);
        console.error("[searchRestaurants] Trying OpenStreetMap fallback...");
      }
    } else {
      console.log(`[searchRestaurants] ⚠️ No API key, skipping Geoapify`);
    }
    
    // Fallback to OpenStreetMap
    try {
      console.log(`[searchRestaurants] Searching OpenStreetMap for: ${args.location} (restaurant)`);
      const osmResults = await searchOpenStreetMapPlaces(args.location, 'restaurant');
      
      return {
        results: osmResults,
        total: osmResults.length,
      };
    } catch (osmError: any) {
      console.error("OpenStreetMap failed, using mock data:", osmError.message);
      // Final fallback to mock data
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
