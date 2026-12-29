import { useCallback, useEffect, useRef, useState } from "react";
import {
  Animated,
  Easing,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Href, useFocusEffect, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { apiGet } from "../../api/client";
import { getItem, removeItem, saveItem } from "../../utils/storage";
import { Palette } from "../../constants/theme";
import { useTheme, useThemedStyles } from "../../context/ThemeContext";
import AnnouncementBanner from "../../components/AnnouncementBanner";
import RecentTransactions from "../../components/RecentTransactions";

type Service = {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  active: boolean;
  route?: string;
  
};

const SERVICES: Service[] = [
  { label: "Data", icon: "wifi", active: true, route: "/data" },
  { label: "Airtime", icon: "call", active: true, route: "/airtime" },
  { label: "Swap Airtime", icon: "swap-horizontal", active: false },
  { label: "Electricity", icon: "flash", active: false },
  { label: "Cable TV", icon: "tv-outline", active: false },
  { label: "Exams", icon: "school", active: false },
  { label: "Betting", icon: "football-outline", active: false },
  { label: "Data Card", icon: "card-outline", active: false },
];

const formatNaira = (value: string | number) =>
  "₦" +
  Number(value).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

export default function Home() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const [profile, setProfile] = useState<any>(null);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [showBalance, setShowBalance] = useState(true);
  

  // spinning refresh icon
  const spin = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!refreshing) {
      spin.setValue(0);
      return;
    }
    const loop = Animated.loop(
      Animated.timing(spin, {
        toValue: 1,
        duration: 800,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );
    loop.start();
    return () => loop.stop();
  }, [refreshing, spin]);

  const rotate = spin.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });

  useFocusEffect(
    useCallback(() => {
      getItem("balance_hidden").then((v) => setShowBalance(v !== "true"));
    }, [])
  );

  const toggleBalance = async () => {
    const next = !showBalance;
    setShowBalance(next);
    await saveItem("balance_hidden", next ? "false" : "true");
  };


