import { COLORS } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useMutation } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { Id } from 'convex/values';
import TripCard from '@/components/trip/trip-card';
import FilterBar from '@/components/trip/filter-bar';
import SortOptions from '@/components/trip/sort-options';
import EmptyState from '@/components/trip/empty-state';
import { Trip } from '@/store/useTripStore';

type SortOption = 'date-desc' | 'date-asc' | 'budget-desc' | 'budget-asc' | 'title-asc';

interface MyTripsWebProps {
  trips?: Trip[];
}

export default function MyTripsWeb({ trips = [] }: MyTripsWebProps) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<Trip['status'] | undefined>(undefined);
  const [sortOption, setSortOption] = useState<SortOption>('date-desc');
  const deleteTrip = useMutation(api.trips.deleteTrip);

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

  // Filter and search trips
  const filteredTrips = useMemo(() => {
    let filtered = [...trips];
    
    // Filter by status
    if (statusFilter) {
      filtered = filtered.filter((trip) => trip.status === statusFilter);
    }
    
    // Search by title or destination
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (trip) =>
          trip.title.toLowerCase().includes(query) ||
          trip.destination.toLowerCase().includes(query)
      );
    }
    
    return filtered;
  }, [trips, statusFilter, searchQuery]);

  // Sort trips
  const sortedTrips = useMemo(() => {
    const sorted = [...filteredTrips];
    switch (sortOption) {
      case 'date-desc':
        return sorted.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
      case 'date-asc':
        return sorted.sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
      case 'budget-desc':
        return sorted.sort((a, b) => (b.budget || 0) - (a.budget || 0));
      case 'budget-asc':
        return sorted.sort((a, b) => (a.budget || 0) - (b.budget || 0));
      case 'title-asc':
        return sorted.sort((a, b) => a.title.localeCompare(b.title));
      default:
        return sorted;
    }
  }, [filteredTrips, sortOption]);

  // Filter trips
  const handleFilterChange = (filters: { status?: Trip['status'] }) => {
    setStatusFilter(filters.status);
  };

  // Sort trips
  const handleSortChange = (sort: SortOption) => {
    setSortOption(sort);
  };

  const handleEdit = (trip: Trip) => {
    router.push(`/trip/${trip._id}/edit`);
  };

  const handleDelete = async (trip: Trip) => {
    Alert.alert(
      'Xóa chuyến đi',
      `Bạn có chắc chắn muốn xóa "${trip.title}"?`,
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Xóa',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteTrip({ tripId: trip._id as Id<'trips'> });
            } catch (error: any) {
              Alert.alert('Lỗi', error.message || 'Không thể xóa chuyến đi. Vui lòng thử lại.');
            }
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

          {/* Search */}
          <View style={styles.searchContainer}>
            <Ionicons name="search-outline" size={20} color={COLORS.textSecondary} style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="Tìm kiếm chuyến đi..."
              placeholderTextColor={COLORS.textSecondary}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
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
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    paddingHorizontal: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.surfaceLight,
    maxWidth: 500,
  },
  searchIcon: {
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: COLORS.text,
    paddingVertical: 12,
  },
  tripsList: {
    gap: 16,
  },
});

