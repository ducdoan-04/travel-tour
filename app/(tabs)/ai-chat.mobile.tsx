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
  ActivityIndicator,
  Modal,
  SafeAreaView,
} from 'react-native';
import ChatMessage from '@/components/ai/chat-message';
import RecommendationCard from '@/components/ai/recommendation-card';
import QuickActions from '@/components/ai/quick-actions';
import QuickSuggestions from '@/components/ai/quick-suggestions';

interface AIChatMobileProps {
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

export default function AIChatMobile({ user, convexUser }: AIChatMobileProps) {
  const router = useRouter();
  const [inputText, setInputText] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [showConversations, setShowConversations] = useState(false);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const scrollViewRef = useRef<ScrollView>(null);

  // Mock quick suggestions
  const quickSuggestions = [
    'Gợi ý điểm đến cho kỳ nghỉ 3 ngày ở Đà Nẵng',
    'Lập kế hoạch du lịch Phú Quốc',
    'Khách sạn tốt ở Hà Nội giá dưới 2 triệu',
    'Điểm tham quan nổi tiếng ở Sài Gòn',
  ];

  // Mock conversations
  useEffect(() => {
    setConversations([
      {
        id: '1',
        title: 'Kế hoạch Đà Nẵng 3 ngày',
        lastMessage: 'Tôi đã tạo lịch trình cho bạn...',
        timestamp: 'Hôm nay',
        unread: false,
      },
      {
        id: '2',
        title: 'Tìm khách sạn Hà Nội',
        lastMessage: 'Dựa trên ngân sách của bạn...',
        timestamp: 'Hôm qua',
        unread: true,
      },
    ]);
  }, []);

  // Mock initial messages
  useEffect(() => {
    if (messages.length === 0) {
      setMessages([
        {
          id: '1',
          text: 'Xin chào! Tôi là trợ lý AI du lịch của bạn. Tôi có thể giúp bạn lập kế hoạch chuyến đi, tìm khách sạn, điểm tham quan và nhiều hơn nữa. Bạn muốn tìm hiểu điều gì?',
          isUser: false,
          timestamp: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    }
  }, []);

  // Auto scroll to bottom
  useEffect(() => {
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 100);
  }, [messages, isTyping]);

  const handleSendMessage = () => {
    if (!inputText.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputText,
      isUser: true,
      timestamp: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputText('');
    setIsTyping(true);

    // Mock AI response
    setTimeout(() => {
      const aiResponse: Message = {
        id: (Date.now() + 1).toString(),
        text: 'Tôi hiểu bạn muốn tìm hiểu về ' + inputText + '. Để tôi tìm kiếm thông tin phù hợp cho bạn...',
        isUser: false,
        timestamp: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
        recommendations: [
          {
            id: '1',
            name: 'InterContinental Đà Nẵng',
            type: 'hotel',
            location: 'Đà Nẵng',
            price: 2500000,
            rating: 4.5,
            description: 'Khách sạn 5 sao với view biển tuyệt đẹp',
          },
          {
            id: '2',
            name: 'Bà Nà Hills',
            type: 'attraction',
            location: 'Đà Nẵng',
            price: 800000,
            rating: 4.8,
            description: 'Khu du lịch trên núi với cầu Vàng nổi tiếng',
          },
        ],
      };
      setMessages((prev) => [...prev, aiResponse]);
      setIsTyping(false);
    }, 1500);
  };

  const handleSelectSuggestion = (suggestion: string) => {
    setInputText(suggestion);
  };

  const handleNewChat = () => {
    setShowConversations(false);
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
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.headerButton}
          onPress={() => setShowConversations(true)}
        >
          <Ionicons name="menu" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <View style={styles.headerTitle}>
          <Ionicons name="sparkles" size={24} color={COLORS.primary} />
          <Text style={styles.headerTitleText}>AI Travel Assistant</Text>
        </View>
        <TouchableOpacity style={styles.headerButton}>
          <Ionicons name="settings-outline" size={24} color={COLORS.text} />
        </TouchableOpacity>
      </View>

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

      {/* Conversations Modal */}
      <Modal
        visible={showConversations}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowConversations(false)}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Cuộc trò chuyện</Text>
            <TouchableOpacity
              onPress={() => setShowConversations(false)}
              style={styles.modalCloseButton}
            >
              <Ionicons name="close" size={24} color={COLORS.text} />
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.newChatButton}
            onPress={handleNewChat}
            activeOpacity={0.7}
          >
            <Ionicons name="add-circle" size={20} color={COLORS.white} />
            <Text style={styles.newChatText}>Cuộc trò chuyện mới</Text>
          </TouchableOpacity>

          <ScrollView style={styles.conversationsList}>
            {conversations.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons name="chatbubbles-outline" size={48} color={COLORS.textSecondary} />
                <Text style={styles.emptyText}>Chưa có cuộc trò chuyện nào</Text>
              </View>
            ) : (
              conversations.map((conversation) => (
                <TouchableOpacity
                  key={conversation.id}
                  style={styles.conversationItem}
                  onPress={() => {
                    setShowConversations(false);
                    // Load conversation (mock)
                  }}
                  activeOpacity={0.7}
                >
                  <View style={styles.conversationContent}>
                    <Text style={styles.conversationTitle} numberOfLines={1}>
                      {conversation.title}
                    </Text>
                    <Text style={styles.conversationMessage} numberOfLines={1}>
                      {conversation.lastMessage}
                    </Text>
                    <Text style={styles.conversationTime}>{conversation.timestamp}</Text>
                  </View>
                  {conversation.unread && <View style={styles.unreadDot} />}
                </TouchableOpacity>
              ))
            )}
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.surfaceLight,
  },
  headerButton: {
    padding: 8,
  },
  headerTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerTitleText: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
  },
  chatArea: {
    flex: 1,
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
  modalContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.surfaceLight,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
  },
  modalCloseButton: {
    padding: 8,
  },
  newChatButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    paddingVertical: 12,
    paddingHorizontal: 16,
    margin: 16,
    borderRadius: 8,
    gap: 8,
  },
  newChatText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.white,
  },
  conversationsList: {
    flex: 1,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
    paddingHorizontal: 24,
  },
  emptyText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 12,
  },
  conversationItem: {
    flexDirection: 'row',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.surfaceLight,
    position: 'relative',
  },
  conversationContent: {
    flex: 1,
  },
  conversationTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 4,
  },
  conversationMessage: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  conversationTime: {
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.primary,
    position: 'absolute',
    top: 12,
    right: 16,
  },
});

