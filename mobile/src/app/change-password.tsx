import { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import PasswordInput from "../components/PasswordInput";
import { apiPost } from "../api/client";
import { Palette } from "../constants/theme";
import { useTheme, useThemedStyles } from "../context/ThemeContext";

export default function ChangePassword() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const [form, setForm] = useState({
    current_password: "",
    new_password: "",
    confirm_new_password: "",
  });
  const [errors, setErrors] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const setField = (name: string, value: string) =>
    setForm((prev) => ({ ...prev, [name]: value }));

  const handleSubmit = async () => {
    setLoading(true);
    setErrors({});
    setDone(false);
    try {
      await apiPost("/api/accounts/change-password/", form, { auth: true });
      setDone(true);
      setForm({ current_password: "", new_password: "", confirm_new_password: "" });
    } catch (e: any) {
      setErrors(e?.data || { detail: "Something went wrong, try again" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={[styles.header, { paddingTop: insets.top + 14 }]}>
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <Ionicons name="arrow-back" size={24} color={colors.dark} />
        </Pressable>
        <Text style={styles.title}>Change password</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.hint}>
          Use at least 8 characters, with uppercase, lowercase, a number and a
          symbol.
        </Text>

        <PasswordInput
          placeholder="Current password"
          value={form.current_password}
          onChangeText={(t) => setField("current_password", t)}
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

        {Object.keys(errors).length > 0 && (
          <View style={styles.messages}>
            {Object.entries(errors).map(([field, msg]) => (
              <View key={field} style={styles.messageRow}>
                <Ionicons name="alert-circle" size={16} color={colors.error} />
                <Text style={styles.errorText}>
                  {field.replace(/_/g, " ")}:{" "}
                  {Array.isArray(msg) ? msg.join(", ") : String(msg)}
                </Text>
              </View>
            ))}
          </View>
        )}

        {done && (
          <View style={styles.messageRow}>
            <Ionicons name="checkmark-circle" size={18} color={colors.success} />
            <Text style={styles.successText}>Password changed successfully</Text>
          </View>
        )}

        <Pressable
          onPress={handleSubmit}
          disabled={loading}
          style={({ pressed }) => [
            styles.button,
            pressed && { backgroundColor: colors.primaryDark },
            loading && { opacity: 0.7 },
          ]}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>Update password</Text>
          )}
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
    messages: { marginBottom: 14, gap: 6 },
    messageRow: {
      flexDirection: "row",
      alignItems: "flex-start",
      gap: 6,
      marginBottom: 6,
    },
    errorText: { color: colors.error, fontSize: 14, flexShrink: 1 },
    successText: { color: colors.success, fontSize: 14, fontWeight: "600" },
    button: {
      backgroundColor: colors.primary,
      padding: 16,
      borderRadius: 10,
      alignItems: "center",
      marginTop: 10,
    },
    buttonText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
  });