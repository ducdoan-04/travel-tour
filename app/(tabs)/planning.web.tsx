import { COLORS, SPACING, RADIUS, SHADOWS } from '@/constants/theme';
import { useTripStore } from '@/store/useTripStore';
import { User } from '@clerk/clerk-expo';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useSegments } from 'expo-router';
import React, { useState, useEffect } from 'react';
import { 
  Modal, 
  ScrollView, 
  StyleSheet, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  View, 
  Platform,
  Image,
  Alert,
} from 'react-native';
import { useMutation, useQuery } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { Id } from '@/convex/_generated/dataModel';

interface PlanningWebProps {
  user: User | null | undefined;
  convexUser: any;
}

interface Activity {
  id: string;
  name: string;
  type: 'attraction' | 'restaurant' | 'hotel' | 'transport';
  location: string;
  time: string;
  duration: number;
  cost?: number;
  description?: string;
}

interface DayPlan {
  day: number;
  date: string;
  activities: Activity[];
}

export default function PlanningWeb({ user, convexUser }: PlanningWebProps) {
  const router = useRouter();
  const segments = useSegments();
  const { currentTrip, setTrips, setCurrentTrip, addTrip, updateTrip } = useTripStore();
  
  // Convex mutations
  const createTripMutation = useMutation(api.trips.createTrip);
  const updateItineraryMutation = useMutation(api.trips.updateItinerary);
  
  // Load trips từ Convex
  const trips = useQuery(
    api.trips.getUserTrips,
    convexUser?._id ? { userId: convexUser._id } : "skip"
  );

  // Update trips trong store khi có data mới
  useEffect(() => {
    if (trips) {
      setTrips(trips);
      // Set currentTrip nếu chưa có hoặc currentTrip không còn trong list
      if (!currentTrip && trips.length > 0) {
        setCurrentTrip(trips[0]);
      } else if (currentTrip && !trips.find(t => t._id === currentTrip._id)) {
        // Nếu currentTrip không còn trong list, set trip đầu tiên
        setCurrentTrip(trips.length > 0 ? trips[0] : null);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trips]);

  // Subscribe to currentTrip changes (real-time)
  const currentTripData = useQuery(
    api.trips.getTrip,
    currentTrip?._id ? { tripId: currentTrip._id } : "skip"
  );

  // Update currentTrip trong store khi có update real-time
  useEffect(() => {
    if (currentTripData && currentTrip && currentTripData._id === currentTrip._id) {
      updateTrip(currentTrip._id, currentTripData);
      setCurrentTrip(currentTripData);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentTripData]);
  
  const currentRoute = segments[segments.length - 1] || 'planning';
  const [showCreateTrip, setShowCreateTrip] = useState(false);
  const [isCreatingTrip, setIsCreatingTrip] = useState(false);
  const [newTrip, setNewTrip] = useState({
    title: '',
    destination: '',
    startDate: '',
    endDate: '',
    budget: '',
  });

  const [selectedDay, setSelectedDay] = useState<number>(1);
  const [showAddActivity, setShowAddActivity] = useState(false);
  const [isAddingActivity, setIsAddingActivity] = useState(false);
  const [newActivity, setNewActivity] = useState({
    name: '',
    type: 'attraction' as Activity['type'],
    location: '',
    time: '',
    duration: '',
    cost: '',
    description: '',
  });

  // Bỏ border khi focus cho tất cả input trên web
  useEffect(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      const style = document.createElement('style');
      style.textContent = `
        input:focus, textarea:focus {
          outline: none !important;
          border-color: ${COLORS.surfaceLight} !important;
          box-shadow: none !important;
        }
        input[type="text"]:focus,
        input[type="date"]:focus,
        input[type="time"]:focus,
        input[type="number"]:focus {
          outline: none !important;
          border-color: ${COLORS.surfaceLight} !important;
          box-shadow: none !important;
        }
      `;
      document.head.appendChild(style);
      return () => {
        document.head.removeChild(style);
      };
    }
  }, []);

  // Tính toán itinerary từ currentTrip
  const getItinerary = (): DayPlan[] => {
    if (!currentTrip || !currentTrip.itinerary || currentTrip.itinerary.length === 0) {
      // Nếu chưa có itinerary, tạo từ startDate và endDate
      if (!currentTrip?.startDate || !currentTrip?.endDate) {
        return [];
      }
      
      const start = new Date(currentTrip.startDate);
      const end = new Date(currentTrip.endDate);
      const days: DayPlan[] = [];
      
      let currentDate = new Date(start);
      let dayNumber = 1;
      
      while (currentDate <= end) {
        days.push({
          day: dayNumber,
          date: currentDate.toISOString().split('T')[0],
          activities: [],
        });
        currentDate.setDate(currentDate.getDate() + 1);
        dayNumber++;
      }
      
      return days;
    }
    
    // Return itinerary từ currentTrip
    return currentTrip.itinerary as DayPlan[];
  };

  const itinerary = getItinerary();

  const activityTypes = [
    { id: 'attraction', name: 'Điểm tham quan', icon: '🏛️' },
    { id: 'restaurant', name: 'Nhà hàng', icon: '🍽️' },
    { id: 'hotel', name: 'Khách sạn', icon: '🏨' },
    { id: 'transport', name: 'Di chuyển', icon: '🚗' },
  ];

  const handleCreateTrip = async () => {
    // Validation
    if (!newTrip.title.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập tên chuyến đi');
      return;
    }
    if (!newTrip.destination.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập điểm đến');
      return;
    }
    if (!newTrip.startDate) {
      Alert.alert('Lỗi', 'Vui lòng chọn ngày bắt đầu');
      return;
    }
    if (!newTrip.endDate) {
      Alert.alert('Lỗi', 'Vui lòng chọn ngày kết thúc');
      return;
    }
    if (new Date(newTrip.startDate) > new Date(newTrip.endDate)) {
      Alert.alert('Lỗi', 'Ngày kết thúc phải sau ngày bắt đầu');
      return;
    }
    if (!newTrip.budget || parseFloat(newTrip.budget) <= 0) {
      Alert.alert('Lỗi', 'Vui lòng nhập ngân sách hợp lệ');
      return;
    }
    if (!convexUser?._id) {
      Alert.alert('Lỗi', 'Không tìm thấy thông tin người dùng');
      return;
    }

    try {
      setIsCreatingTrip(true);
      
      // Tạo itinerary rỗng cho các ngày
      const start = new Date(newTrip.startDate);
      const end = new Date(newTrip.endDate);
      const days: DayPlan[] = [];
      
      let currentDate = new Date(start);
      let dayNumber = 1;
      
      while (currentDate <= end) {
        days.push({
          day: dayNumber,
          date: currentDate.toISOString().split('T')[0],
          activities: [],
        });
        currentDate.setDate(currentDate.getDate() + 1);
        dayNumber++;
      }

      // Gọi mutation
      const tripId = await createTripMutation({
        userId: convexUser._id,
        title: newTrip.title.trim(),
        destination: newTrip.destination.trim(),
        startDate: newTrip.startDate,
        endDate: newTrip.endDate,
        budget: parseFloat(newTrip.budget),
      });

      // Reset form
      setShowCreateTrip(false);
      setNewTrip({ title: '', destination: '', startDate: '', endDate: '', budget: '' });
      
      // Trips sẽ được update tự động qua real-time subscription
      Alert.alert('Thành công', 'Chuyến đi đã được tạo');
    } catch (error) {
      console.error('Error creating trip:', error);
      Alert.alert('Lỗi', 'Không thể tạo chuyến đi. Vui lòng thử lại.');
    } finally {
      setIsCreatingTrip(false);
    }
  };

  const handleAddActivity = async () => {
    if (!currentTrip) {
      Alert.alert('Lỗi', 'Vui lòng chọn chuyến đi trước');
      return;
    }

    // Validation
    if (!newActivity.name.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập tên hoạt động');
      return;
    }
    if (!newActivity.location.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập địa điểm');
      return;
    }
    if (!newActivity.time.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập thời gian');
      return;
    }
    if (!newActivity.duration || parseInt(newActivity.duration) <= 0) {
      Alert.alert('Lỗi', 'Vui lòng nhập thời lượng hợp lệ');
      return;
    }

    try {
      setIsAddingActivity(true);

      // Lấy itinerary hiện tại
      const currentItinerary = getItinerary();
      
      // Tìm day được chọn
      const selectedDayData = currentItinerary.find(d => d.day === selectedDay);
      if (!selectedDayData) {
        Alert.alert('Lỗi', 'Không tìm thấy ngày được chọn');
        return;
      }

      // Tạo activity mới
      const newActivityData = {
        id: `activity_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        name: newActivity.name.trim(),
        type: newActivity.type,
        location: {
          name: newActivity.location.trim(),
          address: newActivity.location.trim(),
          coordinates: {
            lat: 0, // TODO: Get from geocoding
            lng: 0,
          },
        },
        time: newActivity.time.trim(),
        duration: parseInt(newActivity.duration),
        cost: newActivity.cost ? parseFloat(newActivity.cost) : undefined,
        description: newActivity.description.trim() || undefined,
      };

      // Thêm activity vào day
      const updatedItinerary = currentItinerary.map(day => {
        if (day.day === selectedDay) {
          return {
            ...day,
            activities: [...day.activities, newActivityData],
          };
        }
        return day;
      });

      // Update itinerary trong Convex
      await updateItineraryMutation({
        tripId: currentTrip._id,
        itinerary: updatedItinerary,
      });

      // Reset form
      setShowAddActivity(false);
      setNewActivity({ name: '', type: 'attraction', location: '', time: '', duration: '', cost: '', description: '' });
      
      // Itinerary sẽ được update tự động qua real-time subscription
    } catch (error) {
      console.error('Error adding activity:', error);
      Alert.alert('Lỗi', 'Không thể thêm hoạt động. Vui lòng thử lại.');
    } finally {
      setIsAddingActivity(false);
    }
  };

  const getActivityIcon = (type: Activity['type']) => {
    const activityType = activityTypes.find(t => t.id === type);
    return activityType?.icon || '📍';
  };

  const getActivityColor = (type: Activity['type']) => {
    switch (type) {
      case 'attraction': return '#4ADE80';
      case 'restaurant': return '#FF6B6B';
      case 'hotel': return '#4ECDC4';
      case 'transport': return '#45B7D1';
      default: return COLORS.primary;
    }
  };

  const today = new Date().toISOString().split('T')[0];

  return (
    <View style={styles.container}>
      {/* Navigation Bar */}
      <View style={styles.navBar}>
        <View style={styles.navLeft}>
          <TouchableOpacity 
            style={styles.logo}
            onPress={() => router.replace('/(tabs)')}
          >
            <Ionicons name="airplane" size={28} color={COLORS.primary} />
            <Text style={styles.logoText}>TravelTour</Text>
          </TouchableOpacity>
          <View style={styles.navLinks}>
            <TouchableOpacity 
              style={styles.navLink}
              onPress={() => router.replace('/(tabs)')}
            >
              <Text style={[
                styles.navLinkText,
                currentRoute === 'index' && styles.navLinkTextActive
              ]}>Trang chủ</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.navLink}
              onPress={() => router.push('/(tabs)/explore')}
            >
              <Text style={[
                styles.navLinkText,
                currentRoute === 'explore' && styles.navLinkTextActive
              ]}>Khám phá</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.navLink}
              onPress={() => router.push('/(tabs)/planning')}
            >
              <Text style={[
                styles.navLinkText,
                currentRoute === 'planning' && styles.navLinkTextActive
              ]}>Lịch trình</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.navLink}
              onPress={() => router.push('/(tabs)/ai-chat')}
            >
              <Text style={[
                styles.navLinkText,
                currentRoute === 'ai-chat' && styles.navLinkTextActive
              ]}>Travel Assistant</Text>
            </TouchableOpacity>
          </View>
        </View>
        <View style={styles.navRight}>
          <TouchableOpacity 
            style={styles.profileIconButton}
            onPress={() => router.push('/(tabs)/profile')}
          >
            {convexUser?.avatar ? (
              <View style={styles.avatarContainer}>
                <Image 
                  source={{ uri: convexUser.avatar }} 
                  style={styles.profileAvatar}
                />
                {currentRoute === 'profile' && <View style={styles.avatarActiveIndicator} />}
              </View>
            ) : (
              <View style={[
                styles.profileAvatarPlaceholder,
                currentRoute === 'profile' && styles.profileAvatarActive
              ]}>
                <Ionicons 
                  name="person" 
                  size={22} 
                  color={currentRoute === 'profile' ? COLORS.white : COLORS.text} 
                />
              </View>
            )}
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>Lập kế hoạch</Text>
            <TouchableOpacity 
              style={styles.createButton}
              onPress={() => setShowCreateTrip(true)}
            >
              <Ionicons name="add" size={20} color={COLORS.white} />
              <Text style={styles.createButtonText}>Tạo chuyến đi</Text>
            </TouchableOpacity>
          </View>

          {!currentTrip ? (
            // Empty state
            <View style={styles.emptyState}>
              <Ionicons name="calendar-outline" size={64} color={COLORS.textSecondary} />
              <Text style={styles.emptyTitle}>Chưa có chuyến đi nào</Text>
              <Text style={styles.emptySubtitle}>
                Tạo chuyến đi mới để bắt đầu lập kế hoạch hành trình của bạn
              </Text>
              <TouchableOpacity 
                style={styles.emptyButton}
                onPress={() => setShowCreateTrip(true)}
              >
                <Text style={styles.emptyButtonText}>Tạo chuyến đi đầu tiên</Text>
              </TouchableOpacity>
            </View>
          ) : (
            // Trip planning interface
            <>
              {/* Trip Info */}
              <TouchableOpacity 
                style={styles.tripInfo}
                onPress={() => {
                  // Navigate to trip details if currentTrip exists
                  if (currentTrip) {
                    router.push(`/trip/${currentTrip._id}`);
                  }
                }}
                activeOpacity={currentTrip ? 0.7 : 1}
              >
                <View style={styles.tripInfoContent}>
                  <Text style={styles.tripTitle}>
                    {currentTrip?.title || 'Đà Nẵng 3 ngày 2 đêm'}
                  </Text>
                  <Text style={styles.tripDate}>
                    {currentTrip 
                      ? `${new Date(currentTrip.startDate).toLocaleDateString('vi-VN')} - ${new Date(currentTrip.endDate).toLocaleDateString('vi-VN')}`
                      : '15/01/2024 - 17/01/2024'}
                  </Text>
                  <Text style={styles.tripBudget}>
                    Ngân sách: {currentTrip 
                      ? new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(currentTrip.budget)
                      : '5,000,000 VND'}
                  </Text>
                </View>
                {currentTrip && (
                  <Ionicons name="chevron-forward" size={20} color={COLORS.textSecondary} />
                )}
              </TouchableOpacity>

              {/* Day Tabs */}
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.dayTabs}>
                {itinerary.map((day) => (
                  <TouchableOpacity
                    key={day.day}
                    style={[
                      styles.dayTab,
                      selectedDay === day.day && styles.dayTabActive
                    ]}
                    onPress={() => setSelectedDay(day.day)}
                  >
                    <Text style={[
                      styles.dayTabText,
                      selectedDay === day.day && styles.dayTabTextActive
                    ]}>
                      Ngày {day.day}
                    </Text>
                    <Text style={[
                      styles.dayTabDate,
                      selectedDay === day.day && styles.dayTabDateActive
                    ]}>
                      {new Date(day.date).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' })}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              {/* Activities for selected day */}
              <View style={styles.activitiesContainer}>
                <View style={styles.activitiesHeader}>
                  <Text style={styles.activitiesTitle}>
                    Hoạt động ngày {selectedDay}
                  </Text>
                  <TouchableOpacity 
                    style={styles.addActivityButton}
                    onPress={() => setShowAddActivity(true)}
                  >
                    <Ionicons name="add-circle" size={20} color={COLORS.primary} />
                    <Text style={styles.addActivityText}>Thêm hoạt động</Text>
                  </TouchableOpacity>
                </View>

                {itinerary[selectedDay - 1]?.activities.map((activity) => (
                  <View key={activity.id} style={styles.activityCard}>
                    <View style={styles.activityHeader}>
                      <View style={[styles.activityIcon, { backgroundColor: getActivityColor(activity.type) + '20' }]}>
                        <Text style={styles.activityEmoji}>{getActivityIcon(activity.type)}</Text>
                      </View>
                      <View style={styles.activityInfo}>
                        <Text style={styles.activityName}>{activity.name}</Text>
                        <Text style={styles.activityLocation}>
                      {typeof activity.location === 'string' ? activity.location : activity.location?.name || 'N/A'}
                    </Text>
                        <Text style={styles.activityTime}>
                          {activity.time} • {activity.duration} phút
                        </Text>
                      </View>
                      {activity.cost && (
                        <Text style={styles.activityCost}>
                          {activity.cost.toLocaleString('vi-VN')} VND
                        </Text>
                      )}
                    </View>
                    {activity.description && (
                      <Text style={styles.activityDescription}>{activity.description}</Text>
                    )}
                    <View style={styles.activityActions}>
                      <TouchableOpacity 
                        style={styles.actionButton}
                        onPress={() => {
                          // TODO: Implement edit activity
                          Alert.alert('Thông báo', 'Tính năng sửa hoạt động đang được phát triển');
                        }}
                      >
                        <Ionicons name="create-outline" size={16} color={COLORS.primary} />
                        <Text style={styles.actionText}>Sửa</Text>
                      </TouchableOpacity>
                      <TouchableOpacity 
                        style={styles.actionButton}
                        onPress={async () => {
                          if (!currentTrip) return;
                          
                          Alert.alert(
                            'Xác nhận',
                            'Bạn có chắc chắn muốn xóa hoạt động này?',
                            [
                              { text: 'Hủy', style: 'cancel' },
                              {
                                text: 'Xóa',
                                style: 'destructive',
                                onPress: async () => {
                                  try {
                                    const currentItinerary = getItinerary();
                                    const updatedItinerary = currentItinerary.map(day => {
                                      if (day.day === selectedDay) {
                                        return {
                                          ...day,
                                          activities: day.activities.filter(a => a.id !== activity.id),
                                        };
                                      }
                                      return day;
                                    });

                                    await updateItineraryMutation({
                                      tripId: currentTrip._id,
                                      itinerary: updatedItinerary,
                                    });
                                  } catch (error) {
                                    console.error('Error deleting activity:', error);
                                    Alert.alert('Lỗi', 'Không thể xóa hoạt động. Vui lòng thử lại.');
                                  }
                                },
                              },
                            ]
                          );
                        }}
                      >
                        <Ionicons name="trash-outline" size={16} color="#FF6B6B" />
                        <Text style={[styles.actionText, { color: '#FF6B6B' }]}>Xóa</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                ))}
              </View>
            </>
          )}
        </View>
      </ScrollView>

      {/* Create Trip Modal */}
      <Modal visible={showCreateTrip} animationType="slide" transparent={Platform.OS === 'web'}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <TouchableOpacity onPress={() => setShowCreateTrip(false)}>
                <Text style={styles.modalCancel}>Hủy</Text>
              </TouchableOpacity>
              <Text style={styles.modalTitle}>Tạo chuyến đi mới</Text>
              <TouchableOpacity onPress={handleCreateTrip} disabled={isCreatingTrip}>
                <Text style={[styles.modalSave, isCreatingTrip && { opacity: 0.5 }]}>
                  {isCreatingTrip ? 'Đang tạo...' : 'Tạo'}
                </Text>
              </TouchableOpacity>
            </View>
            
            <ScrollView style={styles.modalContent}>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Tên chuyến đi</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Ví dụ: Du lịch Đà Nẵng"
                  placeholderTextColor={COLORS.textSecondary}
                  value={newTrip.title}
                  onChangeText={(text) => setNewTrip(prev => ({ ...prev, title: text }))}
                />
              </View>
              
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Điểm đến</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Ví dụ: Đà Nẵng"
                  placeholderTextColor={COLORS.textSecondary}
                  value={newTrip.destination}
                  onChangeText={(text) => setNewTrip(prev => ({ ...prev, destination: text }))}
                />
              </View>
              
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Ngày bắt đầu</Text>
                {Platform.OS === 'web' ? (
                  <input
                    type="date"
                    style={styles.dateInput as any}
                    value={newTrip.startDate}
                    min={today}
                    onChange={(e) => {
                      const value = e.target.value;
                      setNewTrip(prev => ({ ...prev, startDate: value }));
                      if (value && newTrip.endDate && value > newTrip.endDate) {
                        setNewTrip(prev => ({ ...prev, endDate: '' }));
                      }
                    }}
                  />
                ) : (
                  <TextInput
                    style={styles.input}
                    placeholder="DD/MM/YYYY"
                    placeholderTextColor={COLORS.textSecondary}
                    value={newTrip.startDate}
                    onChangeText={(text) => setNewTrip(prev => ({ ...prev, startDate: text }))}
                  />
                )}
              </View>
              
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Ngày kết thúc</Text>
                {Platform.OS === 'web' ? (
                  <input
                    type="date"
                    style={styles.dateInput as any}
                    value={newTrip.endDate}
                    min={newTrip.startDate || today}
                    onChange={(e) => setNewTrip(prev => ({ ...prev, endDate: e.target.value }))}
                  />
                ) : (
                  <TextInput
                    style={styles.input}
                    placeholder="DD/MM/YYYY"
                    placeholderTextColor={COLORS.textSecondary}
                    value={newTrip.endDate}
                    onChangeText={(text) => setNewTrip(prev => ({ ...prev, endDate: text }))}
                  />
                )}
              </View>
              
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Ngân sách (VND)</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Ví dụ: 5000000"
                  placeholderTextColor={COLORS.textSecondary}
                  value={newTrip.budget}
                  onChangeText={(text) => setNewTrip(prev => ({ ...prev, budget: text }))}
                  keyboardType="numeric"
                />
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Add Activity Modal */}
      <Modal visible={showAddActivity} animationType="slide" transparent={Platform.OS === 'web'}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <TouchableOpacity onPress={() => setShowAddActivity(false)}>
                <Text style={styles.modalCancel}>Hủy</Text>
              </TouchableOpacity>
              <Text style={styles.modalTitle}>Thêm hoạt động</Text>
              <TouchableOpacity onPress={handleAddActivity} disabled={isAddingActivity}>
                <Text style={[styles.modalSave, isAddingActivity && { opacity: 0.5 }]}>
                  {isAddingActivity ? 'Đang thêm...' : 'Thêm'}
                </Text>
              </TouchableOpacity>
            </View>
            
            <ScrollView style={styles.modalContent}>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Tên hoạt động</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Ví dụ: Tham quan Bà Nà Hills"
                  placeholderTextColor={COLORS.textSecondary}
                  value={newActivity.name}
                  onChangeText={(text) => setNewActivity(prev => ({ ...prev, name: text }))}
                />
              </View>
              
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Loại hoạt động</Text>
                <View style={styles.typeSelector}>
                  {activityTypes.map((type) => (
                    <TouchableOpacity
                      key={type.id}
                      style={[
                        styles.typeOption,
                        newActivity.type === type.id && styles.typeOptionActive
                      ]}
                      onPress={() => setNewActivity(prev => ({ ...prev, type: type.id as Activity['type'] }))}
                    >
                      <Text style={styles.typeEmoji}>{type.icon}</Text>
                      <Text style={[
                        styles.typeText,
                        newActivity.type === type.id && styles.typeTextActive
                      ]}>
                        {type.name}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
              
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Địa điểm</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Ví dụ: Bà Nà Hills"
                  placeholderTextColor={COLORS.textSecondary}
                  value={newActivity.location}
                  onChangeText={(text) => setNewActivity(prev => ({ ...prev, location: text }))}
                />
              </View>
              
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Thời gian</Text>
                {Platform.OS === 'web' ? (
                  <input
                    type="time"
                    style={styles.timeInput as any}
                    value={newActivity.time}
                    onChange={(e) => setNewActivity(prev => ({ ...prev, time: e.target.value }))}
                  />
                ) : (
                  <TextInput
                    style={styles.input}
                    placeholder="Ví dụ: 14:00"
                    placeholderTextColor={COLORS.textSecondary}
                    value={newActivity.time}
                    onChangeText={(text) => setNewActivity(prev => ({ ...prev, time: text }))}
                  />
                )}
              </View>
              
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Thời lượng (phút)</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Ví dụ: 120"
                  placeholderTextColor={COLORS.textSecondary}
                  value={newActivity.duration}
                  onChangeText={(text) => setNewActivity(prev => ({ ...prev, duration: text }))}
                  keyboardType="numeric"
                />
              </View>
              
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Chi phí (VND)</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Ví dụ: 800000"
                  placeholderTextColor={COLORS.textSecondary}
                  value={newActivity.cost}
                  onChangeText={(text) => setNewActivity(prev => ({ ...prev, cost: text }))}
                  keyboardType="numeric"
                />
              </View>
              
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Mô tả</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  placeholder="Mô tả chi tiết về hoạt động..."
                  placeholderTextColor={COLORS.textSecondary}
                  value={newActivity.description}
                  onChangeText={(text) => setNewActivity(prev => ({ ...prev, description: text }))}
                  multiline
                  numberOfLines={3}
                />
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  navBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.lg,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    position: 'sticky',
    top: 0,
    zIndex: 100,
    ...SHADOWS.sm,
  },
  navLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 48,
  },
  logo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 4,
    ...Platform.select({
      web: {
        cursor: 'pointer',
      },
    }),
  },
  logoText: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.primary,
    letterSpacing: -0.5,
  },
  navLinks: {
    flexDirection: 'row',
    gap: 32,
  },
  navLink: {
    paddingVertical: 8,
    paddingHorizontal: 4,
    ...Platform.select({
      web: {
        cursor: 'pointer',
        transition: 'all 0.2s',
      },
    }),
  },
  navLinkText: {
    fontSize: 15,
    color: COLORS.text,
    fontWeight: '600',
    ...Platform.select({
      web: {
        transition: 'color 0.2s',
      },
    }),
  },
  navLinkTextActive: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  navRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  profileIconButton: {
    ...Platform.select({
      web: {
        cursor: 'pointer',
        transition: 'all 0.2s',
      },
    }),
  },
  avatarContainer: {
    position: 'relative',
  },
  profileAvatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 2,
    borderColor: 'transparent',
    ...Platform.select({
      web: {
        transition: 'all 0.2s',
      },
    }),
  },
  avatarActiveIndicator: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: COLORS.primary,
    borderWidth: 2,
    borderColor: COLORS.surface,
  },
  profileAvatarPlaceholder: {
    backgroundColor: COLORS.surfaceLight,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: COLORS.surfaceLight,
    width: 42,
    height: 42,
    borderRadius: 21,
    ...Platform.select({
      web: {
        transition: 'all 0.2s',
      },
    }),
  },
  profileAvatarActive: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primary,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    maxWidth: 1200,
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: 40,
    paddingVertical: 40,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 32,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.md,
    gap: SPACING.sm,
    ...SHADOWS.sm,
    ...Platform.select({
      web: {
        cursor: 'pointer',
        transition: 'all 0.2s ease',
        ':hover': {
          backgroundColor: COLORS.primaryDark,
          transform: 'translateY(-1px)',
          ...SHADOWS.md,
        },
        ':active': {
          transform: 'translateY(0)',
        },
      },
    }),
  },
  createButtonText: {
    color: COLORS.white,
    fontWeight: '600',
    fontSize: 15,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 100,
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.text,
    marginTop: 24,
    marginBottom: 12,
  },
  emptySubtitle: {
    fontSize: 16,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: 32,
    maxWidth: 400,
  },
  emptyButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 10,
    ...Platform.select({
      web: {
        cursor: 'pointer',
        transition: 'all 0.2s',
        ':hover': {
          backgroundColor: '#0C94C7',
          transform: 'translateY(-1px)',
          boxShadow: '0 4px 12px rgba(14, 165, 233, 0.3)',
        },
      },
    }),
  },
  emptyButtonText: {
    color: COLORS.white,
    fontWeight: '600',
    fontSize: 16,
  },
  tripInfo: {
    backgroundColor: COLORS.surface,
    padding: SPACING.lg,
    borderRadius: RADIUS.xl,
    marginBottom: SPACING.lg,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.md,
    ...Platform.select({
      web: {
        cursor: 'pointer',
        transition: 'all 0.2s ease',
        ':hover': {
          borderColor: COLORS.primaryLight,
          ...SHADOWS.lg,
          transform: 'translateY(-2px)',
        },
      },
    }),
  },
  tripInfoContent: {
    flex: 1,
  },
  tripTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 8,
  },
  tripDate: {
    fontSize: 15,
    color: COLORS.textSecondary,
    marginBottom: 8,
  },
  tripBudget: {
    fontSize: 16,
    color: COLORS.primary,
    fontWeight: '600',
  },
  dayTabs: {
    marginBottom: 24,
  },
  dayTab: {
    backgroundColor: COLORS.surface,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.lg,
    marginRight: SPACING.md,
    alignItems: 'center',
    minWidth: 120,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...Platform.select({
      web: {
        cursor: 'pointer',
        transition: 'all 0.2s ease',
        ':hover': {
          backgroundColor: COLORS.surfaceLight,
          borderColor: COLORS.primaryLight,
        },
      },
    }),
  },
  dayTabActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
    ...SHADOWS.sm,
  },
  dayTabText: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  dayTabTextActive: {
    color: COLORS.white,
  },
  dayTabDate: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  dayTabDateActive: {
    color: COLORS.white,
  },
  activitiesContainer: {
    marginBottom: 40,
  },
  activitiesHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  activitiesTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  addActivityButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    ...Platform.select({
      web: {
        cursor: 'pointer',
      },
    }),
  },
  addActivityText: {
    color: COLORS.primary,
    fontWeight: '600',
    fontSize: 15,
  },
  activityCard: {
    backgroundColor: COLORS.surface,
    padding: SPACING.lg,
    borderRadius: RADIUS.lg,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.sm,
    ...Platform.select({
      web: {
        transition: 'all 0.2s ease',
        ':hover': {
          borderColor: COLORS.primaryLight,
          ...SHADOWS.md,
          transform: 'translateY(-2px)',
        },
      },
    }),
  },
  activityHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  activityIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  activityEmoji: {
    fontSize: 24,
  },
  activityInfo: {
    flex: 1,
  },
  activityName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 6,
  },
  activityLocation: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  activityTime: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  activityCost: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  activityDescription: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 16,
    lineHeight: 20,
  },
  activityActions: {
    flexDirection: 'row',
    gap: 24,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.surfaceLight,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    ...Platform.select({
      web: {
        cursor: 'pointer',
      },
    }),
  },
  actionText: {
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: '500',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    ...Platform.select({
      web: {
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
      },
    }),
  },
  modalContainer: {
    backgroundColor: COLORS.background,
    borderRadius: 16,
    width: '90%',
    maxWidth: 600,
    maxHeight: '90%',
    ...Platform.select({
      web: {
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.2)',
      },
    }),
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.surfaceLight,
  },
  modalCancel: {
    fontSize: 16,
    color: COLORS.textSecondary,
    ...Platform.select({
      web: {
        cursor: 'pointer',
      },
    }),
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  modalSave: {
    fontSize: 16,
    color: COLORS.primary,
    fontWeight: '600',
    ...Platform.select({
      web: {
        cursor: 'pointer',
      },
    }),
  },
  modalContent: {
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 32,
  },
  inputGroup: {
    marginBottom: 24,
  },
  inputLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 10,
  },
  input: {
    backgroundColor: COLORS.surface,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.md,
    fontSize: 15,
    color: COLORS.text,
    borderWidth: 2,
    borderColor: COLORS.border,
    ...Platform.select({
      web: {
        outline: 'none',
        WebkitAppearance: 'none',
        MozAppearance: 'none',
        appearance: 'none',
        transition: 'all 0.2s ease',
        ':focus': {
          borderColor: COLORS.primary,
          boxShadow: `0 0 0 3px ${COLORS.primary}20`,
        },
      },
    }),
  },
  dateInput: {
    backgroundColor: COLORS.surface,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 10,
    fontSize: 15,
    color: COLORS.text,
    borderWidth: 2,
    borderColor: COLORS.surfaceLight,
    borderStyle: 'solid',
    width: '100%',
    outline: 'none',
    WebkitAppearance: 'none',
    MozAppearance: 'none',
    appearance: 'none',
    minHeight: 48,
    lineHeight: 20,
  },
  timeInput: {
    backgroundColor: COLORS.surface,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 10,
    fontSize: 15,
    color: COLORS.text,
    borderWidth: 2,
    borderColor: COLORS.surfaceLight,
    borderStyle: 'solid',
    width: '100%',
    outline: 'none',
    WebkitAppearance: 'none',
    MozAppearance: 'none',
    appearance: 'none',
    minHeight: 48,
    lineHeight: 20,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
    paddingTop: 14,
  },
  typeSelector: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  typeOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 24,
    gap: 8,
    borderWidth: 2,
    borderColor: COLORS.surfaceLight,
    ...Platform.select({
      web: {
        cursor: 'pointer',
        transition: 'all 0.2s',
        ':hover': {
          borderColor: COLORS.primary,
        },
      },
    }),
  },
  typeOptionActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  typeEmoji: {
    fontSize: 18,
  },
  typeText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  typeTextActive: {
    color: COLORS.white,
  },
});

