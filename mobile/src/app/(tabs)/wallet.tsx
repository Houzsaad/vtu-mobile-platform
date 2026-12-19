import { useCallback, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { apiGet } from "../../api/client";
import { getItem, removeItem, saveItem } from "../../utils/storage";
import { Palette } from "../../constants/theme";
import { useThemedStyles } from "../../context/ThemeContext";
import TransactionRow, { Transaction } from "../../components/TransactionRow";

const formatNaira = (value: string | number) =>
  "₦" +
  Number(value).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

export default function Wallet() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const styles = useThemedStyles(makeStyles);
  const [profile, setProfile] = useState<any>(null);
  const [items, setItems] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [showBalance, setShowBalance] = useState(true);

  // reloads every time the Wallet tab comes into view
  useFocusEffect(
    useCallback(() => {
      let cancelled = false;

      getItem("balance_hidden").then((v) => {
        if (!cancelled) setShowBalance(v !== "true");
      });

      (async () => {
        try {
          const [p, t] = await Promise.all([
            apiGet("/api/accounts/profile/"),
            apiGet("/api/wallet/transactions/"),
          ]);
          if (cancelled) return;
          setProfile(p);
          setItems(t.results.slice(0, 10));
          setError(false);
        } catch (e: any) {
          if (e?.status === 401) {
            await removeItem("access_token");
            await removeItem("refresh_token");
            await removeItem("user");
            router.replace("/login");
          } else if (!cancelled) {
            setError(true);
          }
        } finally {
          if (!cancelled) setLoading(false);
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

  return (
    <ScrollView
      style={styles.page}
      contentContainerStyle={{
        paddingTop: insets.top + 16,
        paddingBottom: 40,
      }}
    >
      <Text style={styles.title}>Wallet</Text>

      <View style={styles.card}>
        <Text style={styles.cardLabel}>Wallet balance</Text>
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
        </View>

        <Pressable
          onPress={() => router.push("/fund")}
          style={({ pressed }) => [styles.fundBtn, pressed && { opacity: 0.85 }]}
        >
          <Ionicons name="add-circle" size={20} color="#E11D2E" />
          <Text style={styles.fundText}>Fund wallet</Text>
        </Pressable>
      </View>

      <View style={styles.sectionRow}>
        <Text style={styles.sectionTitle}>Recent activity</Text>
        <Pressable onPress={() => router.push("/history")}>
          <Text style={styles.viewAll}>View all</Text>
        </Pressable>
      </View>

      {loading && <Text style={styles.note}>Loading...</Text>}
      {error && <Text style={styles.note}>Could not load your activity.</Text>}
      {!loading && !error && items.length === 0 && (
        <Text style={styles.note}>No transactions yet.</Text>
      )}
      {items.map((t) => (
        <TransactionRow
          key={t.id}
          t={t}
          onPress={() =>
            router.push({ pathname: "/receipt", params: { tx: JSON.stringify(t) } })
          }
        />
      ))}
    </ScrollView>
  );
}

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
    page: { flex: 1, backgroundColor: colors.background },
    title: {
      fontSize: 24,
      fontWeight: "bold",
      color: colors.dark,
      paddingHorizontal: 20,
      marginBottom: 16,
    },
    card: {
      backgroundColor: colors.primary,
      borderRadius: 24,
      marginHorizontal: 16,
      padding: 20,
    },
    cardLabel: { color: "#fff", fontSize: 15, fontWeight: "600" },
    balanceRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 14,
      marginTop: 6,
    },
    balance: { color: "#fff", fontSize: 34, fontWeight: "bold" },
    fundBtn: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      backgroundColor: "#fff",
      borderRadius: 14,
      padding: 14,
      marginTop: 20,
    },
    fundText: { color: "#E11D2E", fontSize: 16, fontWeight: "bold" },
    sectionRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingHorizontal: 20,
      marginTop: 28,
      marginBottom: 14,
    },
    sectionTitle: { fontSize: 20, fontWeight: "bold", color: colors.dark },
    viewAll: { color: colors.primary, fontSize: 14, fontWeight: "600" },
    note: { textAlign: "center", color: colors.textMuted, marginBottom: 10 },
  });