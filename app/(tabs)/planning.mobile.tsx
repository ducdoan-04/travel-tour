import { COLORS, SPACING, RADIUS, SHADOWS } from '@/constants/theme';
import { useTripStore } from '@/store/useTripStore';
import { User } from '@clerk/clerk-expo';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState, useEffect } from 'react';
import { Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View, Alert } from 'react-native';
import { useMutation, useQuery } from 'convex/react';
import { api } from '@/convex/_generated/api';

interface PlanningMobileProps {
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

export default function PlanningMobile({ user, convexUser }: PlanningMobileProps) {
  const { currentTrip, setTrips, setCurrentTrip, updateTrip } = useTripStore();
  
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
      if (!currentTrip && trips.length > 0) {
        setCurrentTrip(trips[0]);
      } else if (currentTrip && !trips.find(t => t._id === currentTrip._id)) {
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

  // Tính toán itinerary từ currentTrip
  const getItinerary = (): DayPlan[] => {
    if (!currentTrip || !currentTrip.itinerary || currentTrip.itinerary.length === 0) {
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

      const tripId = await createTripMutation({
        userId: convexUser._id,
        title: newTrip.title.trim(),
        destination: newTrip.destination.trim(),
        startDate: newTrip.startDate,
        endDate: newTrip.endDate,
        budget: parseFloat(newTrip.budget),
      });

      setShowCreateTrip(false);
      setNewTrip({ title: '', destination: '', startDate: '', endDate: '', budget: '' });
      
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

      const currentItinerary = getItinerary();
      const selectedDayData = currentItinerary.find(d => d.day === selectedDay);
      if (!selectedDayData) {
        Alert.alert('Lỗi', 'Không tìm thấy ngày được chọn');
        return;
      }

      const newActivityData = {
        id: `activity_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        name: newActivity.name.trim(),
        type: newActivity.type,
        location: {
          name: newActivity.location.trim(),
          address: newActivity.location.trim(),
          coordinates: {
            lat: 0,
            lng: 0,
          },
        },
        time: newActivity.time.trim(),
        duration: parseInt(newActivity.duration),
        cost: newActivity.cost ? parseFloat(newActivity.cost) : undefined,
        description: newActivity.description.trim() || undefined,
      };

      const updatedItinerary = currentItinerary.map(day => {
        if (day.day === selectedDay) {
          return {
            ...day,
            activities: [...day.activities, newActivityData],
          };
        }
        return day;
      });

      await updateItineraryMutation({
        tripId: currentTrip._id,
        itinerary: updatedItinerary,
      });

      setShowAddActivity(false);
      setNewActivity({ name: '', type: 'attraction', location: '', time: '', duration: '', cost: '', description: '' });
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

  return (
    <View style={styles.container}>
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
        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Trip Info */}
          <TouchableOpacity 
            style={styles.tripInfo}
            onPress={() => {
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
                <Text style={styles.addActivityText}>Thêm</Text>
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
        </ScrollView>
      )}

      {/* Create Trip Modal */}
      <Modal visible={showCreateTrip} animationType="slide" presentationStyle="pageSheet">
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
              <TextInput
                style={styles.input}
                placeholder="DD/MM/YYYY"
                placeholderTextColor={COLORS.textSecondary}
                value={newTrip.startDate}
                onChangeText={(text) => setNewTrip(prev => ({ ...prev, startDate: text }))}
              />
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Ngày kết thúc</Text>
              <TextInput
                style={styles.input}
                placeholder="DD/MM/YYYY"
                placeholderTextColor={COLORS.textSecondary}
                value={newTrip.endDate}
                onChangeText={(text) => setNewTrip(prev => ({ ...prev, endDate: text }))}
              />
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
      </Modal>

      {/* Add Activity Modal */}
      <Modal visible={showAddActivity} animationType="slide" presentationStyle="pageSheet">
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
              <TextInput
                style={styles.input}
                placeholder="Ví dụ: 14:00"
                placeholderTextColor={COLORS.textSecondary}
                value={newActivity.time}
                onChangeText={(text) => setNewActivity(prev => ({ ...prev, time: text }))}
              />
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
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 6,
  },
  createButtonText: {
    color: COLORS.white,
    fontWeight: '600',
    fontSize: 14,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 16,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: 24,
  },
  emptyButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  emptyButtonText: {
    color: COLORS.white,
    fontWeight: '600',
  },
  content: {
    flex: 1,
  },
  tripInfo: {
    backgroundColor: COLORS.surface,
    margin: 20,
    padding: 16,
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  tripInfoContent: {
    flex: 1,
  },
  tripTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 4,
  },
  tripDate: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  tripBudget: {
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: '600',
  },
  dayTabs: {
    marginHorizontal: 20,
    marginBottom: 20,
  },
  dayTab: {
    backgroundColor: COLORS.surface,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    marginRight: 8,
    alignItems: 'center',
  },
  dayTabActive: {
    backgroundColor: COLORS.primary,
  },
  dayTabText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  dayTabTextActive: {
    color: COLORS.white,
  },
  dayTabDate: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  dayTabDateActive: {
    color: COLORS.white,
  },
  activitiesContainer: {
    paddingHorizontal: 20,
  },
  activitiesHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  activitiesTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  addActivityButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  addActivityText: {
    color: COLORS.primary,
    fontWeight: '600',
    fontSize: 14,
  },
  activityCard: {
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: RADIUS.lg,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.sm,
  },
  activityHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  activityIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  activityEmoji: {
    fontSize: 20,
  },
  activityInfo: {
    flex: 1,
  },
  activityName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 4,
  },
  activityLocation: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  activityTime: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  activityCost: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  activityDescription: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 8,
    marginBottom: 12,
  },
  activityActions: {
    flexDirection: 'row',
    gap: 16,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  actionText: {
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: '500',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.surface,
  },
  modalCancel: {
    fontSize: 16,
    color: COLORS.textSecondary,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  modalSave: {
    fontSize: 16,
    color: COLORS.primary,
    fontWeight: '600',
  },
  modalContent: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 8,
  },
  input: {
    backgroundColor: COLORS.surface,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    fontSize: 16,
    color: COLORS.text,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  typeSelector: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  typeOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
  },
  typeOptionActive: {
    backgroundColor: COLORS.primary,
  },
  typeEmoji: {
    fontSize: 16,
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

