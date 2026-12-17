import { useCallback, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useFocusEffect } from "expo-router";
import { apiGet } from "../api/client";
import { colors } from "../constants/theme";
import TransactionRow, { Transaction } from "../components/TransactionRow";
import { useRouter } from "expo-router";

export default function RecentTransactions() {
  const [items, setItems] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const router = useRouter();

  // reloads every time Home comes back into view
  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      apiGet("/api/wallet/transactions/")
        .then((data) => {
          if (!cancelled) {
            setItems(data.results.slice(0, 3));
            setError(false);
          }
        })
        .catch(() => {
          if (!cancelled) setError(true);
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
      return () => {
        cancelled = true;
      };
    }, [])
  );

  return (
    <View>
      {loading && <Text style={styles.note}>Loading...</Text>}
      {error && <Text style={styles.note}>Could not load transactions.</Text>}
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
    </View>
  );
} 

const styles = StyleSheet.create({
  note: { textAlign: "center", color: colors.textMuted, marginBottom: 10 },
});