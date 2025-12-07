import { COLORS } from '@/constants/theme';
import { User } from '@clerk/clerk-expo';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState, useEffect, useRef } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Platform,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useAction, useMutation, useQuery } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { Id } from 'convex/values';
import ChatMessage from '@/components/ai/chat-message';
import RecommendationCard from '@/components/ai/recommendation-card';
import QuickActions from '@/components/ai/quick-actions';
import QuickSuggestions from '@/components/ai/quick-suggestions';
import ConversationList from '@/components/ai/conversation-list';

interface AIChatWebProps {
  user: User | null | undefined;
  convexUser: any;
}

interface Message {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: string;
  recommendations?: Recommendation[];
}

interface Recommendation {
  id: string;
  name: string;
  type: 'hotel' | 'attraction' | 'restaurant' | 'flight';
  location: string;
  price?: number;
  rating?: number;
  image?: string;
  description?: string;
}

interface Conversation {
  id: string;
  title: string;
  lastMessage: string;
  timestamp: string;
  unread?: boolean;
}

export default function AIChatWeb({ user, convexUser }: AIChatWebProps) {
  const router = useRouter();
  const [inputText, setInputText] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [currentConversationId, setCurrentConversationId] = useState<Id<'aiConversations'> | null>(null);
  const scrollViewRef = useRef<ScrollView>(null);

  // Convex hooks
  const sendMessage = useAction(api.aiActions.sendMessage);
  const createConversation = useMutation(api.ai.createConversation);
  const getUserConversations = useQuery(
    api.ai.getUserConversations,
    convexUser?._id ? { userId: convexUser._id } : 'skip'
  );
  const currentConversation = useQuery(
    api.ai.getConversation,
    currentConversationId ? { conversationId: currentConversationId } : 'skip'
  );

  // Transform conversations for UI
  const conversations: Conversation[] = (getUserConversations || []).map((conv: any) => ({
    id: conv._id,
    title: conv.title || conv.messages[0]?.text?.substring(0, 30) || 'Cuộc trò chuyện mới',
    lastMessage: conv.messages[conv.messages.length - 1]?.text || '',
    timestamp: new Date(conv.updatedAt).toLocaleDateString('vi-VN'),
    unread: false,
  }));

  // Mock quick suggestions
  const quickSuggestions = [
    'Gợi ý điểm đến cho kỳ nghỉ 3 ngày ở Đà Nẵng',
    'Lập kế hoạch du lịch Phú Quốc',
    'Khách sạn tốt ở Hà Nội giá dưới 2 triệu',
    'Điểm tham quan nổi tiếng ở Sài Gòn',
  ];

  // Load messages from current conversation
  useEffect(() => {
    if (currentConversation) {
      const transformedMessages: Message[] = currentConversation.messages.map((msg: any) => ({
        id: msg.id,
        text: msg.text,
        isUser: msg.isUser,
        timestamp: new Date(msg.timestamp).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
      }));
      setMessages(transformedMessages);
    } else if (!currentConversationId && messages.length === 0) {
      // Initial welcome message
      setMessages([
        {
          id: 'welcome',
          text: 'Xin chào! Tôi là trợ lý AI du lịch của bạn. Tôi có thể giúp bạn lập kế hoạch chuyến đi, tìm khách sạn, điểm tham quan và nhiều hơn nữa. Bạn muốn tìm hiểu điều gì?',
          isUser: false,
          timestamp: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    }
  }, [currentConversation, currentConversationId]);

  // Auto scroll to bottom
  useEffect(() => {
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 100);
  }, [messages, isTyping]);

  // Remove input focus outline on web
  useEffect(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      const style = document.createElement('style');
      style.textContent = `
        input:focus, textarea:focus {
          outline: none !important;
          border-color: ${COLORS.primary} !important;
          box-shadow: 0 0 0 2px ${COLORS.primary}20 !important;
        }
      `;
      document.head.appendChild(style);
      return () => {
        document.head.removeChild(style);
      };
    }
  }, []);

  const handleSendMessage = async () => {
    if (!inputText.trim() || !convexUser?._id) {
      Alert.alert('Lỗi', 'Vui lòng đăng nhập để sử dụng AI chat');
      return;
    }

    const messageText = inputText.trim();
    setInputText('');
    setIsTyping(true);

    try {
      // Create conversation if needed
      let conversationId = currentConversationId;
      if (!conversationId) {
        conversationId = await createConversation({
          userId: convexUser._id as Id<'users'>,
          title: messageText.substring(0, 50),
        });
        setCurrentConversationId(conversationId);
      }

      // Send message to AI
      const response = await sendMessage({
        conversationId,
        message: messageText,
        userId: convexUser._id as Id<'users'>,
      });

      // Add user message and AI response to local state
      const userMessage: Message = {
        id: `msg-${Date.now()}-user`,
        text: messageText,
        isUser: true,
        timestamp: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
      };

      const aiMessage: Message = {
        id: `msg-${Date.now()}-ai`,
        text: response.message.text,
        isUser: false,
        timestamp: new Date(response.message.timestamp).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
        recommendations: response.recommendations?.map((rec: any) => ({
          id: rec.id,
          name: rec.name,
          type: rec.type,
          location: rec.location || '',
          price: rec.price,
          rating: rec.rating,
          image: rec.image,
          description: rec.description,
        })),
      };

      setMessages((prev) => [...prev, userMessage, aiMessage]);
    } catch (error: any) {
      Alert.alert('Lỗi', error.message || 'Không thể gửi tin nhắn. Vui lòng thử lại.');
    } finally {
      setIsTyping(false);
    }
  };

  const handleSelectSuggestion = (suggestion: string) => {
    setInputText(suggestion);
  };

  const handleSelectConversation = (conversationId: string) => {
    setCurrentConversationId(conversationId);
    // Load conversation messages (mock)
    setMessages([
      {
        id: '1',
        text: 'Đây là cuộc trò chuyện về ' + conversations.find((c) => c.id === conversationId)?.title,
        isUser: false,
        timestamp: '10:00',
      },
    ]);
  };

  const handleNewChat = () => {
    setCurrentConversationId(null);
    setMessages([
      {
        id: '1',
        text: 'Xin chào! Tôi là trợ lý AI du lịch của bạn. Tôi có thể giúp bạn lập kế hoạch chuyến đi, tìm khách sạn, điểm tham quan và nhiều hơn nữa. Bạn muốn tìm hiểu điều gì?',
        isUser: false,
        timestamp: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
  };

  const quickActions = [
    {
      id: '1',
      label: 'Thêm vào chuyến đi',
      icon: 'add-circle-outline' as const,
      onPress: () => console.log('Add to trip'),
    },
    {
      id: '2',
      label: 'Tạo lịch trình',
      icon: 'calendar-outline' as const,
      onPress: () => console.log('Create itinerary'),
    },
    {
      id: '3',
      label: 'Tìm kiếm tương tự',
      icon: 'search-outline' as const,
      onPress: () => console.log('Search similar'),
    },
  ];

  return (
    <View style={styles.container}>
      {/* Top Navigation */}
      <View style={styles.topNav}>
        <View style={styles.topNavContent}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={COLORS.text} />
          </TouchableOpacity>
          <View style={styles.topNavTitle}>
            <Ionicons name="sparkles" size={24} color={COLORS.primary} />
            <Text style={styles.topNavTitleText}>AI Travel Assistant</Text>
          </View>
          <View style={styles.topNavActions}>
            <TouchableOpacity style={styles.topNavButton}>
              <Ionicons name="settings-outline" size={24} color={COLORS.text} />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <View style={styles.content}>
        {/* Conversation List Sidebar */}
        <ConversationList
          conversations={conversations}
          selectedId={currentConversationId || undefined}
          onSelect={handleSelectConversation}
          onNewChat={handleNewChat}
        />

        {/* Chat Area */}
        <View style={styles.chatArea}>
          {messages.length === 1 && messages[0].isUser === false && (
            <QuickSuggestions
              suggestions={quickSuggestions}
              onSelect={handleSelectSuggestion}
            />
          )}

          <ScrollView
            ref={scrollViewRef}
            style={styles.messagesContainer}
            contentContainerStyle={styles.messagesContent}
          >
            {messages.map((message) => (
              <View key={message.id}>
                <ChatMessage
                  message={message.text}
                  isUser={message.isUser}
                  timestamp={message.timestamp}
                />
                {message.recommendations && message.recommendations.length > 0 && (
                  <View style={styles.recommendationsContainer}>
                    {message.recommendations.map((rec) => (
                      <RecommendationCard
                        key={rec.id}
                        id={rec.id}
                        name={rec.name}
                        type={rec.type}
                        location={rec.location}
                        price={rec.price}
                        rating={rec.rating}
                        description={rec.description}
                        onPress={() => router.push(`/item-details?id=${rec.id}&type=${rec.type}`)}
                        onAddToTrip={() => console.log('Add to trip', rec.id)}
                        onBook={() => router.push(`/booking?itemId=${rec.id}&type=${rec.type}`)}
                      />
                    ))}
                  </View>
                )}
                {message.isUser === false && message.recommendations && (
                  <QuickActions actions={quickActions} />
                )}
              </View>
            ))}
            {isTyping && (
              <View style={styles.typingContainer}>
                <ActivityIndicator size="small" color={COLORS.primary} />
                <Text style={styles.typingText}>AI đang suy nghĩ...</Text>
              </View>
            )}
          </ScrollView>

          {/* Input Area */}
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              placeholder="Nhập câu hỏi của bạn..."
              placeholderTextColor={COLORS.textSecondary}
              value={inputText}
              onChangeText={setInputText}
              multiline
              maxLength={500}
              onSubmitEditing={handleSendMessage}
            />
            <TouchableOpacity
              style={[styles.sendButton, !inputText.trim() && styles.sendButtonDisabled]}
              onPress={handleSendMessage}
              disabled={!inputText.trim()}
            >
              <Ionicons
                name="send"
                size={20}
                color={inputText.trim() ? COLORS.white : COLORS.textSecondary}
              />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  topNav: {
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.surfaceLight,
    paddingVertical: 12,
    paddingHorizontal: 24,
  },
  topNavContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    maxWidth: 1400,
    width: '100%',
    alignSelf: 'center',
  },
  backButton: {
    padding: 8,
  },
  topNavTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  topNavTitleText: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
  },
  topNavActions: {
    flexDirection: 'row',
    gap: 8,
  },
  topNavButton: {
    padding: 8,
  },
  content: {
    flex: 1,
    flexDirection: 'row',
    maxWidth: 1400,
    width: '100%',
    alignSelf: 'center',
  },
  chatArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  messagesContainer: {
    flex: 1,
  },
  messagesContent: {
    paddingVertical: 16,
  },
  recommendationsContainer: {
    paddingHorizontal: 16,
    marginTop: 8,
    marginBottom: 16,
  },
  typingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  typingText: {
    fontSize: 13,
    color: COLORS.textSecondary,
    fontStyle: 'italic',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: 16,
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.surfaceLight,
    gap: 12,
  },
  input: {
    flex: 1,
    minHeight: 44,
    maxHeight: 120,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: COLORS.surfaceLight,
    borderRadius: 24,
    fontSize: 15,
    color: COLORS.text,
    borderWidth: 1,
    borderColor: COLORS.surfaceLight,
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: COLORS.surfaceLight,
  },
});

