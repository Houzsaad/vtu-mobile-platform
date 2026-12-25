import { useCallback, useState } from "react";
import {
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { apiGet } from "../../api/client";
import { getItem, removeItem, saveItem } from "../../utils/storage";
import { CUSTOMER_CARE_WHATSAPP } from "../../constants/config";
import { Palette } from "../../constants/theme";
import { useTheme, useThemedStyles } from "../../context/ThemeContext";
import { setUnlocked } from "../../utils/session";

const formatNaira = (value: string | number) =>
  "₦" +
  Number(value).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const clearSession = async () => {
  await removeItem("access_token");
  await removeItem("refresh_token");
  await removeItem("user");
  await removeItem("login_identifier");
  setUnlocked(false);
};

export default function Profile() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors, isDark, toggleTheme } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const [profile, setProfile] = useState<any>(null);
  const [error, setError] = useState("");
  const [showBalance, setShowBalance] = useState(true);

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;

      getItem("balance_hidden").then((v) => {
        if (!cancelled) setShowBalance(v !== "true");
      });

      (async () => {
        try {
          const token = await getItem("access_token");
          if (!token) {
            router.replace("/login");
            return;
          }
          const data = await apiGet("/api/accounts/profile/");
          if (!cancelled) {
            setProfile(data);
            setError("");
          }
        } catch (e: any) {
          if (e?.status === 401) {
            await clearSession();
            router.replace("/login");
          } else if (!cancelled) {
            setError("Could not load your profile. Check your connection.");
          }
        }
      })();

      return () => {
        cancelled = true;
      };
    }, [router])
  );

  const toggleBalance = async () => {
    const next = !showBalance;
    setShowBalance(next);
    await saveItem("balance_hidden", next ? "false" : "true");
  };

  const logout = async () => {
    await clearSession();
    router.replace("/login");
  };

  return (
    <ScrollView
      style={styles.page}
      contentContainerStyle={{
        paddingTop: insets.top + 24,
        paddingBottom: 40,
        paddingHorizontal: 16,
      }}
    >
      <View style={styles.top}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {profile?.full_name?.charAt(0).toUpperCase() ?? ""}
          </Text>
        </View>
        <Text style={styles.name}>{profile?.full_name ?? "Loading..."}</Text>
        <Text style={styles.email}>{profile?.email ?? ""}</Text>
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <View style={styles.balanceCard}>
        <Text style={styles.balanceLabel}>Wallet balance</Text>
        <View style={styles.balanceRow}>
          <Text style={styles.balance}>
            {!profile
              ? "₦ ..."
              : showBalance
              ? formatNaira(profile.wallet_balance)
              : "•••"}
          </Text>
          <Pressable onPress={toggleBalance} hitSlop={10}>
            <Ionicons
              name={showBalance ? "eye-outline" : "eye-off-outline"}
              size={24}
              color={colors.textMuted}
            />
          </Pressable>
        </View>
      </View>

      <View style={styles.menu}>
        <MenuItem
          icon="lock-closed-outline"
          label="Change password"
          onPress={() => router.push("/change-password")}
        />
        <MenuItem
          icon="keypad-outline"
          label="Change transaction PIN"
          onPress={() => router.push("/change-pin")}
        />
        <MenuItem
          icon="logo-whatsapp"
          label="Customer care"
          onPress={() =>
            Linking.openURL(`https://wa.me/${CUSTOMER_CARE_WHATSAPP}`)
          }
        />
        <View style={styles.item}>
          <Ionicons
            name={isDark ? "moon" : "sunny-outline"}
            size={22}
            color={colors.primary}
          />
          <Text style={styles.itemLabel}>Dark mode</Text>
          <Switch
            value={isDark}
            onValueChange={toggleTheme}
            trackColor={{ false: colors.border, true: colors.primary }}
            thumbColor="#fff"
          />
        </View>
      </View>

      <Pressable
        onPress={logout}
        style={({ pressed }) => [
          styles.logout,
          pressed && { backgroundColor: colors.surface },
        ]}
      >
        <Ionicons name="log-out-outline" size={20} color={colors.primary} />
        <Text style={styles.logoutText}>Logout</Text>
      </Pressable>
    </ScrollView>
  );
}

function MenuItem({
  icon,
  label,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);

  return (
    <Pressable onPress={onPress} style={[styles.item, styles.itemBorder]}>
      <Ionicons name={icon} size={22} color={colors.primary} />
      <Text style={styles.itemLabel}>{label}</Text>
      <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
    </Pressable>
  );
}

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
    page: { flex: 1, backgroundColor: colors.background },
    top: { alignItems: "center", marginBottom: 24 },
    avatar: {
      width: 84,
      height: 84,
      borderRadius: 42,
      backgroundColor: colors.primary,
      alignItems: "center",
      justifyContent: "center",
    },
    avatarText: { color: "#fff", fontSize: 36, fontWeight: "bold" },
    name: { fontSize: 22, fontWeight: "bold", color: colors.dark, marginTop: 12 },
    email: { fontSize: 14, color: colors.textMuted, marginTop: 2 },
    error: { color: colors.error, textAlign: "center", marginBottom: 12 },
    balanceCard: {
      backgroundColor: colors.surface,
      borderRadius: 16,
      padding: 18,
      marginBottom: 20,
    },
    balanceLabel: { color: colors.textMuted, fontSize: 14 },
    balanceRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginTop: 6,
    },
    balance: { fontSize: 28, fontWeight: "bold", color: colors.dark },
    menu: {
      backgroundColor: colors.surface,
      borderRadius: 16,
      overflow: "hidden",
      marginBottom: 24,
    },
    item: {
      flexDirection: "row",
      alignItems: "center",
      gap: 14,
      padding: 16,
    },
    itemBorder: { borderBottomWidth: 1, borderBottomColor: colors.border },
    itemLabel: { flex: 1, fontSize: 16, color: colors.dark, fontWeight: "500" },
    logout: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      borderWidth: 1.5,
      borderColor: colors.primary,
      borderRadius: 12,
      padding: 14,
    },
    logoutText: { color: colors.primary, fontSize: 16, fontWeight: "bold" },
  });