import { COLORS } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View, SafeAreaView } from 'react-native';
import TripCard from '@/components/trip/trip-card';
import FilterBar from '@/components/trip/filter-bar';
import SortOptions from '@/components/trip/sort-options';
import EmptyState from '@/components/trip/empty-state';
import { Trip } from '@/store/useTripStore';

type SortOption = 'date-desc' | 'date-asc' | 'budget-desc' | 'budget-asc' | 'title-asc';

// Mock trips data (same as web)
const getMockTrips = (): Trip[] => {
  return [
    {
      _id: 'trip-1' as any,
      userId: 'user-1' as any,
      title: 'Du lịch Đà Nẵng 3 ngày 2 đêm',
      destination: 'Đà Nẵng, Việt Nam',
      startDate: '2024-01-15',
      endDate: '2024-01-17',
      budget: 10000000,
      status: 'confirmed',
      itinerary: [],
      participants: ['user-1'],
      isShared: false,
      createdAt: Date.now() - 86400000 * 5,
      updatedAt: Date.now() - 86400000 * 5,
    },
    {
      _id: 'trip-2' as any,
      userId: 'user-1' as any,
      title: 'Khám phá Hà Nội',
      destination: 'Hà Nội, Việt Nam',
      startDate: '2024-02-10',
      endDate: '2024-02-15',
      budget: 15000000,
      status: 'planning',
      itinerary: [],
      participants: ['user-1', 'user-2'],
      isShared: false,
      createdAt: Date.now() - 86400000 * 2,
      updatedAt: Date.now() - 86400000 * 2,
    },
    {
      _id: 'trip-3' as any,
      userId: 'user-1' as any,
      title: 'Nghỉ dưỡng Phú Quốc',
      destination: 'Phú Quốc, Việt Nam',
      startDate: '2024-03-20',
      endDate: '2024-03-25',
      budget: 20000000,
      status: 'ongoing',
      itinerary: [],
      participants: ['user-1'],
      isShared: true,
      createdAt: Date.now() - 86400000 * 30,
      updatedAt: Date.now() - 86400000 * 1,
    },
    {
      _id: 'trip-4' as any,
      userId: 'user-1' as any,
      title: 'Tham quan Sài Gòn',
      destination: 'TP. Hồ Chí Minh, Việt Nam',
      startDate: '2023-12-01',
      endDate: '2023-12-05',
      budget: 8000000,
      status: 'completed',
      itinerary: [],
      participants: ['user-1'],
      isShared: false,
      createdAt: Date.now() - 86400000 * 60,
      updatedAt: Date.now() - 86400000 * 30,
    },
  ];
};

export default function MyTripsMobile() {
  const router = useRouter();
  const [trips] = useState<Trip[]>(getMockTrips());
  const [filteredTrips, setFilteredTrips] = useState<Trip[]>(trips);
  const [sortOption, setSortOption] = useState<SortOption>('date-desc');

  // Filter trips
  const handleFilterChange = (filters: { status?: Trip['status'] }) => {
    let filtered = [...trips];
    if (filters.status) {
      filtered = filtered.filter((trip) => trip.status === filters.status);
    }
    setFilteredTrips(filtered);
  };

  // Sort trips
  const handleSortChange = (sort: SortOption) => {
    setSortOption(sort);
  };

  // Apply sorting
  const sortedTrips = useMemo(() => {
    const sorted = [...filteredTrips];
    switch (sortOption) {
      case 'date-desc':
        return sorted.sort((a, b) => b.createdAt - a.createdAt);
      case 'date-asc':
        return sorted.sort((a, b) => a.createdAt - b.createdAt);
      case 'budget-desc':
        return sorted.sort((a, b) => b.budget - a.budget);
      case 'budget-asc':
        return sorted.sort((a, b) => a.budget - b.budget);
      case 'title-asc':
        return sorted.sort((a, b) => a.title.localeCompare(b.title));
      default:
        return sorted;
    }
  }, [filteredTrips, sortOption]);

  const handleEdit = (trip: Trip) => {
    router.push(`/trip/${trip._id}/edit`);
  };

  const handleDelete = (trip: Trip) => {
    Alert.alert(
      'Xóa chuyến đi',
      `Bạn có chắc chắn muốn xóa "${trip.title}"?`,
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Xóa',
          style: 'destructive',
          onPress: () => {
            setFilteredTrips((prev) => prev.filter((t) => t._id !== trip._id));
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Chuyến đi của tôi</Text>
        <TouchableOpacity
          onPress={() => router.push('/(tabs)/planning')}
          style={styles.addButton}
        >
          <Ionicons name="add-circle-outline" size={24} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          {/* Filters and Sort */}
          <View style={styles.filtersRow}>
            <FilterBar onFilterChange={handleFilterChange} />
          </View>
          <View style={styles.sortRow}>
            <SortOptions onSortChange={handleSortChange} />
          </View>

          {/* Trips List */}
          {sortedTrips.length === 0 ? (
            <EmptyState />
          ) : (
            <View style={styles.tripsList}>
              {sortedTrips.map((trip) => (
                <TripCard
                  key={trip._id}
                  trip={trip}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                />
              ))}
            </View>
          )}
        </View>
      </ScrollView>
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
  backButton: {
    width: 40,
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
  },
  addButton: {
    width: 40,
    padding: 8,
    alignItems: 'flex-end',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 16,
  },
  filtersRow: {
    marginBottom: 12,
  },
  sortRow: {
    marginBottom: 16,
  },
  tripsList: {
    gap: 16,
  },
});

