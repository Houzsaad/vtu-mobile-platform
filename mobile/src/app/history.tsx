import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { apiGet } from "../api/client";
import { removeItem } from "../utils/storage";
import { Palette } from "../constants/theme";
import { useTheme, useThemedStyles } from "../context/ThemeContext";
import TransactionRow, { Transaction } from "../components/TransactionRow";

export default function History() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const [items, setItems] = useState<Transaction[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(false);

  const load = useCallback(
    async (pageToLoad: number, replace = false) => {
      setLoading(true);
      setError(false);
      try {
        const data = await apiGet(`/api/wallet/transactions/?page=${pageToLoad}`);
        setItems((prev) => {
          if (replace) return data.results;
          const seen = new Set(prev.map((t) => t.id));
          return [...prev, ...data.results.filter((t: Transaction) => !seen.has(t.id))];
        });
        setPage(pageToLoad);
        setHasMore(!!data.next);
      } catch (e: any) {
        if (e?.status === 401) {
          await removeItem("access_token");
          await removeItem("refresh_token");
          await removeItem("user");
          router.replace("/login");
          return;
        }
        setError(true);
      } finally {
        setLoading(false);
      }
    },
    [router]
  );

  useEffect(() => {
    load(1, true);
  }, [load]);

  const onRefresh = async () => {
    setRefreshing(true);
    await load(1, true);
    setRefreshing(false);
  };

  const onEndReached = () => {
    if (!loading && hasMore && !error) load(page + 1);
  };

  return (
    <View style={[styles.page, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <Ionicons name="arrow-back" size={24} color={colors.dark} />
        </Pressable>
        <Text style={styles.title}>Transaction History</Text>
      </View>

      <FlatList
        data={items}
        keyExtractor={(t) => String(t.id)}
        renderItem={({ item }) => (
          <TransactionRow
            t={item}
            onPress={() =>
              router.push({
                pathname: "/receipt",
                params: { tx: JSON.stringify(item) },
              })
            }
          />
        )}
        contentContainerStyle={{ paddingTop: 8, paddingBottom: 40 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[colors.primary]}
            progressBackgroundColor={colors.surface}
          />
        }
        onEndReached={onEndReached}
        onEndReachedThreshold={0.4}
        ListEmptyComponent={
          !loading ? (
            <Text style={styles.note}>
              {error ? "Could not load transactions." : "No transactions yet."}
            </Text>
          ) : undefined
        }
        ListFooterComponent={
          loading && !refreshing ? (
            <ActivityIndicator color={colors.primary} style={{ marginTop: 12 }} />
          ) : error && items.length > 0 ? (
            <Pressable onPress={() => load(page + 1)}>
              <Text style={[styles.note, { color: colors.primary }]}>
                Could not load more. Tap to retry.
              </Text>
            </Pressable>
          ) : undefined
        }
      />
    </View>
  );
}

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
    page: { flex: 1, backgroundColor: colors.background },
    header: {
      flexDirection: "row",
      alignItems: "center",
      gap: 14,
      paddingHorizontal: 16,
      paddingVertical: 14,
    },
    title: { fontSize: 20, fontWeight: "bold", color: colors.dark },
    note: { textAlign: "center", color: colors.textMuted, marginTop: 24 },
  });