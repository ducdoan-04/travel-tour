/**
 * AI Service - Handles AI API integration
 * Currently uses mock responses for development
 * TODO: Integrate with OpenAI or Anthropic API
 */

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

/**
 * Send message to AI and get response
 * Currently returns mock responses
 */
export async function sendMessageToAI(
  messages: AIMessage[],
  userPreferences?: {
    budget?: number;
    interests?: string[];
    currency?: string;
  }
): Promise<AIResponse> {
  // TODO: Replace with actual AI API call
  // For now, return mock responses based on user input
  
  const lastMessage = messages[messages.length - 1]?.content.toLowerCase() || '';
  
  // Mock delay to simulate API call
  await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 1000));

  // Mock responses based on keywords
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
        {
          id: 'rec-2',
          name: 'Bà Nà Hills',
          type: 'attraction',
          location: 'Bà Nà Hills, Đà Nẵng',
          price: 800000,
          rating: 4.6,
          image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800',
          description: 'Khu du lịch nổi tiếng với cáp treo và Cầu Vàng',
        },
        {
          id: 'rec-3',
          name: 'Nhà hàng La Maison 1888',
          type: 'restaurant',
          location: 'InterContinental Đà Nẵng',
          price: 500000,
          rating: 4.9,
          image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800',
          description: 'Nhà hàng Pháp sang trọng với view biển',
        },
      ],
    };
  }

  if (lastMessage.includes('hà nội') || lastMessage.includes('ha noi')) {
    return {
      message: 'Hà Nội có rất nhiều điểm tham quan thú vị! Dưới đây là một số gợi ý:',
      recommendations: [
        {
          id: 'rec-4',
          name: 'Khách sạn Grand Plaza Hà Nội',
          type: 'hotel',
          location: 'Hà Nội, Việt Nam',
          price: 1500000,
          rating: 4.5,
          image: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800',
          description: 'Khách sạn 4 sao tại trung tâm Hà Nội',
        },
        {
          id: 'rec-5',
          name: 'Chùa Một Cột',
          type: 'attraction',
          location: 'Hà Nội, Việt Nam',
          rating: 4.7,
          image: 'https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=800',
          description: 'Di tích lịch sử nổi tiếng của Hà Nội',
        },
      ],
    };
  }

  if (lastMessage.includes('lịch trình') || lastMessage.includes('itinerary') || lastMessage.includes('kế hoạch')) {
    return {
      message: 'Tôi đã tạo một lịch trình 3 ngày cho bạn. Bạn có muốn xem chi tiết không?',
      itinerary: {
        days: [
          {
            day: 1,
            activities: [
              { name: 'Check-in khách sạn', time: '14:00' },
              { name: 'Tham quan Bà Nà Hills', time: '15:00' },
              { name: 'Ăn tối tại nhà hàng', time: '19:00' },
            ],
          },
          {
            day: 2,
            activities: [
              { name: 'Tham quan bãi biển', time: '09:00' },
              { name: 'Tham quan chợ đêm', time: '18:00' },
            ],
          },
          {
            day: 3,
            activities: [
              { name: 'Check-out', time: '12:00' },
            ],
          },
        ],
      },
    };
  }

  // Default response
  return {
    message: 'Cảm ơn bạn đã hỏi! Tôi có thể giúp bạn:\n\n• Tìm khách sạn phù hợp\n• Lập kế hoạch chuyến đi\n• Gợi ý điểm tham quan\n• Tìm nhà hàng ngon\n\nBạn muốn tìm hiểu điều gì?',
  };
}

/**
 * Generate itinerary from AI conversation
 */
export async function generateItinerary(
  conversationId: string,
  preferences?: {
    destination?: string;
    duration?: number;
    budget?: number;
  }
): Promise<any> {
  // TODO: Implement actual itinerary generation
  await new Promise(resolve => setTimeout(resolve, 1500));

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
          {
            id: 'act-2',
            name: 'Tham quan Bà Nà Hills',
            type: 'attraction',
            time: '15:00',
            duration: 240,
          },
        ],
      },
    ],
  };
}

/**
 * Extract recommendations from AI response
 */
export function extractRecommendations(response: string): AIRecommendation[] {
  // TODO: Implement actual recommendation extraction from AI response
  // For now, return empty array
  return [];
}

