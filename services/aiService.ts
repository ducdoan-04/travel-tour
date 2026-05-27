/**
 * AI Service - Handles Google Gemini API integration
 * Uses Google Gemini for AI chat and recommendations
 */

import { GoogleGenerativeAI } from '@google/generative-ai';

interface AIMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface AIRecommendation {
  id: string;
  name: string;
  type: 'hotel' | 'attraction' | 'restaurant' | 'flight' | 'transport';
  location: string;
  price?: number;
  rating?: number;
  image?: string;
  description?: string;
}

interface AIResponse {
  message: string;
  recommendations?: AIRecommendation[];
  itinerary?: any;
}

// Initialize Gemini AI
function getGeminiClient() {
  const apiKey = process.env.EXPO_PUBLIC_GEMINI_API_KEY || process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn('GEMINI_API_KEY is not set in environment variables. Using fallback mode.');
    // Don't throw error, will use fallback recommendations
    return null;
  }
  return new GoogleGenerativeAI(apiKey);
}

/**
 * Send message to AI and get response using Google Gemini
 */
export async function sendMessageToAI(
  messages: AIMessage[],
  userContext?: {
    budget?: number;
    interests?: string[];
    currency?: string;
    pastTrips?: Array<{
      destination: string;
      status: string;
      startDate: string;
      endDate: string;
    }>;
    cachedData?: string;
  }
): Promise<AIResponse> {
  try {
    const genAI = getGeminiClient();
    if (!genAI) {
      // Fallback mode - return recommendations based on user message
      console.log('Gemini client not available, using fallback mode');
      const lastMessageContent = messages[messages.length - 1]?.content.toLowerCase() || '';
      return getFallbackResponse(lastMessageContent);
    }
    


    // Build system prompt with user context
    let contextInfo = '';
    if (userContext) {
      if (userContext.budget) {
        contextInfo += `Ngân sách: ${userContext.budget.toLocaleString('vi-VN')} ${userContext.currency || 'VND'}\n`;
      }
      if (userContext.interests && userContext.interests.length > 0) {
        contextInfo += `Sở thích: ${userContext.interests.join(', ')}\n`;
      }
      if (userContext.pastTrips && userContext.pastTrips.length > 0) {
        contextInfo += `\nCác chuyến đi trước đây:\n`;
        userContext.pastTrips.forEach((trip, index) => {
          contextInfo += `${index + 1}. ${trip.destination} (${trip.startDate} - ${trip.endDate}) - ${trip.status}\n`;
        });
      }
      if (userContext.cachedData) {
        contextInfo += `\n\nCƠ SỞ DỮ LIỆU ĐỊA PHƯƠNG (HÃY ƯU TIÊN SỬ DỤNG CÁC ĐỊA ĐIỂM NÀY KHI GỢI Ý DỰA TRÊN NGỮ CẢNH):\n${userContext.cachedData}\n`;
      }
    }

    const systemPrompt = `Bạn là một trợ lý AI du lịch chuyên nghiệp, giúp người dùng lập kế hoạch chuyến đi và tìm kiếm các dịch vụ du lịch tại Việt Nam.

Nhiệm vụ của bạn:
1. Trả lời câu hỏi về du lịch một cách thân thiện và hữu ích
2. Đề xuất khách sạn, điểm tham quan, nhà hàng phù hợp dựa trên yêu cầu của người dùng, ĐẶC BIỆT LÀ CÁC DỮ LIỆU TỪ CƠ SỞ DỮ LIỆU ĐỊA PHƯƠNG NẾU CÓ.
3. Giúp lập kế hoạch lịch trình chuyến đi CHI TIẾT theo từng ngày, bao gồm:
   - Thời gian cụ thể cho mỗi hoạt động
   - Địa điểm rõ ràng
   - Gợi ý khách sạn, nhà hàng, điểm tham quan
   - Thứ tự hợp lý để tiết kiệm thời gian di chuyển
4. Tư vấn dựa trên ngân sách, sở thích và lịch sử du lịch của người dùng
5. Khi đề xuất, hãy cung cấp thông tin cụ thể: tên, địa điểm, giá (nếu có), đánh giá

${contextInfo}

QUAN TRỌNG:
- Khi người dùng yêu cầu tạo lộ trình/lịch trình, bạn PHẢI tạo một lộ trình CHI TIẾT theo từng ngày
- Mỗi ngày nên có: buổi sáng, buổi trưa, buổi chiều, buổi tối với các hoạt động cụ thể
- Đề xuất khách sạn phù hợp với ngân sách
- Đề xuất nhà hàng địa phương ngon
- Đề xuất điểm tham quan nổi tiếng và phù hợp
- Sắp xếp lịch trình hợp lý để không phải di chuyển quá nhiều

Khi đề xuất các địa điểm, khách sạn, nhà hàng, hãy format theo cách dễ hiểu và có thể extract được thông tin.
Hãy trả lời bằng tiếng Việt, chi tiết và thực tế.`;

    const model = genAI.getGenerativeModel({ 
      model: 'gemini-1.5-flash',
      systemInstruction: {
        role: "system",
        parts: [{ text: systemPrompt }]
      }
    });

    // Convert messages to Gemini format
    const chatHistory = messages.slice(0, -1).map(msg => ({
      role: msg.role === 'user' ? 'user' : 'model',
      parts: [{ text: msg.content }],
    }));

    const currentMessage = messages[messages.length - 1]?.content || '';

    // Start chat with history
    const chat = model.startChat({
      history: chatHistory,
    });

    // Send message
    const result = await chat.sendMessage(currentMessage);
    const response = await result.response;
    const text = response.text();

    // Try to extract recommendations from response
    // For now, return the message and let the system handle recommendations separately
    return {
      message: text,
      recommendations: extractRecommendationsFromText(text),
    };
  } catch (error: any) {
    console.error('Gemini API error:', error);
    
    // Handle quota exceeded error (429) - retry with delay or use fallback
    if (error.status === 429) {
      console.warn('Quota exceeded, using fallback response');
      const lastMessageContent = messages[messages.length - 1]?.content.toLowerCase() || '';
      return getFallbackResponse(lastMessageContent);
    }
    
    // Enhanced fallback recommendations based on user message
    const lastMessageContent = messages[messages.length - 1]?.content.toLowerCase() || '';
    return getFallbackResponse(lastMessageContent);
  }
}

