import { useRef, useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { captureRef } from "react-native-view-shot";
import * as Sharing from "expo-sharing";
import { APP_NAME } from "../constants/config";
import { Palette, lightColors } from "../constants/theme";
import { useTheme, useThemedStyles } from "../context/ThemeContext";
import {
  BADGE,
  Transaction,
  fmt,
  getState,
  titleOf,
} from "../components/TransactionRow";

const STATUS_ICON: Record<string, keyof typeof Ionicons.glyphMap> = {
  success: "checkmark-circle",
  pending: "time",
  failed: "close-circle",
  refunded: "arrow-undo-circle",
};

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={receipt.row}>
      <Text style={receipt.rowLabel}>{label}</Text>
      <Text style={receipt.rowValue} selectable>
        {value}
      </Text>
    </View>
  );
}

export default function Receipt() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const { tx } = useLocalSearchParams<{ tx: string }>();
  const receiptRef = useRef<any>(null);
  const [sharing, setSharing] = useState(false);

  let t: Transaction | null = null;
  try {
    t = JSON.parse(tx);
  } catch {
    t = null;
  }

  const shareReceipt = async () => {
    setSharing(true);
    try {
      if (!(await Sharing.isAvailableAsync())) {
        Alert.alert("Sharing is not available on this device");
        return;
      }
      const uri = await captureRef(receiptRef, {
        format: "png",
        quality: 1,
      });
      await Sharing.shareAsync(uri, {
        mimeType: "image/png",
        dialogTitle: "Share receipt",
      });
    } catch {
      Alert.alert("Could not share the receipt", "Please try again.");
    } finally {
      setSharing(false);
    }
  };

  return (
    <View style={[styles.page, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <Ionicons name="arrow-back" size={24} color={colors.dark} />
        </Pressable>
        <Text style={styles.title}>Receipt</Text>
      </View>

      {!t ? (
        <Text style={styles.note}>Could not open this receipt.</Text>
      ) : (
        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
          {(() => {
            const state = getState(t);
            const badge = BADGE[state.key];
            return (
              <>
                {/* Always light, so the shared image looks the same for everyone */}
                <View
                  ref={receiptRef}
                  collapsable={false}
                  style={receipt.capture}
                >
                  <Text style={receipt.brand}>{APP_NAME}</Text>
                  <Text style={receipt.brandSub}>Transaction Receipt</Text>

                  <View style={receipt.card}>
                    <Ionicons
                      name={STATUS_ICON[state.key]}
                      size={54}
                      color={badge.fg}
                    />
                    <Text style={receipt.amount}>₦{fmt(t.amount)}</Text>
                    <View style={[receipt.badge, { backgroundColor: badge.bg }]}>
                      <Text style={[receipt.badgeText, { color: badge.fg }]}>
                        {state.label}
                      </Text>
                    </View>

                    <View style={receipt.divider} />

                    <Row label="Transaction" value={titleOf(t)} />
                    {t.recipient ? (
                      <Row label="Recipient" value={t.recipient} />
                    ) : null}
                    <Row
                      label="Date"
                      value={new Date(t.created_at).toLocaleString()}
                    />
                    <Row label="Reference" value={t.reference} />
                  </View>

                  <Text style={receipt.footer}>
                    Thank you for using {APP_NAME}
                  </Text>
                </View>

                <Pressable
                  onPress={shareReceipt}
                  disabled={sharing}
                  style={({ pressed }) => [
                    styles.shareBtn,
                    pressed && { backgroundColor: colors.primaryDark },
                    sharing && { opacity: 0.7 },
                  ]}
                >
                  <Ionicons name="share-social" size={20} color="#fff" />
                  <Text style={styles.shareText}>
                    {sharing ? "Preparing..." : "Share receipt"}
                  </Text>
                </Pressable>
              </>
            );
          })()}
        </ScrollView>
      )}
    </View>
  );
}

// page around the receipt: follows the theme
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
    note: { textAlign: "center", color: colors.textMuted, marginTop: 40 },
    shareBtn: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      backgroundColor: colors.primary,
      padding: 16,
      borderRadius: 12,
      marginTop: 20,
    },
    shareText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
  });

// the receipt image itself: fixed light colors
const receipt = StyleSheet.create({
  capture: { backgroundColor: "#fff", padding: 16, borderRadius: 16 },
  brand: {
    fontSize: 22,
    fontWeight: "bold",
    color: lightColors.primary,
    textAlign: "center",
  },
  brandSub: {
    fontSize: 13,
    color: lightColors.textMuted,
    textAlign: "center",
    marginBottom: 16,
  },
  card: {
    backgroundColor: lightColors.surface,
    borderRadius: 20,
    padding: 20,
    alignItems: "center",
  },
  amount: {
    fontSize: 34,
    fontWeight: "bold",
    color: lightColors.dark,
    marginTop: 10,
  },
  badge: {
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 4,
    marginTop: 10,
  },
  badgeText: { fontSize: 13, fontWeight: "bold" },
  divider: {
    height: 1,
    backgroundColor: lightColors.border,
    alignSelf: "stretch",
    marginVertical: 20,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignSelf: "stretch",
    marginBottom: 16,
    gap: 16,
  },
  rowLabel: { color: lightColors.textMuted, fontSize: 14 },
  rowValue: {
    color: lightColors.dark,
    fontSize: 14,
    fontWeight: "600",
    flexShrink: 1,
    textAlign: "right",
  },
  footer: {
    textAlign: "center",
    color: lightColors.textMuted,
    fontSize: 12,
    marginTop: 16,
  },
});