import BookingsList from '@/components/trip/bookings-list';
import BudgetBreakdown from '@/components/trip/budget-breakdown';
import DayTimeline, { Day } from '@/components/trip/day-timeline';
import TripHeader from '@/components/trip/trip-header';
import { COLORS, RADIUS, SHADOWS, SPACING } from '@/constants/theme';
import { api } from '@/convex/_generated/api';
import { Id } from '@/convex/_generated/dataModel';
import { useTripStore } from '@/store/useTripStore';
import { User, useUser } from '@clerk/clerk-expo';
import { Ionicons } from '@expo/vector-icons';
import { useMutation, useQuery } from 'convex/react';
import React, { useEffect, useMemo, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Modal,
    ScrollView,
    Share,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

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
  const updateTripMutation = useMutation(api.trips.updateTrip);
  const deleteTripMutation = useMutation(api.trips.deleteTrip);
  const updateItineraryMutation = useMutation(api.trips.updateItinerary);
  const shareTripMutation = useMutation(api.trips.shareTrip);
  
  // Query lại convexUser nếu chưa có (fallback)
  const { user: clerkUser } = useUser();
  const convexUserFromQuery = useQuery(
    api.users.getUser,
    (clerkUser?.id && !convexUser) ? { clerkId: clerkUser.id } : "skip"
  );
  
  // Ưu tiên dùng convexUser từ props, nếu không có thì dùng từ query
  const finalConvexUser = convexUser || convexUserFromQuery;
  const finalUser = user || clerkUser;
  
  // Debug logging
  useEffect(() => {
    console.log('🔍 PlanningMobile - User state:', {
      userFromProps: user,
      clerkUser,
      finalUser,
      convexUserFromProps: convexUser,
      convexUserFromQuery,
      finalConvexUser,
      hasFinalConvexUser: !!finalConvexUser,
      finalConvexUserId: finalConvexUser?._id,
    });
  }, [user, clerkUser, finalUser, convexUser, convexUserFromQuery, finalConvexUser]);
  
  // Load trips từ Convex
  const trips = useQuery(
    api.trips.getUserTrips,
    finalConvexUser?._id ? { userId: finalConvexUser._id } : "skip"
  );

  // Load bookings cho current trip
  const tripBookings = useQuery(
    api.bookings.getTripBookings,
    currentTrip?._id ? { tripId: currentTrip._id as Id<'trips'> } : "skip"
  );

  // Transform bookings for display
  const transformedBookings = React.useMemo(() => {
    if (!tripBookings) return [];
    return tripBookings.map((booking) => ({
      id: booking._id,
      name: booking.name,
      type: booking.type as 'hotel' | 'flight' | 'attraction' | 'restaurant' | 'transport',
      location: booking.location.name || booking.location.address,
      price: booking.price,
      status: booking.status as 'pending' | 'confirmed' | 'cancelled' | 'completed',
      checkIn: booking.checkIn,
      checkOut: booking.checkOut,
      paymentMethod: booking.paymentMethod,
    }));
  }, [tripBookings]);

  // Track the last created trip ID to auto-select it
  const [lastCreatedTripId, setLastCreatedTripId] = useState<Id<"trips"> | null>(null);

  // Update trips trong store khi có data mới
  useEffect(() => {
    if (trips) {
      console.log('📋 Trips updated from Convex:', trips.length, 'trips');
      setTrips(trips);
      
      // Only clear if currentTrip was deleted
      if (currentTrip && !trips.find(t => t._id === currentTrip._id)) {
        console.log('🔄 Current trip not found, clearing selection');
        setCurrentTrip(null);
      }
      
      // Reset lastCreatedTripId after trips are loaded
      if (lastCreatedTripId) {
        setLastCreatedTripId(null);
      }
    } else {
      console.log('⏳ Trips query is loading...');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trips, lastCreatedTripId]);

  // Subscribe to currentTrip changes (real-time)
  const currentTripData = useQuery(
    api.trips.getTrip,
    currentTrip?._id ? { tripId: currentTrip._id as Id<'trips'> } : "skip"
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
  const [isDeleting, setIsDeleting] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const [showEditTrip, setShowEditTrip] = useState(false);
  const [isEditingTrip, setIsEditingTrip] = useState(false);
  const [editTrip, setEditTrip] = useState({
    title: '',
    destination: '',
    startDate: '',
    endDate: '',
    budget: '',
  });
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

  // Helper function to calculate budget breakdown
  const calculateBudgetBreakdown = (trip: any, bookings: any[]) => {
    const categories: { [key: string]: { planned: number; actual: number; icon: string } } = {
      hotel: { planned: 0, actual: 0, icon: '🏨' },
      restaurant: { planned: 0, actual: 0, icon: '🍽️' },
      attraction: { planned: 0, actual: 0, icon: '🏛️' },
      transport: { planned: 0, actual: 0, icon: '🚗' },
      flight: { planned: 0, actual: 0, icon: '✈️' },
      other: { planned: 0, actual: 0, icon: '🎯' },
    };

    // Calculate from activities in itinerary
    if (trip?.itinerary) {
      trip.itinerary.forEach((day: any) => {
        if (day.activities) {
          day.activities.forEach((activity: any) => {
            const cost = activity.cost || 0;
            const type = activity.type || 'other';
            const categoryKey = categories[type] ? type : 'other';
            categories[categoryKey].actual += cost;
          });
        }
      });
    }

    // Calculate from bookings
    bookings.forEach((booking) => {
      const cost = booking.price || 0;
      const type = booking.type || 'other';
      const categoryKey = categories[type] ? type : 'other';
      categories[categoryKey].actual += cost;
    });

    const totalActual = Object.values(categories).reduce((sum, cat) => sum + cat.actual, 0);
    const totalBudget = trip?.budget || 0;
    
    Object.keys(categories).forEach((key) => {
      if (totalActual > 0) {
        categories[key].planned = Math.round((categories[key].actual / totalActual) * totalBudget);
      } else {
        categories[key].planned = Math.round(totalBudget / Object.keys(categories).length);
      }
    });

    return Object.entries(categories)
      .filter(([_, cat]) => cat.actual > 0 || cat.planned > 0)
      .map(([key, cat]) => ({
        category: key === 'hotel' ? 'Khách sạn' :
                  key === 'restaurant' ? 'Ăn uống' :
                  key === 'attraction' ? 'Tham quan' :
                  key === 'transport' ? 'Di chuyển' :
                  key === 'flight' ? 'Chuyến bay' : 'Khác',
        planned: cat.planned,
        actual: cat.actual,
        icon: cat.icon,
      }));
  };

  // Calculate budget breakdown for current trip
  const budgetCategories = useMemo(() => {
    if (!currentTrip) return [];
    return calculateBudgetBreakdown(currentTrip, tripBookings || []);
  }, [currentTrip, tripBookings]);

  const totalSpent = useMemo(() => {
    return budgetCategories.reduce((sum, cat) => sum + cat.actual, 0);
  }, [budgetCategories]);

  // Transform itinerary for DayTimeline component
  const timelineDays = useMemo(() => {
    if (!currentTrip?.itinerary) return [];
    return currentTrip.itinerary as Day[];
  }, [currentTrip]);

  const activityTypes = [
    { id: 'attraction', name: 'Điểm tham quan', icon: '🏛️' },
    { id: 'restaurant', name: 'Nhà hàng', icon: '🍽️' },
    { id: 'hotel', name: 'Khách sạn', icon: '🏨' },
    { id: 'transport', name: 'Di chuyển', icon: '🚗' },
  ];

  const handleCreateTrip = async () => {
    // Debug logging
    console.log('🔍 Creating trip - Debug info:', {
      finalConvexUser,
      hasConvexUser: !!finalConvexUser,
      convexUserId: finalConvexUser?._id,
      finalUser,
      hasUser: !!finalUser,
      clerkId: finalUser?.id,
    });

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
    if (!finalConvexUser?._id) {
      console.error('❌ ConvexUser is missing:', {
        finalConvexUser,
        finalUser,
        hasUser: !!finalUser,
        clerkId: finalUser?.id,
        convexUserFromProps: convexUser,
        convexUserFromQuery,
      });
      Alert.alert(
        'Lỗi', 
        'Không tìm thấy thông tin người dùng. Vui lòng đăng nhập lại hoặc đợi vài giây để hệ thống đồng bộ.'
      );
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
        userId: finalConvexUser._id,
        title: newTrip.title.trim(),
        destination: newTrip.destination.trim(),
        startDate: newTrip.startDate,
        endDate: newTrip.endDate,
        budget: parseFloat(newTrip.budget),
      });

      console.log('✅ Trip created successfully!');
      console.log('📝 Trip ID:', tripId);
      console.log('👤 User ID:', finalConvexUser._id);
      console.log('📋 Trip data:', {
        title: newTrip.title.trim(),
        destination: newTrip.destination.trim(),
        startDate: newTrip.startDate,
        endDate: newTrip.endDate,
        budget: parseFloat(newTrip.budget),
      });
      console.log('💡 Data được lưu vào Convex Database. Xem trong Convex Dashboard: https://dashboard.convex.dev/d/coordinated-bandicoot-468');

      // Set the tripId so useEffect can find and set it as currentTrip when trips updates
      setLastCreatedTripId(tripId);
      
      setShowCreateTrip(false);
      setNewTrip({ title: '', destination: '', startDate: '', endDate: '', budget: '' });
      
      // Real-time subscription will update trips list, and useEffect will set the new trip as currentTrip
      Alert.alert('Thành công', 'Chuyến đi đã được tạo');
    } catch (error: any) {
      console.error('❌ Error creating trip:', error);
      console.error('❌ Error details:', {
        message: error?.message,
        stack: error?.stack,
        name: error?.name,
        finalConvexUser: finalConvexUser,
        userId: finalConvexUser?._id,
      });
      
      // Hiển thị error message chi tiết hơn
      const errorMessage = error?.message || 'Không thể tạo chuyến đi. Vui lòng thử lại.';
      Alert.alert('Lỗi', errorMessage);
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
    if (!selectedDay) {
      Alert.alert('Lỗi', 'Vui lòng chọn ngày');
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
        tripId: currentTrip._id as Id<'trips'>,
        itinerary: updatedItinerary,
      });

      setShowAddActivity(false);
      setNewActivity({ name: '', type: 'attraction', location: '', time: '', duration: '', cost: '', description: '' });
      // Keep selectedDay so user can add more activities to the same day
      
      Alert.alert('Thành công', 'Hoạt động đã được thêm vào lịch trình');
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

  const handleEditTrip = async () => {
    if (!currentTrip) {
      Alert.alert('Lỗi', 'Không tìm thấy chuyến đi');
      return;
    }

    if (!editTrip.title.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập tên chuyến đi');
      return;
    }
    if (!editTrip.destination.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập điểm đến');
      return;
    }
    if (!editTrip.startDate) {
      Alert.alert('Lỗi', 'Vui lòng chọn ngày bắt đầu');
      return;
    }
    if (!editTrip.endDate) {
      Alert.alert('Lỗi', 'Vui lòng chọn ngày kết thúc');
      return;
    }
    if (new Date(editTrip.startDate) > new Date(editTrip.endDate)) {
      Alert.alert('Lỗi', 'Ngày kết thúc phải sau ngày bắt đầu');
      return;
    }
    if (!editTrip.budget || parseFloat(editTrip.budget) <= 0) {
      Alert.alert('Lỗi', 'Vui lòng nhập ngân sách hợp lệ');
      return;
    }

    try {
      setIsEditingTrip(true);

      await updateTripMutation({
        tripId: currentTrip._id as Id<'trips'>,
        title: editTrip.title.trim(),
        destination: editTrip.destination.trim(),
        startDate: editTrip.startDate,
        endDate: editTrip.endDate,
        budget: parseFloat(editTrip.budget),
      });

      console.log('✅ Trip updated successfully!');
      setShowEditTrip(false);
      Alert.alert('Thành công', 'Chuyến đi đã được cập nhật');
    } catch (error: any) {
      console.error('❌ Error updating trip:', error);
      Alert.alert('Lỗi', error?.message || 'Không thể cập nhật chuyến đi. Vui lòng thử lại.');
    } finally {
      setIsEditingTrip(false);
    }
  };

  const performDelete = async (trip: any) => {
    try {
      setIsDeleting(true);
      
      // Log trip ID để debug
      console.log('🗑️ Starting deletion process...');
      console.log('🗑️ Trip ID:', trip._id);
      console.log('🗑️ Trip ID type:', typeof trip._id);
      console.log('🗑️ Trip ID length:', trip._id?.length);
      console.log('🗑️ Trip title:', trip.title);
      
      // Xóa trip từ database bằng ID
      console.log('🔄 Calling deleteTripMutation...');
      console.log('🔄 Mutation params:', { tripId: trip._id, tripIdType: typeof trip._id });
      
      if (!trip._id) {
        throw new Error('Trip ID is missing');
      }
      
      const result = await deleteTripMutation({ tripId: trip._id as Id<'trips'> });
      console.log('✅ Trip deleted successfully!', result);
      
      if (!result) {
        throw new Error('Delete mutation returned no result');
      }
      
      // Clear current trip if it was the deleted one
      if (currentTrip && currentTrip._id === trip._id) {
        console.log('🔄 Clearing current trip selection');
        setCurrentTrip(null);
      }
      
      // Đợi một chút để đảm bảo mutation hoàn tất
      await new Promise(resolve => setTimeout(resolve, 100));
      
      Alert.alert('Thành công', 'Chuyến đi và tất cả bookings liên quan đã được xóa');
      // Danh sách sẽ tự động reload nhờ real-time subscription của Convex
      console.log('✅ Delete completed, waiting for list to update...');
    } catch (error: any) {
      console.error('❌ Error deleting trip:', error);
      console.error('❌ Error details:', {
        message: error?.message,
        stack: error?.stack,
        tripId: trip._id,
        tripIdType: typeof trip._id,
        errorName: error?.name,
      });
      Alert.alert('Lỗi', error?.message || 'Không thể xóa chuyến đi. Vui lòng thử lại.');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleDeleteTrip = async (tripToDelete?: any, skipConfirmation = false) => {
    console.log('🔍 handleDeleteTrip called with:', tripToDelete, 'skipConfirmation:', skipConfirmation);
    const trip = tripToDelete || currentTrip;
    
    if (!trip) {
      console.error('❌ No trip found to delete');
      Alert.alert('Lỗi', 'Không tìm thấy chuyến đi');
      return;
    }

    if (isDeleting) {
      console.log('⏳ Already deleting, skipping...');
      return; // Prevent multiple clicks
    }

    // Nếu skip confirmation, xóa trực tiếp
    if (skipConfirmation) {
      await performDelete(trip);
      return;
    }

    console.log('📋 Showing delete confirmation for trip:', trip.title, trip._id);

    Alert.alert(
      'Xóa chuyến đi',
      `Bạn có chắc chắn muốn xóa "${trip.title}"? Hành động này không thể hoàn tác.`,
      [
        { 
          text: 'Hủy', 
          style: 'cancel',
          onPress: () => console.log('❌ Delete cancelled by user')
        },
        {
          text: 'Xóa',
          style: 'destructive',
          onPress: () => performDelete(trip),
        },
      ]
    );
  };

  const handleShareTrip = async () => {
    if (!currentTrip) {
      Alert.alert('Lỗi', 'Không tìm thấy chuyến đi');
      return;
    }

    if (isSharing) {
      return; // Prevent multiple clicks
    }

    try {
      setIsSharing(true);
      const shareLink = `https://your-app.com/trip/${currentTrip._id}`;
      
      await shareTripMutation({ 
        tripId: currentTrip._id as Id<'trips'>,
        shareLink: shareLink
      });
      
      // Use native Share API
      try {
        const tripTitle = currentTrip?.title || 'Chuyến đi';
        await Share.share({
          message: `Chia sẻ chuyến đi: ${tripTitle}\n${shareLink}`,
          url: shareLink,
        });
      } catch (shareError) {
        // Fallback: show alert with link
        Alert.alert('Chia sẻ', `Link: ${shareLink}`);
      }
    } catch (error: any) {
      console.error('❌ Error sharing trip:', error);
      Alert.alert('Lỗi', error?.message || 'Không thể chia sẻ chuyến đi. Vui lòng thử lại.');
    } finally {
      setIsSharing(false);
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

      {!trips || trips.length === 0 ? (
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
      ) : !currentTrip ? (
        // Trip list - show when no trip is selected
        <View style={styles.tripsListContainer}>
          <Text style={styles.tripsListTitle}>Chọn chuyến đi để xem chi tiết</Text>
          <ScrollView showsVerticalScrollIndicator={false}>
            {trips.map((trip) => (
              <TouchableOpacity
                key={trip._id}
                style={styles.tripCard}
                onPress={(e) => {
                  // Prevent selection if delete button was clicked
                  if ((e.target as any)?.closest?.('[data-delete-button]')) {
                    return;
                  }
                  setCurrentTrip(trip);
                }}
                activeOpacity={0.7}
              >
                <View style={styles.tripCardContent}>
                  <View style={styles.tripCardHeaderRow}>
                    <Text style={styles.tripCardTitle}>{trip.title}</Text>
                    <TouchableOpacity
                      data-delete-button="true"
                      onPress={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        console.log('🗑️ Delete button clicked for trip:', trip._id, trip.title);
                        if (!isDeleting) {
                          handleDeleteTrip(trip);
                        }
                      }}
                      onPressIn={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                      }}
                      onPressOut={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                      }}
                      style={styles.deleteButton}
                      disabled={isDeleting}
                      activeOpacity={0.7}
                    >
                      <Ionicons name="trash-outline" size={20} color={isDeleting ? COLORS.textSecondary : "#FF6B6B"} />
                    </TouchableOpacity>
                  </View>
                  <Text style={styles.tripCardDestination}>{trip.destination}</Text>
                  <Text style={styles.tripCardDate}>
                    {new Date(trip.startDate).toLocaleDateString('vi-VN')} - {new Date(trip.endDate).toLocaleDateString('vi-VN')}
                  </Text>
                  <View style={styles.tripCardFooter}>
                    <Text style={styles.tripCardBudget}>
                      {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(trip.budget)}
                    </Text>
                    <View style={[styles.tripCardStatus, { backgroundColor: trip.status === 'planning' ? COLORS.warning + '20' : trip.status === 'confirmed' ? COLORS.primary + '20' : COLORS.textSecondary + '20' }]}>
                      <Text style={[styles.tripCardStatusText, { color: trip.status === 'planning' ? COLORS.warning : trip.status === 'confirmed' ? COLORS.primary : COLORS.textSecondary }]}>
                        {trip.status === 'planning' ? 'Đang lên kế hoạch' : trip.status === 'confirmed' ? 'Đã xác nhận' : trip.status}
                      </Text>
                    </View>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      ) : (
        // Trip details view
        <View style={styles.tripDetailsContainer}>
          <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
            {/* Back to list button */}
            <TouchableOpacity
              style={styles.backToListButton}
              onPress={() => setCurrentTrip(null)}
            >
              <Ionicons name="arrow-back" size={20} color={COLORS.primary} />
              <Text style={styles.backToListText}>Quay lại danh sách</Text>
            </TouchableOpacity>

            {/* Trip Header */}
            {currentTrip && (
              <>
                <TripHeader
                  title={currentTrip.title}
                  destination={currentTrip.destination}
                  startDate={currentTrip.startDate}
                  endDate={currentTrip.endDate}
                  budget={currentTrip.budget}
                  status={currentTrip.status}
                  onEdit={() => {
                    setEditTrip({
                      title: currentTrip.title,
                      destination: currentTrip.destination,
                      startDate: currentTrip.startDate,
                      endDate: currentTrip.endDate,
                      budget: currentTrip.budget.toString(),
                    });
                    setShowEditTrip(true);
                  }}
                  onDelete={isDeleting ? undefined : () => handleDeleteTrip(currentTrip)}
                  onShare={isSharing ? undefined : handleShareTrip}
                />

              {/* Day Timeline */}
              <View style={styles.timelineContainer}>
                <View style={styles.timelineHeader}>
                  <Text style={styles.timelineTitle}>Lịch trình</Text>
                  <TouchableOpacity 
                    style={styles.addActivityHeaderButton}
                    onPress={() => {
                      // Set selected day to first day if not set
                      if (!selectedDay && timelineDays.length > 0) {
                        setSelectedDay(1);
                      }
                      setShowAddActivity(true);
                    }}
                  >
                    <Ionicons name="add-circle" size={20} color={COLORS.primary} />
                    <Text style={styles.addActivityHeaderText}>Thêm hoạt động</Text>
                  </TouchableOpacity>
                </View>
                <DayTimeline 
                  days={timelineDays}
                  onActivityDelete={async (activityId: string) => {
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
                              const updatedItinerary = currentItinerary.map(day => ({
                                ...day,
                                activities: day.activities.filter(a => a.id !== activityId),
                              }));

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
                  onActivityEdit={(activity) => {
                    // Set form data for editing
                    const dayIndex = timelineDays.findIndex(day => 
                      day.activities.some(a => a.id === activity.id)
                    );
                    if (dayIndex >= 0) {
                      setSelectedDay(timelineDays[dayIndex].day);
                    }
                    setNewActivity({
                      name: activity.name,
                      type: activity.type as Activity['type'],
                      location: typeof activity.location === 'string' ? activity.location : activity.location?.name || '',
                      time: activity.time,
                      duration: activity.duration.toString(),
                      cost: activity.cost?.toString() || '',
                      description: activity.description || '',
                    });
                    setShowAddActivity(true);
                  }}
                />
              </View>

                {/* Bookings List */}
                <BookingsList bookings={transformedBookings} />

                {/* Budget Breakdown */}
                <BudgetBreakdown
                  totalBudget={currentTrip.budget}
                  totalSpent={totalSpent}
                  categories={budgetCategories}
                />
              </>
            )}
          </ScrollView>

          {/* Loading overlay for delete/share */}
          {(isDeleting || isSharing) && (
            <View style={styles.loadingOverlay}>
              <ActivityIndicator size="large" color={COLORS.primary} />
              <Text style={styles.loadingText}>
                {isDeleting ? 'Đang xóa...' : 'Đang chia sẻ...'}
              </Text>
            </View>
          )}
        </View>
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
              <Text style={styles.inputLabel}>Chọn ngày</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.daySelector}>
                {itinerary.map((day) => (
                  <TouchableOpacity
                    key={day.day}
                    style={[
                      styles.daySelectorOption,
                      selectedDay === day.day && styles.daySelectorOptionActive
                    ]}
                    onPress={() => setSelectedDay(day.day)}
                  >
                    <Text style={[
                      styles.daySelectorText,
                      selectedDay === day.day && styles.daySelectorTextActive
                    ]}>
                      Ngày {day.day}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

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

      {/* Edit Trip Modal */}
      <Modal visible={showEditTrip} animationType="slide" presentationStyle="pageSheet">
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowEditTrip(false)}>
              <Text style={styles.modalCancel}>Hủy</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Chỉnh sửa chuyến đi</Text>
            <TouchableOpacity onPress={handleEditTrip} disabled={isEditingTrip}>
              <Text style={[styles.modalSave, isEditingTrip && { opacity: 0.5 }]}>
                {isEditingTrip ? 'Đang lưu...' : 'Lưu'}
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
                value={editTrip.title}
                onChangeText={(text) => setEditTrip(prev => ({ ...prev, title: text }))}
              />
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Điểm đến</Text>
              <TextInput
                style={styles.input}
                placeholder="Ví dụ: Đà Nẵng"
                placeholderTextColor={COLORS.textSecondary}
                value={editTrip.destination}
                onChangeText={(text) => setEditTrip(prev => ({ ...prev, destination: text }))}
              />
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Ngày bắt đầu</Text>
              <TextInput
                style={styles.input}
                placeholder="DD/MM/YYYY"
                placeholderTextColor={COLORS.textSecondary}
                value={editTrip.startDate}
                onChangeText={(text) => setEditTrip(prev => ({ ...prev, startDate: text }))}
              />
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Ngày kết thúc</Text>
              <TextInput
                style={styles.input}
                placeholder="DD/MM/YYYY"
                placeholderTextColor={COLORS.textSecondary}
                value={editTrip.endDate}
                onChangeText={(text) => setEditTrip(prev => ({ ...prev, endDate: text }))}
              />
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Ngân sách (VND)</Text>
              <TextInput
                style={styles.input}
                placeholder="Ví dụ: 5000000"
                placeholderTextColor={COLORS.textSecondary}
                value={editTrip.budget}
                onChangeText={(text) => setEditTrip(prev => ({ ...prev, budget: text }))}
                keyboardType="numeric"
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
  tripInfoContainer: {
    marginBottom: SPACING.lg,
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
  tripActionButtons: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginTop: SPACING.md,
  },
  deleteTripButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: '#FF6B6B',
  },
  deleteTripButtonText: {
    color: '#FF6B6B',
    fontWeight: '600',
    fontSize: 14,
  },
  tripDetailsContainer: {
    flex: 1,
    position: 'relative',
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
    gap: 16,
    borderRadius: RADIUS.xl,
  },
  loadingText: {
    fontSize: 16,
    color: COLORS.white,
    fontWeight: '600',
  },
  timelineContainer: {
    marginBottom: SPACING.xl,
  },
  timelineHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.lg,
    paddingHorizontal: SPACING.md,
  },
  timelineTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  addActivityHeaderButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    backgroundColor: COLORS.primary + '15',
    borderRadius: RADIUS.md,
  },
  addActivityHeaderText: {
    color: COLORS.primary,
    fontWeight: '600',
    fontSize: 14,
  },
  daySelector: {
    marginTop: SPACING.xs,
  },
  daySelectorOption: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    marginRight: SPACING.sm,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    borderWidth: 2,
    borderColor: COLORS.border,
  },
  daySelectorOptionActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  daySelectorText: {
    fontSize: 14,
    color: COLORS.text,
    fontWeight: '600',
  },
  daySelectorTextActive: {
    color: COLORS.white,
  },
  tripsListContainer: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  tripsListTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 16,
  },
  tripCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  tripCardContent: {
    flex: 1,
  },
  tripCardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  tripCardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
    flex: 1,
    marginRight: 8,
  },
  deleteButton: {
    padding: 4,
    borderRadius: 4,
    minWidth: 28,
    minHeight: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tripCardDestination: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  tripCardDate: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginBottom: 12,
  },
  tripCardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  tripCardBudget: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.primary,
  },
  tripCardStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  tripCardStatusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  backToListButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 20,
    paddingVertical: 8,
    paddingHorizontal: 12,
    alignSelf: 'flex-start',
  },
  backToListText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.primary,
  },
});

