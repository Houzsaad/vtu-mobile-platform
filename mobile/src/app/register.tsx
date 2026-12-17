import { useState } from "react";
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
import PasswordInput from "../components/PasswordInput";
import { apiPost } from "../api/client";
import { Palette } from "../constants/theme";
import { useTheme, useThemedStyles } from "../context/ThemeContext";

const FIELD_LABELS: Record<string, string> = {
  full_name: "Full name",
  username: "Username",
  email: "Email",
  phone_number: "Phone number",
  password: "Password",
  confirm_password: "Confirm password",
  pin: "PIN",
  confirm_pin: "Confirm PIN",
  detail: "Error",
  non_field_errors: "Error",
};

export default function Register() {
  const router = useRouter();
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const [formData, setFormData] = useState({
    full_name: "",
    username: "",
    email: "",
    phone_number: "",
    password: "",
    confirm_password: "",
    pin: "",
    confirm_pin: "",
  });
  const [errors, setErrors] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(false);

  const setField = (name: string, value: string) =>
    setFormData((prev) => ({ ...prev, [name]: value }));

  const digitsOnly = (text: string, max: number) =>
    text.replace(/\D/g, "").slice(0, max);

  const handleSubmit = async () => {
    setLoading(true);
    setErrors({});
    try {
      await apiPost("/api/accounts/register/", formData);
      router.replace("/login");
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
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.title}>Create account</Text>
        <Text style={styles.subtitle}>Buy airtime and data in seconds.</Text>

        <TextInput
          placeholder="Full name"
          placeholderTextColor={colors.textMuted}
          value={formData.full_name}
          onChangeText={(t) => setField("full_name", t)}
          style={styles.input}
        />
        <TextInput
          placeholder="Username"
          placeholderTextColor={colors.textMuted}
          autoCapitalize="none"
          value={formData.username}
          onChangeText={(t) => setField("username", t)}
          style={styles.input}
        />
        <TextInput
          placeholder="Email"
          placeholderTextColor={colors.textMuted}
          autoCapitalize="none"
          keyboardType="email-address"
          value={formData.email}
          onChangeText={(t) => setField("email", t)}
          style={styles.input}
        />
        <TextInput
          placeholder="Phone number"
          placeholderTextColor={colors.textMuted}
          keyboardType="number-pad"
          value={formData.phone_number}
          onChangeText={(t) => setField("phone_number", digitsOnly(t, 11))}
          style={styles.input}
        />

        <PasswordInput
          placeholder="Password"
          value={formData.password}
          onChangeText={(t) => setField("password", t)}
        />
        <PasswordInput
          placeholder="Confirm password"
          value={formData.confirm_password}
          onChangeText={(t) => setField("confirm_password", t)}
        />
        <PasswordInput
          placeholder="4-digit PIN"
          value={formData.pin}
          onChangeText={(t) => setField("pin", digitsOnly(t, 4))}
          maxLength={4}
          numeric
        />
        <PasswordInput
          placeholder="Confirm PIN"
          value={formData.confirm_pin}
          onChangeText={(t) => setField("confirm_pin", digitsOnly(t, 4))}
          maxLength={4}
          numeric
        />

        {Object.keys(errors).length > 0 && (
          <View style={styles.errorBox}>
            {Object.entries(errors).map(([field, msg]) => (
              <View key={field} style={styles.errorRow}>
                <Ionicons name="alert-circle" size={16} color={colors.error} />
                <Text style={styles.errorText}>
                  {FIELD_LABELS[field] ?? field}:{" "}
                  {Array.isArray(msg) ? msg.join(", ") : String(msg)}
                </Text>
              </View>
            ))}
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
            <Text style={styles.buttonText}>Create account</Text>
          )}
        </Pressable>

        <View style={styles.loginRow}>
          <Text style={styles.loginText}>Already have an account? </Text>
          <Pressable onPress={() => router.replace("/login")}>
            <Text style={styles.linkText}>Login</Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
    flex: { flex: 1, backgroundColor: colors.background },
    container: { flexGrow: 1, justifyContent: "center", padding: 24 },
    title: { fontSize: 28, fontWeight: "bold", color: colors.text },
    subtitle: {
      fontSize: 15,
      color: colors.textMuted,
      marginTop: 4,
      marginBottom: 24,
    },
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
    errorBox: { marginBottom: 14, gap: 6 },
    errorRow: { flexDirection: "row", alignItems: "flex-start", gap: 6 },
    errorText: { color: colors.error, fontSize: 14, flexShrink: 1 },
    button: {
      backgroundColor: colors.primary,
      padding: 16,
      borderRadius: 10,
      alignItems: "center",
      marginTop: 6,
    },
    buttonText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
    loginRow: { flexDirection: "row", justifyContent: "center", marginTop: 20 },
    loginText: { color: colors.textMuted, fontSize: 14 },
    linkText: { color: colors.primary, fontSize: 14, fontWeight: "600" },
  });