import { useEffect } from 'react';
import { useRouter } from 'expo-router';
import { useAuth, useUser } from '@clerk/clerk-expo';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { COLORS } from '@/constants/theme';
import { useAuthStore } from '@/store/useAuthStore';

export default function SSOCallback() {
  const router = useRouter();
  const { isSignedIn, isLoaded } = useAuth();
  const { user } = useUser();
  const { setUser } = useAuthStore();

  useEffect(() => {
    if (isLoaded) {
      if (isSignedIn && user) {
        // Set user in store
        setUser(user);
        // Redirect to main app
        router.replace('/(tabs)');
      } else {
        // OAuth failed or cancelled, redirect back to login
        setTimeout(() => {
          router.replace('/(auth)/login');
        }, 1000);
      }
    }
  }, [isLoaded, isSignedIn, user, router, setUser]);

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={COLORS.primary} />
      <Text style={styles.text}>Đang xử lý đăng nhập...</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
  },
  text: {
    marginTop: 16,
    color: COLORS.text,
    fontSize: 16,
  },
});

