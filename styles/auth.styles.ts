// styles/auth.styles.ts
import { COLORS } from "@/constants/theme";
import { StyleSheet, Dimensions, Platform } from "react-native";

const { width, height } = Dimensions.get("window");
const isWeb = Platform.OS === 'web';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0F4C75", // Dark teal background
  },
  mainContainer: {
    flex: 1,
    flexDirection: isWeb ? "row" : "column",
  },
  // LEFT SIDE - FORM
  formContainer: {
    flex: isWeb ? 0.5 : 1,
    backgroundColor: COLORS.surface,
    justifyContent: "center",
    ...(isWeb && {
      borderTopRightRadius: 0,
      borderBottomRightRadius: 0,
    }),
  },
  formContent: {
    padding: isWeb ? 48 : 32,
    paddingTop: isWeb ? 48 : 32,
    paddingBottom: isWeb ? 48 : 32,
    ...(isWeb && {
      maxWidth: 520,
      alignSelf: "center",
      width: "100%",
    }),
  },
  branding: {
    marginBottom: 28,
  },
  brandName: {
    fontSize: 28,
    fontWeight: "800",
    color: COLORS.text,
    marginBottom: 6,
    letterSpacing: -0.3,
  },
  brandTagline: {
    fontSize: 15,
    color: COLORS.textSecondary,
    fontWeight: "400",
  },
  toggleContainer: {
    flexDirection: "row",
    marginBottom: 28,
    backgroundColor: COLORS.surfaceLight,
    borderRadius: 10,
    padding: 3,
  },
  toggleButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: "center",
  },
  toggleButtonActive: {
    backgroundColor: COLORS.text,
  },
  toggleText: {
    fontSize: 15,
    fontWeight: "600",
    color: COLORS.textSecondary,
  },
  toggleTextActive: {
    color: COLORS.white,
  },
  heading: {
    fontSize: 28,
    fontWeight: "800",
    color: COLORS.text,
    marginBottom: 6,
    lineHeight: 36,
  },
  subHeading: {
    fontSize: 15,
    color: COLORS.textSecondary,
    marginBottom: 20,
  },
  socialContainer: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 20,
  },
  socialButton: {
    flex: 1,
    height: 52,
    borderWidth: 1.5,
    borderColor: COLORS.surfaceLight,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: COLORS.surface,
  },
  divider: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.surfaceLight,
  },
  dividerText: {
    marginHorizontal: 14,
    fontSize: 13,
    color: COLORS.textSecondary,
    fontWeight: "500",
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: COLORS.text,
    marginBottom: 6,
  },
  input: {
    height: 50,
    backgroundColor: COLORS.surface,
    borderWidth: 1.5,
    borderColor: COLORS.surfaceLight,
    borderRadius: 10,
    paddingHorizontal: 14,
    fontSize: 15,
    color: COLORS.text,
  },
  passwordContainer: {
    flexDirection: "row",
    alignItems: "center",
    height: 50,
    backgroundColor: COLORS.surface,
    borderWidth: 1.5,
    borderColor: COLORS.surfaceLight,
    borderRadius: 10,
    paddingHorizontal: 14,
  },
  passwordInput: {
    flex: 1,
    fontSize: 15,
    color: COLORS.text,
  },
  eyeButton: {
    padding: 4,
  },
  rememberContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
  },
  checkbox: {
    width: 18,
    height: 18,
    borderWidth: 2,
    borderColor: COLORS.text,
    borderRadius: 4,
    marginRight: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  checkboxChecked: {
    backgroundColor: COLORS.text,
    borderColor: COLORS.text,
  },
  rememberText: {
    fontSize: 13,
    color: COLORS.text,
    fontWeight: "500",
  },
  submitButton: {
    height: 52,
    backgroundColor: COLORS.text,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: COLORS.text,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  submitButtonText: {
    fontSize: 15,
    fontWeight: "700",
    color: COLORS.white,
    letterSpacing: 0.3,
  },
  // RIGHT SIDE - IMAGE
  imageContainer: {
    flex: isWeb ? 0.5 : 0,
    ...(isWeb && {
      display: "flex",
    }),
    ...(!isWeb && {
      display: "none",
    }),
  },
  imageWrapper: {
    flex: 1,
    backgroundColor: "#0F4C75",
    position: "relative",
    overflow: "hidden",
  },
  imagePlaceholder: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#0F4C75",
    opacity: 0.9,
  },
  overlayTop: {
    position: "absolute",
    top: 32,
    right: 32,
    maxWidth: 280,
  },
  overlayCard: {
    backgroundColor: "rgba(255, 255, 255, 0.98)",
    borderRadius: 14,
    padding: 18,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 8,
  },
  overlayTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: COLORS.text,
    marginBottom: 6,
    lineHeight: 22,
  },
  overlaySubtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 18,
    marginBottom: 10,
  },
  overlayArrow: {
    alignSelf: "flex-end",
  },
  overlayBottom: {
    position: "absolute",
    bottom: 32,
    right: 32,
    maxWidth: 360,
  },
  overlayHeading: {
    fontSize: 28,
    fontWeight: "800",
    color: COLORS.white,
    marginBottom: 14,
    textShadowColor: "rgba(0, 0, 0, 0.4)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 6,
    lineHeight: 36,
  },
  overlayButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 10,
    alignSelf: "flex-start",
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  overlayButtonText: {
    fontSize: 14,
    fontWeight: "700",
    color: COLORS.white,
    letterSpacing: 0.2,
  },
  navArrows: {
    position: "absolute",
    bottom: 32,
    left: 32,
    flexDirection: "row",
    gap: 10,
  },
  navArrow: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(255, 255, 255, 0.25)",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.3)",
  },
});
