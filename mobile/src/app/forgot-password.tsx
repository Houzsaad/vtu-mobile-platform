import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import PasswordInput from "../components/PasswordInput";
import { apiPost } from "../api/client";
import { Palette } from "../constants/theme";
import { useTheme, useThemedStyles } from "../context/ThemeContext";

const toMessages = (data: any): string[] => {
  if (!data) return ["Something went wrong, try again"];
  if (typeof data === "string") return [data];
  return Object.values(data)
    .flatMap((v) => (Array.isArray(v) ? v : [v]))
    .map(String);
};

export default function ForgotPassword() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);

  const [step, setStep] = useState<1 | 2>(1);
  const [email, setEmail] = useState("");
  const [form, setForm] = useState({
    code: "",
    new_password: "",
    confirm_new_password: "",
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [message, setMessage] = useState("");
  const [done, setDone] = useState(false);

  const setField = (name: string, value: string) =>
    setForm((prev) => ({ ...prev, [name]: value }));

  // after a successful reset, go to Login
  useEffect(() => {
    if (!done) return;
    const id = setTimeout(() => router.replace("/login"), 1500);
    return () => clearTimeout(id);
  }, [done, router]);

  const requestCode = async () => {
    if (loading || !email.trim()) return;
    setLoading(true);
    setErrors([]);
    setMessage("");
    try {
      const res = await apiPost("/api/accounts/forgot-password/", {
        email: email.trim(),
      });
      setMessage(res?.message ?? "A reset code has been sent.");
      setStep(2);
    } catch (e: any) {
      setErrors(
        e?.status ? toMessages(e.data) : ["Something went wrong, try again"]
      );
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async () => {
    if (loading) return;
    setLoading(true);
    setErrors([]);
    setMessage("");
    try {
      const res = await apiPost("/api/accounts/forgot-password/confirm/", {
        email: email.trim(),
        ...form,
      });
      setMessage(res?.message ?? "Password reset successfully.");
      setDone(true);
    } catch (e: any) {
      setErrors(
        e?.status ? toMessages(e.data) : ["Something went wrong, try again"]
      );
    } finally {
      setLoading(false);
    }
  };

  const canReset =
    form.code.length === 6 &&
    form.new_password.length > 0 &&
    form.confirm_new_password.length > 0;

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={[styles.header, { paddingTop: insets.top + 14 }]}>
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <Ionicons name="arrow-back" size={24} color={colors.dark} />
        </Pressable>
        <Text style={styles.title}>Forgot password</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        {step === 1 && (
          <>
            <Text style={styles.hint}>
              Enter the email on your account and we'll send you a 6-digit reset
              code.
            </Text>

            <TextInput
              placeholder="Your email"
              placeholderTextColor={colors.textMuted}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="email-address"
              value={email}
              onChangeText={setEmail}
              style={styles.input}
            />

            {errors.map((msg, i) => (
              <View key={i} style={styles.messageRow}>
                <Ionicons name="alert-circle" size={16} color={colors.error} />
                <Text style={styles.errorText}>{msg}</Text>
              </View>
            ))}

            <Pressable
              onPress={requestCode}
              disabled={loading || !email.trim()}
              style={({ pressed }) => [
                styles.button,
                pressed && { backgroundColor: colors.primaryDark },
                (loading || !email.trim()) && { opacity: 0.5 },
              ]}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.buttonText}>Send reset code</Text>
              )}
            </Pressable>
          </>
        )}

        {step === 2 && (
          <>
            {message ? (
              <View style={styles.messageRow}>
                <Ionicons name="checkmark-circle" size={18} color={colors.success} />
                <Text style={styles.successText}>{message}</Text>
              </View>
            ) : null}

            <Text style={styles.hint}>
              Enter the code we sent to {email.trim()} and choose a new password.
            </Text>

            <TextInput
              placeholder="6-digit code"
              placeholderTextColor={colors.textMuted}
              keyboardType="number-pad"
              maxLength={6}
              value={form.code}
              onChangeText={(t) => setField("code", t.replace(/\D/g, "").slice(0, 6))}
              editable={!done}
              style={styles.input}
            />
            <PasswordInput
              placeholder="New password"
              value={form.new_password}
              onChangeText={(t) => setField("new_password", t)}
            />
            <PasswordInput
              placeholder="Confirm new password"
              value={form.confirm_new_password}
              onChangeText={(t) => setField("confirm_new_password", t)}
            />

            {errors.map((msg, i) => (
              <View key={i} style={styles.messageRow}>
                <Ionicons name="alert-circle" size={16} color={colors.error} />
                <Text style={styles.errorText}>{msg}</Text>
              </View>
            ))}

            <Pressable
              onPress={resetPassword}
              disabled={loading || done || !canReset}
              style={({ pressed }) => [
                styles.button,
                pressed && { backgroundColor: colors.primaryDark },
                (loading || done || !canReset) && { opacity: 0.5 },
              ]}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.buttonText}>Reset password</Text>
              )}
            </Pressable>

            {!done && (
              <View style={styles.twoLinks}>
                <Pressable onPress={requestCode} disabled={loading}>
                  <Text style={styles.linkText}>Send a new code</Text>
                </Pressable>
                <Pressable
                  onPress={() => {
                    setStep(1);
                    setErrors([]);
                    setMessage("");
                    setForm({ code: "", new_password: "", confirm_new_password: "" });
                  }}
                  disabled={loading}
                >
                  <Text style={styles.linkText}>Change email</Text>
                </Pressable>
              </View>
            )}
          </>
        )}

        <Pressable onPress={() => router.replace("/login")} style={styles.backLink}>
          <Text style={styles.mutedLink}>← Back to login</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
    flex: { flex: 1, backgroundColor: colors.background },
    header: {
      flexDirection: "row",
      alignItems: "center",
      gap: 14,
      paddingHorizontal: 16,
      paddingBottom: 14,
    },
    title: { fontSize: 20, fontWeight: "bold", color: colors.dark },
    container: { padding: 20 },
    hint: { color: colors.textMuted, fontSize: 14, marginBottom: 20 },
    input: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 10,
      padding: 14,
      fontSize: 16,
      color: colors.text,
      marginBottom: 14,
    },
    messageRow: {
      flexDirection: "row",
      alignItems: "flex-start",
      gap: 6,
      marginBottom: 12,
    },
    errorText: { color: colors.error, fontSize: 14, flexShrink: 1 },
    successText: { color: colors.success, fontSize: 14, fontWeight: "600", flexShrink: 1 },
    button: {
      backgroundColor: colors.primary,
      padding: 16,
      borderRadius: 10,
      alignItems: "center",
      marginTop: 6,
    },
    buttonText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
    twoLinks: {
      flexDirection: "row",
      justifyContent: "space-between",
      marginTop: 18,
    },
    linkText: { color: colors.primary, fontSize: 14, fontWeight: "600" },
    backLink: { alignSelf: "center", marginTop: 28 },
    mutedLink: { color: colors.textMuted, fontSize: 14, fontWeight: "600" },
  });