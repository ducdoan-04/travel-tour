import { COLORS } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import TripCard from '@/components/trip/trip-card';
import FilterBar from '@/components/trip/filter-bar';
import SortOptions from '@/components/trip/sort-options';
import EmptyState from '@/components/trip/empty-state';
import { Trip } from '@/store/useTripStore';

type SortOption = 'date-desc' | 'date-asc' | 'budget-desc' | 'budget-asc' | 'title-asc';

// Mock trips data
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

export default function MyTripsWeb() {
  const router = useRouter();
  const [trips] = useState<Trip[]>(getMockTrips());
  const [filteredTrips, setFilteredTrips] = useState<Trip[]>(trips);
  const [sortOption, setSortOption] = useState<SortOption>('date-desc');

  // Remove input focus outline on web
  useEffect(() => {
    if (typeof document !== 'undefined') {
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
            // Delete logic
            setFilteredTrips((prev) => prev.filter((t) => t._id !== trip._id));
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      {/* Top Navigation */}
      <View style={styles.topNav}>
        <View style={styles.topNavContent}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={COLORS.text} />
          </TouchableOpacity>
          <View style={styles.topNavTitle}>
            <Text style={styles.topNavTitleText}>Chuyến đi của tôi</Text>
          </View>
          <View style={styles.topNavActions} />
        </View>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          {/* Header */}
          <View style={styles.header}>
            <View>
              <Text style={styles.title}>Chuyến đi của tôi</Text>
              <Text style={styles.subtitle}>
                {sortedTrips.length} chuyến đi {filteredTrips.length !== trips.length && `(${trips.length} tổng cộng)`}
              </Text>
            </View>
            <TouchableOpacity
              style={styles.createButton}
              onPress={() => router.push('/(tabs)/planning')}
            >
              <Ionicons name="add-circle-outline" size={20} color={COLORS.white} />
              <Text style={styles.createButtonText}>Tạo chuyến đi</Text>
            </TouchableOpacity>
          </View>

          {/* Filters and Sort */}
          <View style={styles.filtersRow}>
            <FilterBar onFilterChange={handleFilterChange} />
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
    maxWidth: 1200,
    width: '100%',
    alignSelf: 'center',
  },
  backButton: {
    padding: 8,
  },
  topNavTitle: {
    flex: 1,
    alignItems: 'center',
  },
  topNavTitleText: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
  },
  topNavActions: {
    width: 40,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    maxWidth: 1000,
    width: '100%',
    alignSelf: 'center',
    padding: 24,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 15,
    color: COLORS.textSecondary,
  },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
  },
  createButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.white,
  },
  filtersRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 16,
    marginBottom: 24,
  },
  tripsList: {
    gap: 16,
  },
});

