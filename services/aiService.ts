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
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not set in environment variables');
  }
  return new GoogleGenerativeAI(apiKey);
}

/**
 * Send message to AI and get response using Google Gemini
 */
export async function sendMessageToAI(
  messages: AIMessage[],
  userPreferences?: {
    budget?: number;
    interests?: string[];
    currency?: string;
  }
): Promise<AIResponse> {
  try {
    const genAI = getGeminiClient();
    const model = genAI.getGenerativeModel({ model: 'gemini-pro' });

    // Build system prompt with user preferences
    const systemPrompt = `Bạn là một trợ lý AI du lịch chuyên nghiệp, giúp người dùng lập kế hoạch chuyến đi và tìm kiếm các dịch vụ du lịch tại Việt Nam.

Nhiệm vụ của bạn:
1. Trả lời câu hỏi về du lịch một cách thân thiện và hữu ích
2. Đề xuất khách sạn, điểm tham quan, nhà hàng phù hợp
3. Giúp lập kế hoạch lịch trình chuyến đi
4. Tư vấn dựa trên ngân sách và sở thích của người dùng

${userPreferences?.budget ? `Ngân sách: ${userPreferences.budget.toLocaleString('vi-VN')} ${userPreferences.currency || 'VND'}` : ''}
${userPreferences?.interests && userPreferences.interests.length > 0 ? `Sở thích: ${userPreferences.interests.join(', ')}` : ''}

Hãy trả lời bằng tiếng Việt, ngắn gọn và thực tế.`;

    // Convert messages to Gemini format
    const chatHistory = messages.slice(0, -1).map(msg => ({
      role: msg.role === 'user' ? 'user' : 'model',
      parts: [{ text: msg.content }],
    }));

    const currentMessage = messages[messages.length - 1]?.content || '';

    // Start chat with history
    const chat = model.startChat({
      history: chatHistory,
      systemInstruction: systemPrompt,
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
    
    // Fallback to mock if API fails
    const lastMessage = messages[messages.length - 1]?.content.toLowerCase() || '';
    
    if (lastMessage.includes('đà nẵng') || lastMessage.includes('da nang')) {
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
        ],
      };
    }

    return {
      message: 'Xin lỗi, tôi gặp sự cố kỹ thuật. Vui lòng thử lại sau. Tôi có thể giúp bạn:\n\n• Tìm khách sạn phù hợp\n• Lập kế hoạch chuyến đi\n• Gợi ý điểm tham quan\n• Tìm nhà hàng ngon',
    };
  }

}

/**
 * Extract recommendations from AI text response
 * This is a simple parser - can be improved with better NLP
 */
function extractRecommendationsFromText(text: string): AIRecommendation[] {
  const recommendations: AIRecommendation[] = [];
  
  // Simple pattern matching for common recommendation formats
  // This can be improved with more sophisticated parsing
  
  // Look for hotel mentions
  const hotelPattern = /(?:khách sạn|hotel)\s+([A-Za-zÀ-ỹ\s]+)/gi;
  const hotelMatches = text.matchAll(hotelPattern);
  for (const match of hotelMatches) {
    recommendations.push({
      id: `rec-${Date.now()}-${recommendations.length}`,
      name: match[1].trim(),
      type: 'hotel',
      location: 'Việt Nam',
      rating: 4.5,
    });
  }
  
  // Look for attraction mentions
  const attractionPattern = /(?:điểm tham quan|attraction|thắng cảnh)\s+([A-Za-zÀ-ỹ\s]+)/gi;
  const attractionMatches = text.matchAll(attractionPattern);
  for (const match of attractionMatches) {
    recommendations.push({
      id: `rec-${Date.now()}-${recommendations.length}`,
      name: match[1].trim(),
      type: 'attraction',
      location: 'Việt Nam',
      rating: 4.5,
    });
  }
  
  return recommendations.slice(0, 5); // Limit to 5 recommendations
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
    const model = genAI.getGenerativeModel({ model: 'gemini-pro' });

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