/**
 * Get fallback response when AI service is unavailable
 */
function getFallbackResponse(lastMessageContent: string): AIResponse {
  if (lastMessageContent.includes('đà nẵng') || lastMessageContent.includes('da nang')) {
      return {
        message: 'Đà Nẵng là một điểm đến tuyệt vời! Dựa trên sở thích của bạn, tôi đề xuất các địa điểm sau:',
        recommendations: [
          {
            id: 'rec-1',
            name: 'InterContinental Đà Nẵng',
            type: 'hotel',
            location: 'Đà Nẵng, Việt Nam',
            price: 2500000,
            rating: 4.8,
            image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800',
            description: 'Khách sạn 5 sao với view biển tuyệt đẹp',
          },
          {
            id: 'rec-2',
            name: 'Cầu Rồng Đà Nẵng',
            type: 'attraction',
            location: 'Đà Nẵng, Việt Nam',
            rating: 4.7,
            image: 'https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=800',
            description: 'Biểu tượng của thành phố Đà Nẵng',
          },
          {
            id: 'rec-3',
            name: 'Bà Nà Hills',
            type: 'attraction',
            location: 'Đà Nẵng, Việt Nam',
            price: 800000,
            rating: 4.9,
            image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800',
            description: 'Khu du lịch trên núi với cáp treo dài nhất thế giới',
          },
        ],
      };
    }
    
    if (lastMessageContent.includes('hà nội') || lastMessageContent.includes('ha noi') || lastMessageContent.includes('hanoi')) {
      return {
        message: 'Hà Nội - thủ đô nghìn năm văn hiến! Tôi đề xuất các địa điểm sau:',
        recommendations: [
          {
            id: 'rec-4',
            name: 'Lotte Center Hanoi',
            type: 'hotel',
            location: 'Hà Nội, Việt Nam',
            price: 2000000,
            rating: 4.6,
            image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800',
            description: 'Khách sạn 5 sao tại trung tâm Hà Nội',
          },
          {
            id: 'rec-5',
            name: 'Văn Miếu - Quốc Tử Giám',
            type: 'attraction',
            location: 'Hà Nội, Việt Nam',
            price: 30000,
            rating: 4.8,
            image: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800',
            description: 'Di tích lịch sử văn hóa nổi tiếng',
          },
        ],
      };
    }
    
    if (lastMessageContent.includes('phú quốc') || lastMessageContent.includes('phu quoc')) {
      return {
        message: 'Phú Quốc - đảo ngọc xinh đẹp! Tôi đề xuất các địa điểm sau:',
        recommendations: [
          {
            id: 'rec-6',
            name: 'JW Marriott Phú Quốc',
            type: 'hotel',
            location: 'Phú Quốc, Việt Nam',
            price: 5000000,
            rating: 4.9,
            image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800',
            description: 'Resort 5 sao sang trọng bên bờ biển',
          },
          {
            id: 'rec-7',
            name: 'Bãi Sao',
            type: 'attraction',
            location: 'Phú Quốc, Việt Nam',
            rating: 4.7,
            image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800',
            description: 'Bãi biển đẹp với cát trắng mịn',
          },
        ],
      };
    }

    return {
      message: 'Xin chào! Tôi là trợ lý AI du lịch của bạn. Tôi có thể giúp bạn:\n\n• Tìm khách sạn phù hợp\n• Lập kế hoạch chuyến đi\n• Gợi ý điểm tham quan\n• Tìm nhà hàng ngon\n\nHãy cho tôi biết bạn muốn đi đâu hoặc cần tư vấn gì nhé!',
      recommendations: [],
    };
}

