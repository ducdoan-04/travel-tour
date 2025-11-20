import { COLORS } from "@/constants/theme";
import { styles } from "@/styles/auth.styles";
import { useSSO } from "@clerk/clerk-expo";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import { View, Text, TouchableOpacity, ActivityIndicator, StatusBar, Platform, TextInput } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Login() {
  const { startSSOFlow } = useSSO();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
  });
  const [rememberMe, setRememberMe] = useState(false);

  const handleGoogleSignIn = async () => {
    if (isLoading) return;
    
    setIsLoading(true);
    try {
      const { createdSessionId, setActive } = await startSSOFlow({ 
        strategy: "oauth_google"
      });

      if (setActive && createdSessionId) {
        await setActive({ session: createdSessionId });
        setTimeout(() => {
          router.replace("/(tabs)");
        }, 300);
      }
    } catch (error: any) {
      console.error("OAuth error:", error);
      if (error?.message?.includes('redirect') || error?.code === 'redirect') {
        return;
      }
      setIsLoading(false);
      alert("Đăng nhập thất bại. Vui lòng thử lại.");
    }
  };

  const handleSubmit = () => {
    // TODO: Implement email/password login
    alert(isSignUp ? "Đăng ký thành công!" : "Đăng nhập thành công!");
  };

  return (
    <SafeAreaView style={styles.container} edges={Platform.OS === 'web' ? [] : ['top']}>
      <StatusBar barStyle="light-content" backgroundColor="#0F4C75" translucent={false} />
      <View style={styles.mainContainer}>
        {/* LEFT SIDE - FORM */}
        <View style={styles.formContainer}>
          <View style={styles.formContent}>
          {/* Branding */}
          <View style={styles.branding}>
            <Text style={styles.brandName}>Travel Tour</Text>
            <Text style={styles.brandTagline}>Explore More. Experience Life.</Text>
          </View>

          {/* Toggle Buttons */}
          <View style={styles.toggleContainer}>
            <TouchableOpacity
              style={[styles.toggleButton, isSignUp && styles.toggleButtonActive]}
              onPress={() => setIsSignUp(true)}
            >
              <Text style={[styles.toggleText, isSignUp && styles.toggleTextActive]}>
                Đăng ký
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.toggleButton, !isSignUp && styles.toggleButtonActive]}
              onPress={() => setIsSignUp(false)}
            >
              <Text style={[styles.toggleText, !isSignUp && styles.toggleTextActive]}>
                Đăng nhập
              </Text>
            </TouchableOpacity>
          </View>

          {/* Heading */}
          <Text style={styles.heading}>Bắt đầu hành trình của bạn</Text>
          <Text style={styles.subHeading}>Đăng {isSignUp ? 'ký' : 'nhập'} với tài khoản mở</Text>

          {/* Social Login */}
          <View style={styles.socialContainer}>
            <TouchableOpacity style={styles.socialButton}>
              <Ionicons name="logo-apple" size={24} color={COLORS.text} />
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.socialButton}
              onPress={handleGoogleSignIn}
              disabled={isLoading}
            >
              {isLoading ? (
                <ActivityIndicator size="small" color={COLORS.primary} />
              ) : (
                <Ionicons name="logo-google" size={24} color={COLORS.primary} />
              )}
            </TouchableOpacity>
            <TouchableOpacity style={styles.socialButton}>
              <Ionicons name="logo-twitter" size={24} color={COLORS.text} />
            </TouchableOpacity>
          </View>

          {/* Divider */}
          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>hoặc</Text>
            <View style={styles.dividerLine} />
          </View>

          {/* Form Fields */}
          {isSignUp && (
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Tên người dùng</Text>
              <TextInput
                style={styles.input}
                placeholder="Nhập tên người dùng"
                value={formData.username}
                onChangeText={(text) => setFormData({ ...formData, username: text })}
                placeholderTextColor={COLORS.textSecondary}
              />
            </View>
          )}

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Email</Text>
            <TextInput
              style={styles.input}
              placeholder="Nhập email của bạn"
              value={formData.email}
              onChangeText={(text) => setFormData({ ...formData, email: text })}
              keyboardType="email-address"
              autoCapitalize="none"
              placeholderTextColor={COLORS.textSecondary}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Mật khẩu</Text>
            <View style={styles.passwordContainer}>
              <TextInput
                style={styles.passwordInput}
                placeholder="Nhập mật khẩu"
                value={formData.password}
                onChangeText={(text) => setFormData({ ...formData, password: text })}
                secureTextEntry={!showPassword}
                placeholderTextColor={COLORS.textSecondary}
              />
              <TouchableOpacity
                onPress={() => setShowPassword(!showPassword)}
                style={styles.eyeButton}
              >
                <Ionicons
                  name={showPassword ? "eye-off-outline" : "eye-outline"}
                  size={20}
                  color={COLORS.textSecondary}
                />
              </TouchableOpacity>
            </View>
          </View>

          {/* Remember Me */}
          <TouchableOpacity
            style={styles.rememberContainer}
            onPress={() => setRememberMe(!rememberMe)}
          >
            <View style={[styles.checkbox, rememberMe && styles.checkboxChecked]}>
              {rememberMe && <Ionicons name="checkmark" size={16} color={COLORS.white} />}
            </View>
            <Text style={styles.rememberText}>Ghi nhớ đăng nhập</Text>
          </TouchableOpacity>

          {/* Submit Button */}
          <TouchableOpacity
            style={styles.submitButton}
            onPress={handleSubmit}
            activeOpacity={0.8}
          >
            <Text style={styles.submitButtonText}>Bắt đầu</Text>
          </TouchableOpacity>
          </View>
        </View>

        {/* RIGHT SIDE - IMAGE */}
        <View style={styles.imageContainer}>
          <View style={styles.imageWrapper}>
            <View style={styles.imagePlaceholder}>
              <Ionicons name="airplane" size={120} color="rgba(255, 255, 255, 0.3)" />
            </View>
            
            {/* Text Overlays */}
            <View style={styles.overlayTop}>
              <View style={styles.overlayCard}>
                <Text style={styles.overlayTitle}>
                  Du lịch thế giới, theo cách của bạn! ❤️
                </Text>
                <Text style={styles.overlaySubtitle}>
                  Khám phá điểm đến theo nhịp độ của bạn, với hành trình cá nhân hóa & trải nghiệm khó quên.
                </Text>
                <Ionicons name="arrow-forward" size={20} color={COLORS.white} style={styles.overlayArrow} />
              </View>
            </View>

            <View style={styles.overlayBottom}>
              <Text style={styles.overlayHeading}>Khám phá thế giới, vượt qua ranh giới!</Text>
              <TouchableOpacity style={styles.overlayButton}>
                <Text style={styles.overlayButtonText}>Bắt đầu hành trình ngay hôm nay!</Text>
              </TouchableOpacity>
            </View>

            {/* Navigation Arrows */}
            <View style={styles.navArrows}>
              <TouchableOpacity style={styles.navArrow}>
                <Ionicons name="chevron-back" size={20} color={COLORS.white} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.navArrow}>
                <Ionicons name="chevron-forward" size={20} color={COLORS.white} />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}
