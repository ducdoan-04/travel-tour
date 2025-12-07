import { COLORS } from '@/constants/theme';
import { useAuth, useUser } from '@clerk/clerk-expo';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useMutation } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { Id } from 'convex/values';
import ProfileForm from '@/components/settings/profile-form';
import PreferencesSection from '@/components/settings/preferences-section';
import NotificationsSection from '@/components/settings/notifications-section';
import LanguageCurrency from '@/components/settings/language-currency';
import { useAuthStore } from '@/store/useAuthStore';

interface SettingsWebProps {
  convexUser?: any;
}

export default function SettingsWeb({ convexUser }: SettingsWebProps) {
  const router = useRouter();
  const { user } = useUser();
  const { signOut } = useAuth();
  const { logout } = useAuthStore();
  const updatePreferences = useMutation(api.users.updatePreferences);
  const updateUserName = useMutation(api.users.updateUserName);
  const updateAvatar = useMutation(api.users.updateAvatar);

  // Initialize preferences from Convex user
  const [preferences, setPreferences] = useState({
    interests: convexUser?.preferences?.interests || ['beach', 'culture', 'food'],
    budget: convexUser?.preferences?.budget || 5000000,
    currency: convexUser?.preferences?.currency || 'VND',
    language: convexUser?.preferences?.language || 'vi',
  });

  // Update preferences when convexUser changes
  useEffect(() => {
    if (convexUser?.preferences) {
      setPreferences({
        interests: convexUser.preferences.interests || [],
        budget: convexUser.preferences.budget || 5000000,
        currency: convexUser.preferences.currency || 'VND',
        language: convexUser.preferences.language || 'vi',
      });
    }
  }, [convexUser]);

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
    <View style={styles.container}>
      {/* Top Navigation */}
      <View style={styles.topNav}>
        <View style={styles.topNavContent}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={COLORS.text} />
          </TouchableOpacity>
          <View style={styles.topNavTitle}>
            <Text style={styles.topNavTitleText}>Cài đặt</Text>
          </View>
          <View style={styles.topNavActions} />
        </View>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          {/* Profile Form */}
          <ProfileForm
            name={convexUser?.name || user?.fullName || user?.firstName || ''}
            email={user?.primaryEmailAddress?.emailAddress || ''}
            avatar={convexUser?.avatar || user?.imageUrl}
            onSave={async (name?: string, avatar?: string) => {
              if (!convexUser?._id) {
                Alert.alert('Lỗi', 'Không tìm thấy thông tin người dùng');
                return;
              }
              try {
                if (name && name !== convexUser.name) {
                  await updateUserName({ userId: convexUser._id as Id<'users'>, name });
                }
                if (avatar && avatar !== convexUser.avatar) {
                  await updateAvatar({ userId: convexUser._id as Id<'users'>, avatar });
                }
                Alert.alert('Thành công', 'Đã lưu thông tin cá nhân');
              } catch (error: any) {
                Alert.alert('Lỗi', error.message || 'Không thể lưu thông tin. Vui lòng thử lại.');
              }
            }}
          />

          {/* Preferences */}
          <PreferencesSection
            interests={preferences.interests}
            budget={preferences.budget}
            onInterestsChange={async (interests) => {
              setPreferences({ ...preferences, interests });
              if (convexUser?._id) {
                try {
                  await updatePreferences({
                    userId: convexUser._id as Id<'users'>,
                    preferences: { ...preferences, interests },
                  });
                } catch (error: any) {
                  Alert.alert('Lỗi', error.message || 'Không thể cập nhật sở thích. Vui lòng thử lại.');
                }
              }
            }}
            onBudgetChange={async (budget) => {
              setPreferences({ ...preferences, budget });
              if (convexUser?._id) {
                try {
                  await updatePreferences({
                    userId: convexUser._id as Id<'users'>,
                    preferences: { ...preferences, budget },
                  });
                } catch (error: any) {
                  Alert.alert('Lỗi', error.message || 'Không thể cập nhật ngân sách. Vui lòng thử lại.');
                }
              }
            }}
          />

          {/* Notifications */}
          <NotificationsSection />

          {/* Language & Currency */}
          <LanguageCurrency
            language={preferences.language}
            currency={preferences.currency}
            onLanguageChange={async (language) => {
              setPreferences({ ...preferences, language });
              if (convexUser?._id) {
                try {
                  await updatePreferences({
                    userId: convexUser._id as Id<'users'>,
                    preferences: { ...preferences, language },
                  });
                } catch (error: any) {
                  Alert.alert('Lỗi', error.message || 'Không thể cập nhật ngôn ngữ. Vui lòng thử lại.');
                }
              }
            }}
            onCurrencyChange={async (currency) => {
              setPreferences({ ...preferences, currency });
              if (convexUser?._id) {
                try {
                  await updatePreferences({
                    userId: convexUser._id as Id<'users'>,
                    preferences: { ...preferences, currency },
                  });
                } catch (error: any) {
                  Alert.alert('Lỗi', error.message || 'Không thể cập nhật tiền tệ. Vui lòng thử lại.');
                }
              }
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
    maxWidth: 1000,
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
    maxWidth: 800,
    width: '100%',
    alignSelf: 'center',
    padding: 24,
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