/**
 * Extract recommendations from AI text response
 * This is a simple parser - can be improved with better NLP
 */
function extractRecommendationsFromText(text: string): AIRecommendation[] {
  const recommendations: AIRecommendation[] = [];
  
  // Improved pattern matching for recommendations
  const lowerText = text.toLowerCase();
  
  // Extract destination from text
  const destinationPattern = /(?:ở|tại|đến|tới)\s+([A-Za-zÀ-ỹ\s]+?)(?:\s|,|\.|$)/gi;
  const destinationMatch = destinationPattern.exec(text);
  const location = destinationMatch ? destinationMatch[1].trim() : 'Việt Nam';
  
  // Look for hotel mentions with better patterns
  const hotelPatterns = [
    /(?:khách sạn|hotel|resort)\s+([A-Za-zÀ-ỹ0-9\s&]+?)(?:\s|,|\.|$)/gi,
    /([A-Za-zÀ-ỹ\s]+)\s+(?:là|khách sạn|hotel|resort)/gi,
  ];
  
  for (const pattern of hotelPatterns) {
    const matches = text.matchAll(pattern);
    for (const match of matches) {
      const name = match[1]?.trim();
      if (name && name.length > 3 && name.length < 50) {
        recommendations.push({
          id: `rec-${Date.now()}-${recommendations.length}`,
          name: name,
          type: 'hotel',
          location: location,
          rating: 4.5,
          price: undefined,
          image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800',
        });
      }
    }
  }
  
  // Look for attraction mentions
  const attractionPatterns = [
    /(?:điểm tham quan|attraction|thắng cảnh|di tích|bảo tàng|chùa|nhà thờ)\s+([A-Za-zÀ-ỹ\s]+?)(?:\s|,|\.|$)/gi,
    /([A-Za-zÀ-ỹ\s]+)\s+(?:là|điểm tham quan|thắng cảnh)/gi,
  ];
  
  for (const pattern of attractionPatterns) {
    const matches = text.matchAll(pattern);
    for (const match of matches) {
      const name = match[1]?.trim();
      if (name && name.length > 3 && name.length < 50) {
        recommendations.push({
          id: `rec-${Date.now()}-${recommendations.length}`,
          name: name,
          type: 'attraction',
          location: location,
          rating: 4.5,
          image: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800',
        });
      }
    }
  }
  
  // Look for restaurant mentions
  const restaurantPatterns = [
    /(?:nhà hàng|restaurant|quán|cửa hàng)\s+([A-Za-zÀ-ỹ\s]+?)(?:\s|,|\.|$)/gi,
    /([A-Za-zÀ-ỹ\s]+)\s+(?:là|nhà hàng|restaurant)/gi,
  ];
  
  for (const pattern of restaurantPatterns) {
    const matches = text.matchAll(pattern);
    for (const match of matches) {
      const name = match[1]?.trim();
      if (name && name.length > 3 && name.length < 50) {
        recommendations.push({
          id: `rec-${Date.now()}-${recommendations.length}`,
          name: name,
          type: 'restaurant',
          location: location,
          rating: 4.5,
          image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800',
        });
      }
    }
  }
  
  // Remove duplicates based on name
  const uniqueRecommendations = recommendations.filter((rec, index, self) =>
    index === self.findIndex((r) => r.name.toLowerCase() === rec.name.toLowerCase())
  );
  
  return uniqueRecommendations.slice(0, 6); // Limit to 6 recommendations
}

