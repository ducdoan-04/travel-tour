import { COLORS } from '@/constants/theme';
import { useTripStore } from '@/store/useTripStore';
import { User } from '@clerk/clerk-expo';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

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
  const { currentTrip } = useTripStore();
  const [showCreateTrip, setShowCreateTrip] = useState(false);
  const [newTrip, setNewTrip] = useState({
    title: '',
    destination: '',
    startDate: '',
    endDate: '',
    budget: '',
  });

  const [selectedDay, setSelectedDay] = useState<number>(1);
  const [showAddActivity, setShowAddActivity] = useState(false);
  const [newActivity, setNewActivity] = useState({
    name: '',
    type: 'attraction' as Activity['type'],
    location: '',
    time: '',
    duration: '',
    cost: '',
    description: '',
  });

  // Mock itinerary data
  const mockItinerary: DayPlan[] = [
    {
      day: 1,
      date: '2024-01-15',
      activities: [
        {
          id: '1',
          name: 'Check-in khách sạn',
          type: 'hotel',
          location: 'InterContinental Đà Nẵng',
          time: '14:00',
          duration: 60,
          cost: 2500000,
          description: 'Nhận phòng và nghỉ ngơi'
        },
        {
          id: '2',
          name: 'Tham quan Bà Nà Hills',
          type: 'attraction',
          location: 'Bà Nà Hills',
          time: '16:00',
          duration: 180,
          cost: 800000,
          description: 'Cầu Vàng và khu vui chơi'
        }
      ]
    },
    {
      day: 2,
      date: '2024-01-16',
      activities: [
        {
          id: '3',
          name: 'Bãi biển Mỹ Khê',
          type: 'attraction',
          location: 'Bãi biển Mỹ Khê',
          time: '08:00',
          duration: 240,
          description: 'Tắm biển và thư giãn'
        },
        {
          id: '4',
          name: 'Ăn trưa hải sản',
          type: 'restaurant',
          location: 'Nhà hàng Hải Sản Mỹ Khê',
          time: '12:00',
          duration: 90,
          cost: 500000,
          description: 'Hải sản tươi ngon'
        }
      ]
    }
  ];

  const activityTypes = [
    { id: 'attraction', name: 'Điểm tham quan', icon: '🏛️' },
    { id: 'restaurant', name: 'Nhà hàng', icon: '🍽️' },
    { id: 'hotel', name: 'Khách sạn', icon: '🏨' },
    { id: 'transport', name: 'Di chuyển', icon: '🚗' },
  ];

  const handleCreateTrip = () => {
    // Logic tạo trip mới
    setShowCreateTrip(false);
    setNewTrip({ title: '', destination: '', startDate: '', endDate: '', budget: '' });
  };

  const handleAddActivity = () => {
    // Logic thêm activity
    setShowAddActivity(false);
    setNewActivity({ name: '', type: 'attraction', location: '', time: '', duration: '', cost: '', description: '' });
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
            {mockItinerary.map((day) => (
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

            {mockItinerary[selectedDay - 1]?.activities.map((activity) => (
              <View key={activity.id} style={styles.activityCard}>
                <View style={styles.activityHeader}>
                  <View style={[styles.activityIcon, { backgroundColor: getActivityColor(activity.type) + '20' }]}>
                    <Text style={styles.activityEmoji}>{getActivityIcon(activity.type)}</Text>
                  </View>
                  <View style={styles.activityInfo}>
                    <Text style={styles.activityName}>{activity.name}</Text>
                    <Text style={styles.activityLocation}>{activity.location}</Text>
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
                  <TouchableOpacity style={styles.actionButton}>
                    <Ionicons name="create-outline" size={16} color={COLORS.primary} />
                    <Text style={styles.actionText}>Sửa</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.actionButton}>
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
            <TouchableOpacity onPress={handleCreateTrip}>
              <Text style={styles.modalSave}>Tạo</Text>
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
            <TouchableOpacity onPress={handleAddActivity}>
              <Text style={styles.modalSave}>Thêm</Text>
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
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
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

