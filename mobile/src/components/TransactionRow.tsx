import { Pressable, StyleSheet, Text, View } from "react-native";
import { Palette } from "../constants/theme";
import { useTheme, useThemedStyles } from "../context/ThemeContext";

export type Transaction = {
  id: number;
  type: string;
  amount: string | number;
  balance_after: string | number;
  recipient?: string;
  reference: string;
  created_at: string;
  status: string;
  refunded: boolean;
  description?: string; // added by the backend later
};

const LABELS: Record<string, string> = {
  deposit: "Deposit",
  airtime: "Airtime",
  data: "Data",
};

export const fmt = (value: string | number) =>
  Number(value).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

export function getState(t: Transaction) {
  if (t.refunded) return { key: "refunded", label: "Refunded" };
  if (t.status === "failed") return { key: "failed", label: "Failed" };
  if (t.status === "pending") return { key: "pending", label: "Pending" };
  return { key: "success", label: "Successful" };
}

export const BADGE: Record<string, { bg: string; fg: string }> = {
  success: { bg: "#DCFCE7", fg: "#15803D" },
  pending: { bg: "#FEF3C7", fg: "#B45309" },
  failed: { bg: "#FEE2E2", fg: "#B91C1C" },
  refunded: { bg: "#E5E7EB", fg: "#4B5563" },
};

export function amountLook(t: Transaction, c: Palette) {
  const state = getState(t);
  const isCredit = t.type === "deposit";
  if (state.key === "refunded" || state.key === "failed")
    return { sign: "", color: c.textMuted };
  if (state.key === "pending") return { sign: "", color: "#D97706" };
  return isCredit
    ? { sign: "+", color: c.success }
    : { sign: "−", color: c.dark };
}

export const titleOf = (t: Transaction) =>
  t.description || LABELS[t.type] || t.type;

export default function TransactionRow({
  t,
  onPress,
}: {
  t: Transaction;
  onPress?: () => void;
}) {
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const state = getState(t);
  const look = amountLook(t, colors);
  const badge = BADGE[state.key];

  return (
    <Pressable onPress={onPress} style={styles.row}>
      <View style={styles.left}>
        <Text style={styles.title} numberOfLines={1}>
          {titleOf(t)}
        </Text>
        {t.recipient ? (
          <Text style={styles.meta}>To: {t.recipient}</Text>
        ) : null}
        <Text style={styles.meta}>{new Date(t.created_at).toLocaleString()}</Text>
      </View>
      <View style={styles.right}>
        <Text style={[styles.amount, { color: look.color }]}>
          {look.sign}₦{fmt(t.amount)}
        </Text>
        <View style={[styles.badge, { backgroundColor: badge.bg }]}>
          <Text style={[styles.badgeText, { color: badge.fg }]}>
            {state.label}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
    row: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      backgroundColor: colors.surface,
      borderRadius: 14,
      padding: 14,
      marginHorizontal: 16,
      marginBottom: 10,
    },
    left: { flex: 1, paddingRight: 10 },
    title: { fontSize: 15, fontWeight: "bold", color: colors.dark },
    meta: { fontSize: 12, color: colors.textMuted, marginTop: 3 },
    right: { alignItems: "flex-end", gap: 6 },
    amount: { fontSize: 16, fontWeight: "bold" },
    badge: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
    badgeText: { fontSize: 11, fontWeight: "bold" },
  });