/**
 * Generate itinerary from AI conversation using Gemini
 */
export async function generateItinerary(
  conversationId: string,
  preferences?: {
    destination?: string;
    duration?: number;
    budget?: number;
  }
): Promise<any> {
  try {
    const genAI = getGeminiClient();
    if (!genAI) throw new Error("Gemini API not available");
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const prompt = `Tạo một lịch trình du lịch chi tiết cho chuyến đi với thông tin sau:
- Điểm đến: ${preferences?.destination || 'Đà Nẵng'}
- Thời gian: ${preferences?.duration || 3} ngày
- Ngân sách: ${preferences?.budget ? preferences.budget.toLocaleString('vi-VN') + ' VND' : 'Không giới hạn'}

Hãy tạo lịch trình theo format JSON:
{
  "destination": "...",
  "duration": ...,
  "days": [
    {
      "day": 1,
      "date": "YYYY-MM-DD",
      "activities": [
        {
          "id": "act-1",
          "name": "...",
          "type": "hotel|attraction|restaurant|transport",
          "time": "HH:MM",
          "duration": ... (minutes),
          "location": "...",
          "description": "..."
        }
      ]
    }
  ]
}

Chỉ trả về JSON, không có text thêm.`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    // Try to parse JSON from response
    try {
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
    } catch (e) {
      console.error('Failed to parse itinerary JSON:', e);
    }

    // Fallback to default itinerary
    return {
      destination: preferences?.destination || 'Đà Nẵng',
      duration: preferences?.duration || 3,
      days: [
        {
          day: 1,
          date: new Date().toISOString().split('T')[0],
          activities: [
            {
              id: 'act-1',
              name: 'Check-in khách sạn',
              type: 'hotel',
              time: '14:00',
              duration: 60,
            },
          ],
        },
      ],
    };
  } catch (error: any) {
    console.error('Gemini API error:', error);
    
    // Fallback to default itinerary
    return {
      destination: preferences?.destination || 'Đà Nẵng',
      duration: preferences?.duration || 3,
      days: [
        {
          day: 1,
          date: new Date().toISOString().split('T')[0],
          activities: [
            {
              id: 'act-1',
              name: 'Check-in khách sạn',
              type: 'hotel',
              time: '14:00',
              duration: 60,
            },
          ],
        },
      ],
    };
  }
}

/**
 * Extract recommendations from AI response
 */
export function extractRecommendations(response: string): AIRecommendation[] {
  // TODO: Implement actual recommendation extraction from AI response
  // For now, return empty array
  return [];
}

