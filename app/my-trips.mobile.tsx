import { COLORS } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View, SafeAreaView, ActivityIndicator } from 'react-native';
import { useMutation } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { Id } from 'convex/values';
import TripCard from '@/components/trip/trip-card';
import FilterBar from '@/components/trip/filter-bar';
import SortOptions from '@/components/trip/sort-options';
import EmptyState from '@/components/trip/empty-state';
import { Trip } from '@/store/useTripStore';

type SortOption = 'date-desc' | 'date-asc' | 'budget-desc' | 'budget-asc' | 'title-asc';

interface MyTripsMobileProps {
  trips?: Trip[];
}

export default function MyTripsMobile({ trips = [] }: MyTripsMobileProps) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<Trip['status'] | undefined>(undefined);
  const [sortOption, setSortOption] = useState<SortOption>('date-desc');
  const deleteTrip = useMutation(api.trips.deleteTrip);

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
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    paddingHorizontal: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.surfaceLight,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: COLORS.text,
    paddingVertical: 12,
  },
});

