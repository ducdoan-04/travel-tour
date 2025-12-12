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
        // Helper function to get image from Wikipedia for hotels
        const WIKIPEDIA_ACCESS_TOKEN = process.env.WIKIPEDIA_ACCESS_TOKEN;
        const cityName = args.cityName || cityCode;
        
        const transformedHotels = await Promise.all(hotelsData.data.map(async (hotel: any, index: number) => {
          const hotelName = hotel.name || hotel.hotelName || "Hotel";
          const hotelLocation = hotel.address?.cityName || cityName;
          
          // Try to get Wikipedia image for this specific hotel
          let hotelImage = "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=400";
          
          if (WIKIPEDIA_ACCESS_TOKEN) {
            try {
              // Convert Vietnamese city names to English
              const cityNameMap: Record<string, string> = {
                'Đà Nẵng': 'Danang',
                'Phú Quốc': 'Phu Quoc',
                'Hạ Long': 'Ha Long',
                'Hội An': 'Hoi An',
                'Sapa': 'Sa Pa',
                'Nha Trang': 'Nha Trang',
              };
              
              const englishLocation = cityNameMap[hotelLocation] || hotelLocation;
              
              // Generate search variations for hotel
              const searchVariations: string[] = [];
              
              // Try with hotel name variations
              if (hotelName.includes('InterContinental')) {
                searchVariations.push(
                  `InterContinental ${englishLocation}`,
                  `InterContinental ${englishLocation} Sun Peninsula Resort`,
                  `InterContinental Danang Sun Peninsula Resort`,
                  hotelName.replace('Đà Nẵng', 'Danang'),
                  hotelName.replace('Đà Nẵng', 'Da Nang'),
                );
              }
              if (hotelName.includes('Novotel')) {
                searchVariations.push(
                  `Novotel ${englishLocation}`,
                  hotelName.replace('Đà Nẵng', 'Danang'),
                  hotelName.replace('Đà Nẵng', 'Da Nang'),
                );
              }
              if (hotelName.includes('Hyatt')) {
                searchVariations.push(
                  `Hyatt Regency ${englishLocation}`,
                  hotelName.replace('Đà Nẵng', 'Danang'),
                  hotelName.replace('Đà Nẵng', 'Da Nang'),
                );
              }
              
              // Generic variations
              searchVariations.push(
                `${hotelName} ${englishLocation}`,
                `${hotelName}, ${englishLocation}`,
                hotelName,
              );
              
              // Try each variation
              for (const searchTerm of searchVariations) {
                const wikiImage = await getWikipediaImage(searchTerm, WIKIPEDIA_ACCESS_TOKEN);
                if (wikiImage) {
                  console.log(`[searchHotels] ✅ Found Wikipedia image for ${hotelName}: ${wikiImage.substring(0, 100)}`);
                  hotelImage = wikiImage;
                  break;
                }
              }
            } catch (error) {
              console.log(`[searchHotels] ⚠️ Wikipedia search failed for ${hotelName}, using fallback`);
            }
          }
          
          return {
            id: hotel.hotelId || `amadeus-${index}`,
            name: hotelName,
            location: hotelLocation,
            address: hotel.address?.lines?.[0] || hotel.address?.cityName || "",
            price: 0, // Amadeus reference API doesn't provide prices
            rating: 0, // Amadeus reference API doesn't provide ratings
            image: hotelImage,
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
          };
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
  apiKey: string,
  limit: number = 6 // Default to 6 items per region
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
    
    // Use the provided limit (default 5 per region)
    const searchLimit = Math.min(limit, 20); // API max is 20, but we want 5 per region
    
    // Try multiple formats in order of preference
    const formats = [
      // Format 1: Circle filter with categories (5km radius) - BEST for nearby search
      `https://api.geoapify.com/v2/places?categories=${categories}&filter=circle:${lon},${lat},5000&limit=${searchLimit}&apiKey=${apiKey}`,
      // Format 2: Place filter (search in entire city) - Good fallback
      placeId ? `https://api.geoapify.com/v2/places?categories=${categories}&filter=place:${placeId}&limit=${searchLimit}&apiKey=${apiKey}` : null,
      // Format 3: Circle without categories (broader search)
      `https://api.geoapify.com/v2/places?filter=circle:${lon},${lat},5000&limit=${searchLimit}&apiKey=${apiKey}`,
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
          
          // Try multiple variations of the place name
          const searchVariations = [
            cleanName || placeName, // Clean name
            placeName, // Original name
            `${cleanName || placeName}, ${location}`, // With location
            `${placeName}, Vietnam`, // With country
          ];
          
          // Try each variation
          for (const searchTerm of searchVariations) {
            const wikiImage = await getWikipediaImage(searchTerm, WIKIPEDIA_ACCESS_TOKEN);
            if (wikiImage) {
              console.log(`[getPlaceImage] ✅ Using Wikipedia image for ${placeName} (searched as: ${searchTerm})`);
              return wikiImage;
            }
          }
          
          console.log(`[getPlaceImage] ⚠️ Wikipedia failed for all variations of ${placeName}, using fallback`);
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
    
    // Transform Geoapify response to our format - limit to exactly 6 items per region
    const results = await Promise.all(filteredFeatures.slice(0, limit).map(async (feature: any) => {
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
  category: 'attraction' | 'restaurant',
  limit: number = 6 // Default to 6 items per region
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
    
    // Helper function to get image - Try Wikipedia first for attractions and hotels, fallback to curated images
    async function getPlaceImage(placeName: string, category: string, location: string): Promise<string> {
      const WIKIPEDIA_ACCESS_TOKEN = process.env.WIKIPEDIA_ACCESS_TOKEN;
      
      // Try Wikipedia for attractions and hotels (restaurants usually don't have Wikipedia pages)
      if ((category === 'attraction' || category === 'hotel') && WIKIPEDIA_ACCESS_TOKEN) {
        try {
          // Clean place name for Wikipedia search - remove common Vietnamese prefixes
          const cleanName = placeName
            .replace(/^(Sân bay|Cảng|Chùa|Đền|Nhà thờ|Bảo tàng|Công viên|Bãi biển|Vịnh|Núi|Sông|Hồ|Đài|Tượng đài|Cung|Trung tâm|Khu|Khu vực|Khách sạn|Nhà hàng|Resort|Hotel)\s+/i, '')
            .trim();
          
          // Convert Vietnamese city names to English for better Wikipedia search
          const cityNameMap: Record<string, string> = {
            'Đà Nẵng': 'Danang',
            'Phú Quốc': 'Phu Quoc',
            'Hạ Long': 'Ha Long',
            'Hội An': 'Hoi An',
            'Sapa': 'Sa Pa',
            'Nha Trang': 'Nha Trang',
          };
          
          const englishLocation = cityNameMap[location] || location;
          
          // Generate search variations
          const searchVariations: string[] = [];
          
          // For hotels, try English hotel name variations
          if (category === 'hotel') {
            // Try with "InterContinental" -> "InterContinental Danang"
            if (placeName.includes('InterContinental')) {
              searchVariations.push(
                `InterContinental ${englishLocation}`,
                `InterContinental ${englishLocation} Sun Peninsula Resort`,
                `InterContinental Danang Sun Peninsula Resort`,
                placeName.replace('Đà Nẵng', 'Danang'),
                placeName.replace('Đà Nẵng', 'Da Nang'),
              );
            }
            // Try with "Novotel" -> "Novotel Danang"
            if (placeName.includes('Novotel')) {
              searchVariations.push(
                `Novotel ${englishLocation}`,
                placeName.replace('Đà Nẵng', 'Danang'),
                placeName.replace('Đà Nẵng', 'Da Nang'),
              );
            }
            // Try with "Hyatt" -> "Hyatt Regency Danang"
            if (placeName.includes('Hyatt')) {
              searchVariations.push(
                `Hyatt Regency ${englishLocation}`,
                placeName.replace('Đà Nẵng', 'Danang'),
                placeName.replace('Đà Nẵng', 'Da Nang'),
              );
            }
            // Generic hotel name with location
            searchVariations.push(
              `${cleanName || placeName} ${englishLocation}`,
              `${placeName} ${englishLocation}`,
            );
          }
          
          // Common variations for all categories
          searchVariations.push(
            cleanName || placeName, // Clean name
            placeName, // Original name
            `${cleanName || placeName}, ${location}`, // With location (Vietnamese)
            `${cleanName || placeName}, ${englishLocation}`, // With location (English)
            `${placeName}, Vietnam`, // With country
            `${cleanName || placeName} ${englishLocation}`, // Name + English location
          );
          
          // Remove duplicates
          const uniqueVariations = [...new Set(searchVariations)];
          
          console.log(`[getPlaceImage] Trying ${uniqueVariations.length} Wikipedia variations for ${placeName}:`, uniqueVariations);
          
          // Try each variation
          for (const searchTerm of uniqueVariations) {
            const wikiImage = await getWikipediaImage(searchTerm, WIKIPEDIA_ACCESS_TOKEN);
            if (wikiImage) {
              console.log(`[getPlaceImage] ✅ Using Wikipedia image for ${placeName} (searched as: ${searchTerm})`);
              return wikiImage;
            }
          }
          
          console.log(`[getPlaceImage] ⚠️ Wikipedia failed for all variations of ${placeName}, using fallback`);
        } catch (error) {
          console.log(`[getPlaceImage] ⚠️ Wikipedia failed for ${placeName}, using fallback`);
        }
      }
      
      // Fallback: Generate unique image URL based on place name hash to avoid shared images
      // This ensures each place gets a different fallback image even if Wikipedia fails
      const placeHash = placeName.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
      const imageIndex = placeHash % 10; // Use modulo to cycle through different images
      
      // Use Unsplash with different search terms based on place name to get unique images
      const searchTerms = [
        'vietnam-tourism',
        'vietnam-landscape',
        'vietnam-culture',
        'vietnam-nature',
        'vietnam-heritage',
        'vietnam-travel',
        'vietnam-scenery',
        'vietnam-attraction',
        'vietnam-destination',
        'vietnam-beauty',
      ];
      
      const searchTerm = searchTerms[imageIndex];
      const fallbackImage = category === 'restaurant' 
        ? `https://images.unsplash.com/photo-1559339352-11d035aa65de?w=800&q=80&auto=format&fit=crop&sig=${placeHash}`
        : `https://source.unsplash.com/800x600/?${encodeURIComponent(searchTerm)}&sig=${placeHash}`;
      
      console.log(`[getPlaceImage] Using unique fallback image for ${placeName} (hash: ${placeHash})`);
      return fallbackImage;
    }
    
    // Transform OSM response to our format - limit to exactly 6 items per region
    const results = await Promise.all(data.slice(0, limit).map(async (place: any) => {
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

// Helper function to get place details from SerpAPI (Google Maps)
async function getSerpApiPlaceDetails(placeName: string, location: string, apiKey: string): Promise<any | null> {
  try {
    // Encode place name and location for search (add Vietnam context if missing)
    const baseQuery = `${placeName}${location ? `, ${location}` : ""}`.trim();
    const searchQuery =
      /vietnam|việt\s*nam/i.test(baseQuery) ? baseQuery : `${baseQuery}, Vietnam`;
    const encodedQuery = encodeURIComponent(searchQuery);
    
    // SerpAPI Google Maps search endpoint
    const serpApiUrl = `https://serpapi.com/search.json?engine=google_maps&q=${encodedQuery}&api_key=${apiKey}`;
    
    console.log(`[SerpAPI] Searching for: "${searchQuery}"`);
    
    const response = await fetch(serpApiUrl, {
      headers: {
        "Accept": "application/json",
        "User-Agent": "TravelTourApp/1.0",
      },
    });
    
    if (!response.ok) {
      console.log(`[SerpAPI] ⚠️ API error: ${response.status}`);
      return null;
    }
    
    const data = await response.json();
    
    // Check for place_results
    if (data.place_results) {
      const place = data.place_results;
      console.log(`[SerpAPI] ✅ Found place: ${place.title || placeName}`);
      
      return {
        title: place.title,
        address: place.address,
        rating: place.rating,
        reviews: place.reviews,
        photos: place.photos || [],
        thumbnail: place.thumbnail,
        website: place.website,
        phone: place.phone,
        hours: place.hours,
        description: place.description,
        coordinates: place.gps_coordinates,
        type: place.type,
        price: place.price,
        menu: place.menu,
      };
    }
    
    // Check for local_results
    if (data.local_results && data.local_results.length > 0) {
      const place = data.local_results[0];
      console.log(`[SerpAPI] ✅ Found in local_results: ${place.title || placeName}`);
      
      return {
        title: place.title,
        address: place.address,
        rating: place.rating,
        reviews: place.reviews,
        photos: place.photos || [],
        thumbnail: place.thumbnail,
        website: place.website,
        phone: place.phone,
        hours: place.hours,
        description: place.description,
        coordinates: place.gps_coordinates,
        type: place.type,
        price: place.price,
      };
    }
    
    console.log(`[SerpAPI] ⚠️ No place results found for "${searchQuery}"`);
    return null;
  } catch (error: any) {
    console.error(`[SerpAPI] ❌ Error fetching place details:`, error.message);
    return null;
  }
}

// Helper function to get an image from SerpAPI (Google Images) as a fallback
async function getSerpApiImage(placeName: string, location: string, apiKey: string): Promise<string | null> {
  try {
    const baseQuery = `${placeName}${location ? ` ${location}` : ""}`.trim();
    const searchQuery =
      /vietnam|việt\s*nam/i.test(baseQuery) ? baseQuery : `${baseQuery} Vietnam`;
    const encodedQuery = encodeURIComponent(searchQuery);
    const serpApiUrl = `https://serpapi.com/search.json?engine=google_images&q=${encodedQuery}&api_key=${apiKey}`;

    const response = await fetch(serpApiUrl, {
      headers: {
        "Accept": "application/json",
        "User-Agent": "TravelTourApp/1.0",
      },
    });

    if (!response.ok) {
      return null;
    }

    const data = await response.json();
    const first = data?.images_results?.[0];
    return first?.original || first?.thumbnail || null;
  } catch {
    return null;
  }
}

// SerpAPI Google Maps search (returns local_results list)
async function serpApiMapsSearch(query: string, apiKey: string): Promise<any[]> {
  const encodedQuery = encodeURIComponent(query);
  const serpApiUrl = `https://serpapi.com/search.json?engine=google_maps&q=${encodedQuery}&api_key=${apiKey}`;

  const response = await fetch(serpApiUrl, {
    headers: {
      "Accept": "application/json",
      "User-Agent": "TravelTourApp/1.0",
    },
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => "Unknown error");
    console.log(`[SerpAPI] ⚠️ Maps search error: ${response.status} - ${errorText.substring(0, 200)}`);
    return [];
  }

  const data = await response.json();
  if (data?.local_results && Array.isArray(data.local_results)) return data.local_results;
  if (data?.place_results) return [data.place_results];
  return [];
}

function upgradeGoogleHostedImageUrl(url: string): string {
  if (typeof url !== "string") return url as any;
  // Most Google-hosted thumbnails look like:
  // https://lh5.googleusercontent.com/p/...=w408-h306-k-no
  // Bump size to reduce blur when displayed large.
  if (/googleusercontent\.com\/p\//i.test(url)) {
    // Replace =w###-h###... with a larger size
    const upgraded = url.replace(/=w\d+-h\d+[^&]*/i, "=w1600-h1000-k-no");
    return upgraded;
  }
  // Some URLs use =s### pattern
  if (/googleusercontent\.com/i.test(url) && /=s\d+/i.test(url)) {
    return url.replace(/=s\d+/i, "=s1600");
  }
  return url;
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
    const SERPAPI_KEY = process.env.SERPAPI_KEY;
    if (SERPAPI_KEY) {
      // Try Maps thumbnail first (cheap: 1 call)
      const places = await serpApiMapsSearch(`${location} Vietnam`, SERPAPI_KEY);
      const thumb = places?.[0]?.thumbnail;
      if (thumb && typeof thumb === "string" && thumb.startsWith("http")) {
        return { image: upgradeGoogleHostedImageUrl(thumb) };
      }

      // Fallback to Google Images (still SerpAPI)
      const img = await getSerpApiImage(location, "Vietnam", SERPAPI_KEY);
      if (img) return { image: upgradeGoogleHostedImageUrl(img) };
      } else {
      console.log(`[getDestinationImage] ⚠️ SERPAPI_KEY missing, using fallback`);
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
    page: v.optional(v.number()), // Pagination: page number (1-based)
    limit: v.optional(v.number()), // Pagination: items per page (default 6 per region)
  },
  handler: async (ctx, args) => {
    const GEOAPIFY_API_KEY = process.env.GEOAPIFY_API_KEY || 'eb78ec7a127445c0a25ea8b5e856442a';
    const limit = args.limit || 6; // Default to 6 items per region
    const page = args.page || 1; // Default to page 1
    
    console.log(`[searchAttractions] Location: ${args.location}, Page: ${page}, Limit: ${limit}`);
    console.log(`[searchAttractions] API Key exists: ${!!GEOAPIFY_API_KEY}`);
    
    // Try Geoapify first (has better data)
    if (GEOAPIFY_API_KEY) {
      try {
        console.log(`[searchAttractions] Trying Geoapify...`);
        const geoapifyResults = await searchGeoapifyPlaces(args.location, 'attraction', GEOAPIFY_API_KEY, limit);
        
        console.log(`[searchAttractions] Geoapify returned ${geoapifyResults.length} results`);
        
        if (geoapifyResults.length > 0) {
          // Apply pagination
          const startIndex = (page - 1) * limit;
          const endIndex = startIndex + limit;
          const paginatedResults = geoapifyResults.slice(startIndex, endIndex);
          
          console.log(`[searchAttractions] ✅ Using Geoapify results (page ${page}, showing ${paginatedResults.length} items)`);
          return {
            results: paginatedResults,
            total: geoapifyResults.length,
            page: page,
            limit: limit,
            hasMore: endIndex < geoapifyResults.length,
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
      const osmResults = await searchOpenStreetMapPlaces(args.location, 'attraction', limit);
      
      // Apply pagination
      const startIndex = (page - 1) * limit;
      const endIndex = startIndex + limit;
      const paginatedResults = osmResults.slice(startIndex, endIndex);
      
      return {
        results: paginatedResults,
        total: osmResults.length,
        page: page,
        limit: limit,
        hasMore: endIndex < osmResults.length,
      };
    } catch (osmError: any) {
      console.error("OpenStreetMap failed, using mock data:", osmError.message);
      // Final fallback to mock data
      try {
        const mockResults = await ctx.runAction(api.api.getMockAttractions, {
          city: args.location,
        });
        // Apply pagination to mock data
        const startIndex = (page - 1) * limit;
        const endIndex = startIndex + limit;
        const paginatedResults = mockResults.slice(startIndex, endIndex);
        
        return {
          results: paginatedResults,
          total: mockResults.length,
          page: page,
          limit: limit,
          hasMore: endIndex < mockResults.length,
        };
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
    page: v.optional(v.number()), // Pagination: page number (1-based)
    limit: v.optional(v.number()), // Pagination: items per page (default 6 per region)
  },
  handler: async (ctx, args) => {
    const GEOAPIFY_API_KEY = process.env.GEOAPIFY_API_KEY || 'eb78ec7a127445c0a25ea8b5e856442a';
    const limit = args.limit || 6; // Default to 6 items per region
    const page = args.page || 1; // Default to page 1
    
    console.log(`[searchRestaurants] Location: ${args.location}, Page: ${page}, Limit: ${limit}`);
    console.log(`[searchRestaurants] API Key exists: ${!!GEOAPIFY_API_KEY}`);
    
    // Try Geoapify first (has better data)
    if (GEOAPIFY_API_KEY) {
      try {
        console.log(`[searchRestaurants] Trying Geoapify...`);
        const geoapifyResults = await searchGeoapifyPlaces(args.location, 'restaurant', GEOAPIFY_API_KEY, limit);
        
        console.log(`[searchRestaurants] Geoapify returned ${geoapifyResults.length} results`);
        
        if (geoapifyResults.length > 0) {
          // Apply pagination
          const startIndex = (page - 1) * limit;
          const endIndex = startIndex + limit;
          const paginatedResults = geoapifyResults.slice(startIndex, endIndex);
          
          console.log(`[searchRestaurants] ✅ Using Geoapify results (page ${page}, showing ${paginatedResults.length} items)`);
          return {
            results: paginatedResults,
            total: geoapifyResults.length,
            page: page,
            limit: limit,
            hasMore: endIndex < geoapifyResults.length,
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
      const osmResults = await searchOpenStreetMapPlaces(args.location, 'restaurant', limit);
      
      // Apply pagination
      const startIndex = (page - 1) * limit;
      const endIndex = startIndex + limit;
      const paginatedResults = osmResults.slice(startIndex, endIndex);
      
      return {
        results: paginatedResults,
        total: osmResults.length,
        page: page,
        limit: limit,
        hasMore: endIndex < osmResults.length,
      };
    } catch (osmError: any) {
      console.error("OpenStreetMap failed, using mock data:", osmError.message);
      // Final fallback to mock data
      try {
        const mockResults = await ctx.runAction(api.api.getMockRestaurants, {
          city: args.location,
        });
        // Apply pagination to mock data
        const startIndex = (page - 1) * limit;
        const endIndex = startIndex + limit;
        const paginatedResults = mockResults.slice(startIndex, endIndex);
        
        return {
          results: paginatedResults,
          total: mockResults.length,
          page: page,
          limit: limit,
          hasMore: endIndex < mockResults.length,
        };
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
    const WIKIPEDIA_ACCESS_TOKEN = process.env.WIKIPEDIA_ACCESS_TOKEN;
    
    const mockHotels = [
      {
        id: "1",
        name: "InterContinental Đà Nẵng",
        location: "Đà Nẵng",
        price: 2500000,
        rating: 4.5,
        image: "", // Will be set from Wikipedia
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
        image: "", // Will be set from Wikipedia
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
        image: "", // Will be set from Wikipedia
        description: "Khách sạn 5 sao sang trọng với dịch vụ cao cấp",
        category: "luxury",
        tags: ["city", "luxury"],
        amenities: ["WiFi", "Pool", "Spa", "Gym", "Restaurant", "Bar"],
        checkIn: "15:00",
        checkOut: "11:00",
      },
    ];

    const filteredHotels = mockHotels.filter(hotel => 
      hotel.location.toLowerCase().includes(args.city.toLowerCase())
    );
    
    // Try to get Wikipedia images for each hotel
    if (WIKIPEDIA_ACCESS_TOKEN) {
      const hotelsWithImages = await Promise.all(filteredHotels.map(async (hotel) => {
        try {
          // Try to get Wikipedia image
          const cityNameMap: Record<string, string> = {
            'Đà Nẵng': 'Danang',
            'Phú Quốc': 'Phu Quoc',
            'Hạ Long': 'Ha Long',
            'Hội An': 'Hoi An',
            'Sapa': 'Sa Pa',
            'Nha Trang': 'Nha Trang',
          };
          
          const englishLocation = cityNameMap[hotel.location] || hotel.location;
          const searchVariations = [
            `${hotel.name.replace('Đà Nẵng', 'Danang')}`,
            `${hotel.name.replace('Đà Nẵng', 'Da Nang')}`,
            `InterContinental ${englishLocation}`,
            `Novotel ${englishLocation}`,
            `Hyatt Regency ${englishLocation}`,
          ];
          
          for (const searchTerm of searchVariations) {
            const wikiImage = await getWikipediaImage(searchTerm, WIKIPEDIA_ACCESS_TOKEN);
            if (wikiImage) {
              console.log(`[getMockHotels] ✅ Found Wikipedia image for ${hotel.name}`);
              return { ...hotel, image: wikiImage };
            }
          }
        } catch (error) {
          console.log(`[getMockHotels] ⚠️ Wikipedia failed for ${hotel.name}`);
        }
        
        // Fallback to Unsplash
        return { 
          ...hotel, 
          image: "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&q=80&auto=format&fit=crop" 
        };
      }));
      
      return hotelsWithImages;
    }
    
    // Fallback without Wikipedia
    return filteredHotels.map(hotel => ({
      ...hotel,
      image: "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&q=80&auto=format&fit=crop"
    }));
  },
});

export const getMockAttractions = action({
  args: {
    city: v.string(),
  },
  handler: async (ctx, args) => {
    const WIKIPEDIA_ACCESS_TOKEN = process.env.WIKIPEDIA_ACCESS_TOKEN;
    
    const mockAttractions = [
      {
        id: "1",
        name: "Bà Nà Hills",
        location: "Đà Nẵng",
        price: 800000,
        rating: 4.8,
        image: "", // Will be set from Wikipedia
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
        image: "", // Will be set from Wikipedia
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
        image: "", // Will be set from Wikipedia
        description: "Bãi biển đẹp nhất thế giới với cát trắng mịn",
        category: "beach",
        tags: ["beach", "nature"],
        duration: "2-4 giờ",
        openingHours: "24/7",
      },
    ];

    const filteredAttractions = mockAttractions.filter(attraction => 
      attraction.location.toLowerCase().includes(args.city.toLowerCase())
    );
    
    // Try to get Wikipedia images for each attraction
    if (WIKIPEDIA_ACCESS_TOKEN) {
      const attractionsWithImages = await Promise.all(filteredAttractions.map(async (attraction) => {
        try {
          const wikiImage = await getWikipediaImage(attraction.name, WIKIPEDIA_ACCESS_TOKEN);
          if (wikiImage) {
            console.log(`[getMockAttractions] ✅ Found Wikipedia image for ${attraction.name}`);
            return { ...attraction, image: wikiImage };
          }
        } catch (error) {
          console.log(`[getMockAttractions] ⚠️ Wikipedia failed for ${attraction.name}`);
        }
        
        // Fallback to Unsplash
        return { 
          ...attraction, 
          image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80&auto=format&fit=crop" 
        };
      }));
      
      return attractionsWithImages;
    }
    
    // Fallback without Wikipedia
    return filteredAttractions.map(attraction => ({
      ...attraction,
      image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80&auto=format&fit=crop"
    }));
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
        image: "https://images.unsplash.com/photo-1559339352-11d035aa65de?w=800&q=80&auto=format&fit=crop",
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
        image: "https://images.unsplash.com/photo-1559339352-11d035aa65de?w=800&q=80&auto=format&fit=crop",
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
        image: "https://images.unsplash.com/photo-1559339352-11d035aa65de?w=800&q=80&auto=format&fit=crop",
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
    // Optional flight search params (Amadeus)
    origin: v.optional(v.string()),
    destination: v.optional(v.string()),
    departureDate: v.optional(v.string()),
    returnDate: v.optional(v.string()),
    adults: v.optional(v.number()),
    page: v.optional(v.number()), // Pagination: page number (1-based)
    limit: v.optional(v.number()), // Pagination: items per page per region (default 6)
  },
  handler: async (ctx, args) => {
    console.log(`\n[unifiedSearch] ==========================================`);
    console.log(`[unifiedSearch] 🔍 NEW SEARCH REQUEST`);
    console.log(`[unifiedSearch] Query: "${args.query || ""}"`);
    console.log(`[unifiedSearch] Page: ${args.page || 1}, Limit: ${args.limit || 6}`);
    console.log(`[unifiedSearch] Filters:`, JSON.stringify(args.filters || {}, null, 2));
    console.log(`[unifiedSearch] ==========================================\n`);
    
    const filters = args.filters || {
      budget: undefined,
      duration: undefined,
      interests: undefined,
      destination: undefined,
    };
    
    const page = args.page || 1; // Default to page 1
    const limit = args.limit || 6; // Default to 6 items per region

    // If query is empty but has interests, use a default query for category-based search
    // This allows searching by category/filter only
    let searchQuery = (args.query || "").trim();
    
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
      const SERPAPI_KEY = process.env.SERPAPI_KEY;

      // Invalidate cache if it contains obvious mock/fallback images (so we can refresh with SerpAPI)
      const hasMockImages = cacheResult.results.some((item: any) => 
        item.image && typeof item.image === "string" && item.image.includes("example.com")
      );
      const hasFallbackUnsplash = cacheResult.results.some((item: any) =>
        item.image &&
        typeof item.image === "string" &&
        (item.image.includes("source.unsplash.com") ||
          item.image.includes("images.unsplash.com/photo-1566073771259") ||
          item.image.includes("images.unsplash.com/photo-1559339352") ||
          item.image.includes("vietnam-travel"))
      );
      const missingReviewsEverywhere = cacheResult.results.every(
        (item: any) => item.reviews === undefined || item.reviews === null
      );
      
      if (hasMockImages || (SERPAPI_KEY && (hasFallbackUnsplash || missingReviewsEverywhere))) {
        console.log(
          "[unifiedSearch] Cache hit but looks stale (fallback images / no reviews). Fetching fresh SerpAPI results."
        );
        // Don't use cache, continue to fetch fresh data
      } else {
        console.log("Cache hit for query:", searchQuery);
        // Apply pagination to cached results
        const totalCached = cacheResult.results.length;
        const startIndex = (page - 1) * limit;
        const endIndex = startIndex + limit;
        const paginatedResults = cacheResult.results.slice(startIndex, endIndex);
        
        return {
          results: paginatedResults,
          total: totalCached,
          page: page,
          limit: limit,
          hasMore: endIndex < totalCached,
          fromCache: true,
        };
      }
    }

    console.log("Cache miss for query:", searchQuery, "- Fetching from APIs");

      // Step 2: Cache miss - HYBRID
      // - Hotels/Flights: Amadeus (for pricing)
      // - Attractions/Restaurants + images/ratings: SerpAPI (if configured)
      const allResults: any[] = [];
      const SERPAPI_KEY = process.env.SERPAPI_KEY;

      // helper: stable-ish id
      const makeId = (type: string, title: string, address?: string) => {
        const raw = `${type}:${title}:${address || ""}`;
        const hash = raw.split("").reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
        return `${type}_${hash}`;
      };

      const pickImage = async (title: string, location: string, place: any) => {
        const photo = place?.photos?.[0];
        const img =
          photo?.image ||
          (typeof photo === "string" ? photo : null) ||
          place?.thumbnail ||
          null;
        if (img && typeof img === "string" && img.startsWith("http")) return upgradeGoogleHostedImageUrl(img);
        if (SERPAPI_KEY) {
          const fallback = await getSerpApiImage(title, location, SERPAPI_KEY);
          if (fallback) return upgradeGoogleHostedImageUrl(fallback);
        }
        const placeHash = title.split("").reduce((acc: number, c: string) => acc + c.charCodeAt(0), 0);
        return `https://source.unsplash.com/800x600/?vietnam-travel&sig=${placeHash}`;
      };

      const mapPlace = async (place: any, type: "hotel" | "attraction" | "restaurant") => {
        const title = place?.title || place?.name || "Unknown";
        const address = place?.address || place?.location || searchQuery;
        const rating = typeof place?.rating === "number" ? place.rating : Number(place?.rating) || 0;
        const reviews = typeof place?.reviews === "number" ? place.reviews : Number(place?.reviews) || undefined;
        const image = await pickImage(title, searchQuery, place);

        const tags =
          type === "restaurant"
            ? ["food"]
            : type === "hotel"
              ? []
              : []; // attractions: keep empty, filters can rely on type/category

        return {
          id: place?.place_id || place?.cid || makeId(type, title, address),
          name: title,
          type,
          location: address,
          price: 0,
          rating,
          reviews,
          image,
          description: place?.description || "",
          category: type,
          tags,
          metadata: {
            place_id: place?.place_id,
            cid: place?.cid,
            gps_coordinates: place?.gps_coordinates,
            website: place?.website,
            phone: place?.phone,
            hours: place?.hours,
            type: place?.type,
            price_text: place?.price,
          },
        };
      };

      // Hotels: Hybrid approach - SerpAPI (images/ratings) + Amadeus (prices)
      // Step 1: Get hotels from Amadeus for prices (primary source)
      let amadeusHotels: any[] = [];
      try {
        amadeusHotels = await ctx.runAction(api.api.searchHotels, {
          cityName: searchQuery,
        });
        console.log(`[unifiedSearch] ✅ Amadeus found ${amadeusHotels?.length || 0} hotels`);
      } catch (error: any) {
        console.log("[unifiedSearch] ⚠️ Amadeus hotels error:", error?.message || error);
      }

      // Step 2: Get hotels from SerpAPI for images/ratings (enrichment)
      let serpHotels: any[] = [];
      if (SERPAPI_KEY) {
        try {
          const serpHotelPlaces = await serpApiMapsSearch(`hotels in ${searchQuery}`, SERPAPI_KEY);
          serpHotels = serpHotelPlaces.slice(0, limit * 2); // Get more to match with Amadeus
          console.log(`[unifiedSearch] ✅ SerpAPI found ${serpHotels.length} hotels`);
        } catch (error: any) {
          console.log("[unifiedSearch] ⚠️ SerpAPI hotels error:", error?.message || error);
        }
      }

      // Step 3: Create a map of SerpAPI hotels by name for quick lookup
      const serpMap = new Map<string, any>();
      for (const serpPlace of serpHotels) {
        const title = serpPlace?.title || serpPlace?.name || "";
        const key = title.toLowerCase().trim();
        if (key) serpMap.set(key, serpPlace);
      }

      // Step 4: Process Amadeus hotels and enrich with SerpAPI data
      const processedHotelNames = new Set<string>();
      for (const amadeusHotel of (amadeusHotels || []).slice(0, limit)) {
        const hotelName = (amadeusHotel.name || "Hotel").trim();
        const hotelNameLower = hotelName.toLowerCase();
        const hotelLocation = amadeusHotel.location || searchQuery;
        const hotelId = String(amadeusHotel.id);

        // Try to find matching SerpAPI hotel for image/rating
        let serpPlace: any = null;
        let serpDetails: any = null;
        for (const [key, value] of serpMap.entries()) {
          if (key.includes(hotelNameLower) || hotelNameLower.includes(key) || 
              hotelNameLower.split(/\s+/).some(word => key.includes(word) && word.length > 3)) {
            serpPlace = value;
            break;
          }
        }

        let hotelImage: string = amadeusHotel.image;
        if (serpPlace) {
          // Get detailed info from SerpAPI
          const serpTitle = serpPlace?.title || serpPlace?.name || hotelName;
          serpDetails = await getSerpApiPlaceDetails(serpTitle, hotelLocation, SERPAPI_KEY);
          hotelImage = await pickImage(serpTitle, hotelLocation, serpDetails || serpPlace);
        } else if (SERPAPI_KEY && (!hotelImage || !hotelImage.startsWith?.("http") || hotelImage.includes("example.com"))) {
          // Fallback: try to get details directly
          serpDetails = await getSerpApiPlaceDetails(hotelName, hotelLocation, SERPAPI_KEY);
          hotelImage = await pickImage(hotelName, hotelLocation, serpDetails || {});
        }

        if (!hotelImage || typeof hotelImage !== "string" || !hotelImage.startsWith("http")) {
          hotelImage = `https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1200&q=80&auto=format&fit=crop`;
        }

        const hotelPrice = Number(amadeusHotel.price || 0);
        console.log(`[unifiedSearch] 💰 Hotel "${hotelName}": Amadeus price = ${hotelPrice} VND`);
        
        allResults.push({
          id: hotelId,
          name: hotelName,
          type: "hotel",
          location: amadeusHotel.address || amadeusHotel.location || hotelLocation,
          price: hotelPrice,
          currency: "VND",
          rating: Number(serpDetails?.rating || serpPlace?.rating || amadeusHotel.rating || 0),
          reviews: typeof serpDetails?.reviews === "number" ? serpDetails.reviews : 
                   typeof serpPlace?.reviews === "number" ? serpPlace.reviews : undefined,
          image: hotelImage,
          description: serpDetails?.description || serpPlace?.description || amadeusHotel.description || "",
          category: "hotel",
          tags: amadeusHotel.tags || [],
          metadata: serpDetails ? { ...serpDetails, amadeus: amadeusHotel } : 
                   serpPlace ? { ...serpPlace, amadeus: amadeusHotel } : amadeusHotel.metadata,
        });
        processedHotelNames.add(hotelNameLower);
      }

      // Step 5: Add remaining SerpAPI hotels that weren't in Amadeus (without price)
      if (SERPAPI_KEY) {
        for (const serpPlace of serpHotels.slice(0, limit)) {
          const serpTitle = serpPlace?.title || serpPlace?.name || "";
          const serpTitleLower = serpTitle.toLowerCase().trim();
          if (processedHotelNames.has(serpTitleLower)) continue;

          const mappedHotel = await mapPlace(serpPlace, "hotel");
          allResults.push({
            ...mappedHotel,
            price: 0, // No price from Amadeus
            currency: "VND",
            type: "hotel",
          });
        }
      }

      // Attractions/Restaurants (SerpAPI) - optional if key exists
            if (SERPAPI_KEY) {
        const [attractionPlaces, restaurantPlaces] = await Promise.all([
          serpApiMapsSearch(`tourist attractions in ${searchQuery}`, SERPAPI_KEY),
          serpApiMapsSearch(`restaurants in ${searchQuery}`, SERPAPI_KEY),
        ]);

        for (const p of attractionPlaces.slice(0, limit)) allResults.push(await mapPlace(p, "attraction"));
        for (const p of restaurantPlaces.slice(0, limit)) allResults.push(await mapPlace(p, "restaurant"));
      } else {
        console.log("[unifiedSearch] ⚠️ SERPAPI_KEY missing - skipping attractions/restaurants enrichment");
            }
            
      // Flights (Amadeus) - only when origin/destination/date provided
      const origin = (args.origin || "").trim();
      const destination = (args.destination || "").trim();
      const departureDate = (args.departureDate || "").trim();
      const adults = args.adults || 1;

      console.log(`[unifiedSearch] ✈️ Flight search params: origin="${origin}", destination="${destination}", departureDate="${departureDate}", adults=${adults}`);

      if (origin && destination && departureDate) {
        try {
          console.log(`[unifiedSearch] ✈️ Calling Amadeus searchFlights...`);
          const flightData: any = await ctx.runAction(api.api.searchFlights, {
            origin,
            destination,
            departureDate,
            adults,
          });

          const offers = flightData?.data || [];
          const carriers = flightData?.dictionaries?.carriers || {};
          const flightImage = "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=1200&q=80&auto=format&fit=crop";

          console.log(`[unifiedSearch] ✈️ Amadeus returned ${offers.length} flight offers`);

          for (const offer of offers.slice(0, limit)) {
            const itin = offer?.itineraries?.[0];
            const segments = itin?.segments || [];
            const firstSeg = segments?.[0];
            const lastSeg = segments?.[segments.length - 1];
            const carrierCode = firstSeg?.carrierCode || firstSeg?.operating?.carrierCode || "XX";
            const airlineName = carriers[carrierCode] || carrierCode;
            const totalPrice = Number(offer?.price?.total || 0);
            const currency = offer?.price?.currency || "USD";
            const duration = itin?.duration || "";
            const stops = Math.max(0, segments.length - 1);
            
            console.log(`[unifiedSearch] ✈️ Flight: ${airlineName} ${origin}→${destination}, Price: ${totalPrice} ${currency}, Duration: ${duration}, Stops: ${stops}`);
            
            allResults.push({
              id: String(offer.id || `flight_${carrierCode}_${totalPrice}`),
              name: `${airlineName} • ${origin} → ${destination}`,
              type: "flight",
              location: `${origin} → ${destination}`,
              price: totalPrice,
              currency,
              rating: 0,
              image: flightImage,
              description: `Khởi hành: ${firstSeg?.departure?.at || ""} • Đến: ${lastSeg?.arrival?.at || ""} • Thời lượng: ${duration} • Dừng: ${stops}`,
              category: "flight",
              tags: [],
              metadata: { offer },
            });
          }
        } catch (error: any) {
          console.log("[unifiedSearch] ⚠️ Flights (Amadeus) error:", error?.message || error);
        }
      } else {
        console.log(`[unifiedSearch] ⚠️ Flight search skipped: missing required params (origin="${origin}", destination="${destination}", departureDate="${departureDate}")`);
      }

        // Step 2.5: Filter results based on interests/category
        let filteredResults = allResults;
        
        console.log(`\n[unifiedSearch] 📊 TOTAL RESULTS BEFORE FILTERING: ${allResults.length}`);
        console.log(`[unifiedSearch] Results breakdown:`);
        const resultsByType = allResults.reduce((acc: any, r: any) => {
          acc[r.type] = (acc[r.type] || 0) + 1;
          return acc;
        }, {});
        console.log(`[unifiedSearch]`, resultsByType);
        console.log(`[unifiedSearch] Sample results (first 3):`);
        allResults.slice(0, 3).forEach((r: any, i: number) => {
          console.log(`[unifiedSearch]   ${i + 1}. ${r.name} (${r.type}) - Image: ${r.image?.substring(0, 80) || 'NO IMAGE'}`);
        });
        console.log(`[unifiedSearch] Filters applied:`, filters);
        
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

      // Step 3: Apply pagination to filtered results
      const totalFiltered = filteredResults.length;
      const startIndex = (page - 1) * limit;
      const endIndex = startIndex + limit;
      const paginatedResults = filteredResults.slice(startIndex, endIndex);
      
      console.log(`\n[unifiedSearch] 📄 PAGINATION:`);
      console.log(`[unifiedSearch] Filtered results: ${filteredResults.length}`);
      console.log(`[unifiedSearch] Page ${page}, Limit ${limit}`);
      console.log(`[unifiedSearch] Returning ${paginatedResults.length} results`);
      console.log(`[unifiedSearch] Has more: ${filteredResults.length > page * limit}`);
      console.log(`[unifiedSearch] Final results with images:`);
      paginatedResults.forEach((r: any, i: number) => {
        console.log(`[unifiedSearch]   ${i + 1}. ${r.name} (${r.type})`);
        console.log(`[unifiedSearch]      Location: ${r.location}`);
        console.log(`[unifiedSearch]      Image: ${r.image?.substring(0, 100) || 'NO IMAGE'}`);
        console.log(`[unifiedSearch]      Image valid: ${r.image && r.image.startsWith('http') && !r.image.includes('example.com')}`);
      });
      console.log(`[unifiedSearch] ==========================================\n`);
      
      console.log(`[unifiedSearch] Pagination: page=${page}, limit=${limit}, total=${totalFiltered}, showing ${paginatedResults.length} items`);

      // Step 4: Save to cache (strip to schema) - include currency for flights/hotels
      const resultsToCache = filteredResults.map((item: any) => ({
        id: String(item.id),
        name: String(item.name),
        type: String(item.type),
        location: String(item.location || ""),
        price: Number(item.price || 0),
        currency: item.currency || "VND", // Include currency for proper display
        rating: Number(item.rating || 0),
        reviews: typeof item.reviews === "number" ? item.reviews : undefined,
        image: String(item.image || ""),
        description: String(item.description || ""),
        category: item.category ? String(item.category) : undefined,
        tags: Array.isArray(item.tags) ? item.tags : undefined,
        metadata: item.metadata,
      }));

      // Only save if no obvious mock images
      const hasMockImages = resultsToCache.some((item: any) =>
        item.image && typeof item.image === "string" && item.image.includes("example.com")
      );
      if (resultsToCache.length > 0 && !hasMockImages) {
        try {
          await ctx.runMutation(api.searchCache.saveSearchCache, {
            query: searchQuery,
            filters,
            results: resultsToCache,
          });
          console.log(`[unifiedSearch] 💾 Saved ${resultsToCache.length} results to cache`);
        } catch (error: any) {
          console.error("[unifiedSearch] ❌ Error saving to cache:", error.message || error);
        }
      }

      return {
        results: paginatedResults,
        fromCache: false,
        page: page,
        limit: limit,
        total: totalFiltered,
        hasMore: endIndex < totalFiltered,
      };
  },
});
