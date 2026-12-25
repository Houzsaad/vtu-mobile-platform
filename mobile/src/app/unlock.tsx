import { useEffect, useState } from "react";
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
import PasswordInput from "../components/PasswordInput";
import { apiPost } from "../api/client";
import { getItem, removeItem, saveItem } from "../utils/storage";
import { setUnlocked } from "../utils/session";
import { Palette } from "../constants/theme";
import { useTheme, useThemedStyles } from "../context/ThemeContext";

const mask = (id: string) => {
  if (id.includes("@")) {
    const [name, domain] = id.split("@");
    return `${name.slice(0, 2)}***@${domain}`;
  }
  return id.length > 7 ? `${id.slice(0, 4)}****${id.slice(-3)}` : id;
};

const firstMessage = (data: any): string => {
  if (!data) return "";
  if (typeof data === "string") return data;
  const v: any = Object.values(data)[0];
  return String(Array.isArray(v) ? v[0] : v ?? "");
};

export default function Unlock() {
  const router = useRouter();
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const [identifier, setIdentifier] = useState("");
  const [firstName, setFirstName] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      const id = await getItem("login_identifier");
      if (!id) {
        router.replace("/login");
        return;
      }
      setIdentifier(id);
      try {
        const saved = await getItem("user");
        const name = saved ? JSON.parse(saved)?.full_name : "";
        if (name) setFirstName(String(name).split(" ")[0]);
      } catch {
        // the name is only for the greeting
      }
    })();
  }, [router]);

  const unlock = async () => {
    if (loading || !password || !identifier) return;
    setLoading(true);
    setError("");
    try {
      const res = await apiPost("/api/accounts/login/", { identifier, password });
      if (!res?.access || !res?.refresh) {
        setError("Something went wrong, try again");
        return;
      }
      await saveItem("access_token", res.access);
      await saveItem("refresh_token", res.refresh);
      await saveItem("user", JSON.stringify(res));
      setUnlocked(true);
      router.replace("/home");
    } catch (e: any) {
      if (e?.status === 400 || e?.status === 401) {
        setError(firstMessage(e.data) || "Wrong password");
      } else {
        setError("Something went wrong, try again");
      }
    } finally {
      setLoading(false);
    }
  };

  const switchAccount = async () => {
    await removeItem("access_token");
    await removeItem("refresh_token");
    await removeItem("user");
    await removeItem("login_identifier");
    setUnlocked(false);
    router.replace("/login");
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
        <View style={styles.header}>
          <Text style={styles.title}>
            Welcome back{firstName ? `, ${firstName}` : ""}
          </Text>
          <Text style={styles.subtitle}>
            Enter your password to continue
            {identifier ? ` as ${mask(identifier)}` : ""}
          </Text>
        </View>

        <PasswordInput
          placeholder="Password"
          value={password}
          onChangeText={setPassword}
        />

        {error ? (
          <View style={styles.errorBox}>
            <Ionicons name="alert-circle" size={18} color={colors.error} />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        <Pressable
          onPress={unlock}
          disabled={loading || !password}
          style={({ pressed }) => [
            styles.button,
            pressed && { backgroundColor: colors.primaryDark },
            (loading || !password) && { opacity: 0.6 },
          ]}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>Login</Text>
          )}
        </Pressable>

        <View style={styles.links}>
          <Pressable onPress={() => router.push("/forgot-password")}>
            <Text style={styles.linkText}>Forgot password?</Text>
          </Pressable>
          <Pressable onPress={switchAccount}>
            <Text style={styles.mutedLink}>Not you?</Text>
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
    header: { marginBottom: 28 },
    title: { fontSize: 28, fontWeight: "bold", color: colors.text },
    subtitle: { fontSize: 15, color: colors.textMuted, marginTop: 6 },
    errorBox: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      marginBottom: 16,
    },
    errorText: { color: colors.error, fontSize: 14, flexShrink: 1 },
    button: {
      backgroundColor: colors.primary,
      padding: 16,
      borderRadius: 10,
      alignItems: "center",
      marginTop: 4,
    },
    buttonText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
    links: {
      flexDirection: "row",
      justifyContent: "space-between",
      marginTop: 22,
    },
    linkText: { color: colors.primary, fontSize: 14, fontWeight: "600" },
    mutedLink: { color: colors.textMuted, fontSize: 14, fontWeight: "600" },
  });