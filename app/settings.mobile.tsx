import { COLORS } from '@/constants/theme';
import { useAuth, useUser } from '@clerk/clerk-expo';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View, SafeAreaView } from 'react-native';
import ProfileForm from '@/components/settings/profile-form';
import PreferencesSection from '@/components/settings/preferences-section';
import NotificationsSection from '@/components/settings/notifications-section';
import LanguageCurrency from '@/components/settings/language-currency';
import { useAuthStore } from '@/store/useAuthStore';

export default function SettingsMobile() {
  const router = useRouter();
  const { user } = useUser();
  const { signOut } = useAuth();
  const { logout } = useAuthStore();

  // Mock user preferences
  const [preferences, setPreferences] = useState({
    interests: ['beach', 'culture', 'food'],
    budget: 5000000,
    currency: 'VND',
    language: 'vi',
  });

  const handleLogout = () => {
    Alert.alert(
      'Đăng xuất',
      'Bạn có chắc chắn muốn đăng xuất?',
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Đăng xuất',
          style: 'destructive',
          onPress: async () => {
            logout();
            await signOut();
            router.replace('/(auth)/login');
          },
        },
      ]
    );
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Xóa tài khoản',
      'Bạn có chắc chắn muốn xóa tài khoản? Hành động này không thể hoàn tác.',
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Xóa',
          style: 'destructive',
          onPress: () => {
            Alert.alert('Xóa tài khoản', 'Tính năng đang được phát triển');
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
        <Text style={styles.headerTitle}>Cài đặt</Text>
        <View style={styles.backButton} />
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          {/* Profile Form */}
          <ProfileForm
            name={user?.fullName || user?.firstName || ''}
            email={user?.primaryEmailAddress?.emailAddress || ''}
            avatar={user?.imageUrl}
            onSave={() => {
              Alert.alert('Thành công', 'Đã lưu thông tin cá nhân');
            }}
          />

          {/* Preferences */}
          <PreferencesSection
            interests={preferences.interests}
            budget={preferences.budget}
            onInterestsChange={(interests) => {
              setPreferences({ ...preferences, interests });
            }}
            onBudgetChange={(budget) => {
              setPreferences({ ...preferences, budget });
            }}
          />

          {/* Notifications */}
          <NotificationsSection />

          {/* Language & Currency */}
          <LanguageCurrency
            language={preferences.language}
            currency={preferences.currency}
            onLanguageChange={(language) => {
              setPreferences({ ...preferences, language });
            }}
            onCurrencyChange={(currency) => {
              setPreferences({ ...preferences, currency });
            }}
          />

          {/* Danger Zone */}
          <View style={styles.dangerZone}>
            <View style={styles.dangerHeader}>
              <Ionicons name="warning-outline" size={24} color="#FF6B6B" />
              <Text style={styles.dangerHeaderText}>Khu vực nguy hiểm</Text>
            </View>
            <View style={styles.dangerActions}>
              <TouchableOpacity
                style={styles.logoutButton}
                onPress={handleLogout}
                activeOpacity={0.7}
              >
                <Ionicons name="log-out-outline" size={20} color={COLORS.text} />
                <Text style={styles.logoutButtonText}>Đăng xuất</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.deleteButton}
                onPress={handleDeleteAccount}
                activeOpacity={0.7}
              >
                <Ionicons name="trash-outline" size={20} color="#FF6B6B" />
                <Text style={styles.deleteButtonText}>Xóa tài khoản</Text>
              </TouchableOpacity>
            </View>
          </View>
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
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 16,
  },
  dangerZone: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 20,
    marginTop: 8,
  },
  dangerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.surfaceLight,
  },
  dangerHeaderText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FF6B6B',
  },
  dangerActions: {
    gap: 12,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: COLORS.surfaceLight,
    borderWidth: 1,
    borderColor: COLORS.surfaceLight,
  },
  logoutButtonText: {
    fontSize: 16,
    fontWeight: '500',
    color: COLORS.text,
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: '#FF6B6B' + '20',
    borderWidth: 1,
    borderColor: '#FF6B6B',
  },
  deleteButtonText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#FF6B6B',
  },
});