const loadProfile = useCallback(
  async (manual = false) => {
    if (manual) setRefreshing(true);
    setError("");
    try {
      const token = await getItem("access_token");
      if (!token) {
        router.replace("/login");
        return;
      }
      setProfile(await apiGet("/api/accounts/profile/"));
    } catch (e: any) {
      if (e?.status === 401) {
        await removeItem("access_token");
        await removeItem("refresh_token");
        await removeItem("user");
        router.replace("/login");
      } else {
        setError("Could not load your account. Check your connection.");
      }
    } finally {
      if (manual) setRefreshing(false);
    }
  },
  [router]
);

  // reloads the balance every time Home comes back into view
  useFocusEffect(
    useCallback(() => {
      loadProfile();
    }, [loadProfile])
  );

  const firstName = profile?.full_name?.split(" ")[0] ?? "";

  return (
    <ScrollView
      style={styles.page}
      contentContainerStyle={{ paddingTop: insets.top + 12, paddingBottom: 100 }}
    >
      <AnnouncementBanner />

      {/* Wallet card */}
      <View style={styles.card}>
        <View style={styles.cardTop}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {firstName.charAt(0).toUpperCase()}
            </Text>
          </View>
          <Text style={styles.greeting}>Hey, {firstName || "there"}</Text>
          <Ionicons name="notifications" size={24} color="#fff" />
        </View>
      

        <Text style={styles.balanceLabel}>Wallet Balance</Text>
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
              size={26}
              color="#fff"
            />
          </Pressable>
          <Pressable onPress={() => loadProfile(true)} hitSlop={12} disabled={refreshing}>
            <Animated.View style={{ transform: [{ rotate }] }}>
              <Ionicons name="refresh" size={24} color="#fff" />
            </Animated.View>
          </Pressable>
        </View>

        {error ? <Text style={styles.cardError}>{error}</Text> : null}

        <View style={styles.actionsRow}>
          <QuickAction
            icon="add"
            label="Top Up"
            onPress={() => router.push("/fund")}
          />
          <QuickAction
            icon="wifi"
            label="Buy Data"
            onPress={() => router.push("/data")}
          />
          <QuickAction
            icon="time-outline"
            label="History"
            onPress={() => router.push("/history" as Href)}
          />
        </View>
      </View>
      
      {/* Services */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Our Services</Text>
      </View>

      <View style={styles.grid}>
        {SERVICES.map((s) => (
          <Pressable
            key={s.label}
            disabled={!s.active}
            onPress={() => {
              if (s.route) router.push(s.route as Href);
            }}
            style={styles.tileWrap}
          >
            <View style={[styles.tile, !s.active && styles.tileOff]}>
              <Ionicons
                name={s.icon}
                size={30}
                color={s.active ? "#fff" : colors.textMuted}
              />
              {!s.active && (
                <View style={styles.soon}>
                  <Text style={styles.soonText}>Soon</Text>
                </View>
              )}
            </View>
            <Text style={[styles.tileLabel, !s.active && { color: colors.textMuted }]}>
              {s.label}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* Recent transactions */}
      <View style={[styles.sectionHeader, styles.sectionRow]}>
        <Text style={styles.sectionTitle}>Recent Transactions</Text>
        <Pressable onPress={() => router.push("/history")}>
          <Text style={styles.seeAll}>See all</Text>
        </Pressable>
      </View>
      <RecentTransactions />
    </ScrollView>
  );
}

function QuickAction({
  icon,
  label,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress?: () => void;
}) {
  const styles = useThemedStyles(makeStyles);

  return (
    <Pressable style={styles.action} onPress={onPress}>
      <View style={styles.actionIcon}>
        <Ionicons name={icon} size={26} color="#fff" />
      </View>
      <Text style={styles.actionLabel}>{label}</Text>
    </Pressable>
  );
}

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
    page: { flex: 1, backgroundColor: colors.background },
    card: {
      backgroundColor: colors.primary,
      borderRadius: 24,
      marginHorizontal: 16,
      padding: 20,
    },
    cardTop: { flexDirection: "row", alignItems: "center", marginBottom: 18 },
    avatar: {
      width: 46,
      height: 46,
      borderRadius: 23,
      backgroundColor: "#fff",
      alignItems: "center",
      justifyContent: "center",
    },
    avatarText: { color: "#E11D2E", fontSize: 20, fontWeight: "bold" },
    greeting: {
      flex: 1,
      color: "#fff",
      fontSize: 20,
      fontWeight: "bold",
      marginLeft: 12,
    },
    balanceLabel: { color: "#fff", fontSize: 15, fontWeight: "600" },
    balanceRow: { flexDirection: "row", alignItems: "center", gap: 14, marginTop: 6 },
    balance: { color: "#fff", fontSize: 34, fontWeight: "bold" },
    cardError: { color: "#fff", fontSize: 13, marginTop: 8 },
    actionsRow: {
      flexDirection: "row",
      justifyContent: "space-around",
      marginTop: 22,
    },
    action: { alignItems: "center", gap: 8 },
    actionIcon: {
      width: 56,
      height: 56,
      borderRadius: 16,
      backgroundColor: "rgba(255,255,255,0.22)",
      alignItems: "center",
      justifyContent: "center",
    },
    actionLabel: { color: "#fff", fontSize: 14, fontWeight: "600" },
    sectionHeader: { paddingHorizontal: 20, marginTop: 28, marginBottom: 14 },
    sectionRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },
    sectionTitle: { fontSize: 20, fontWeight: "bold", color: colors.dark },
    seeAll: { color: colors.primary, fontSize: 14, fontWeight: "600" },
    grid: { flexDirection: "row", flexWrap: "wrap", paddingHorizontal: 8 },
    tileWrap: { width: "25%", alignItems: "center", marginBottom: 18 },
    tile: {
      width: 68,
      height: 68,
      borderRadius: 18,
      backgroundColor: colors.primary,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 8,
    },
    tileOff: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    soon: {
      position: "absolute",
      top: -6,
      right: -6,
      backgroundColor: "#111111",
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 8,
      paddingHorizontal: 6,
      paddingVertical: 2,
    },
    soonText: { color: "#fff", fontSize: 9, fontWeight: "bold" },
    tileLabel: {
      fontSize: 12,
      fontWeight: "600",
      color: colors.dark,
      textAlign: "center",
    },
  });