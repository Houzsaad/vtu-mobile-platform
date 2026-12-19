import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  AppState,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import * as Clipboard from "expo-clipboard";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { apiGet, apiPost } from "../api/client";
import { removeItem } from "../utils/storage";
import { Palette } from "../constants/theme";
import { useTheme, useThemedStyles } from "../context/ThemeContext";

const QUICK = [100, 200, 500, 1000, 2000, 5000];
const MIN_AMOUNT = 100;

type Req = {
  reference: string;
  status: string; // pending | success | expired | review
  amount: string | number;
  bank_name: string;
  account_name: string;
  account_number: string;
  expires_at: string;
};

const fmt = (v: string | number) =>
  Number(v).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const toMessages = (data: any): string[] => {
  if (!data) return ["Could not start funding. Please try again."];
  if (typeof data === "string") return [data];
  return Object.values(data)
    .flatMap((v) => (Array.isArray(v) ? v : [v]))
    .map(String);
};

function useCountdown(expiresAt?: string) {
  const [left, setLeft] = useState(0);

  useEffect(() => {
    if (!expiresAt) return;
    const tick = () =>
      setLeft(
        Math.max(0, Math.floor((new Date(expiresAt).getTime() - Date.now()) / 1000))
      );
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [expiresAt]);

  const m = String(Math.floor(left / 60)).padStart(2, "0");
  const s = String(left % 60).padStart(2, "0");
  return { left, label: `${m}:${s}` };
}

export default function Fund() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);

  const [amount, setAmount] = useState("");
  const [req, setReq] = useState<Req | null>(null);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);
  const { left, label } = useCountdown(req?.expires_at);

  const amountNumber = parseInt(amount || "0", 10);
  const canStart = amountNumber >= MIN_AMOUNT && !loading;
  const reference = req?.reference;
  const status = req?.status;

  const backToLogin = async () => {
    await removeItem("access_token");
    await removeItem("refresh_token");
    await removeItem("user");
    router.replace("/login");
  };

  const check = useCallback(async () => {
    if (!reference) return;
    try {
      const data = await apiGet(`/api/funding/${reference}/`);
      setReq(data);
    } catch (e: any) {
      if (e?.status === 401) await backToLogin();
      // any other error: keep trying on the next tick
    }
  }, [reference]);

  // while waiting for the transfer: check every 5s, and again when the user comes back to the app
  useEffect(() => {
    if (status !== "pending") return;
    const id = setInterval(check, 5000);
    const sub = AppState.addEventListener("change", (s) => {
      if (s === "active") check();
    });
    return () => {
      clearInterval(id);
      sub.remove();
    };
  }, [status, check]);

  const start = async () => {
    if (!canStart) return;
    setErrors([]);
    setLoading(true);
    try {
      const data = await apiPost(
        "/api/funding/initiate/",
        { amount: String(amountNumber) },
        { auth: true }
      );
      setReq(data);
    } catch (e: any) {
      if (e?.status === 401) {
        await backToLogin();
        return;
      }
      if (!e?.status || e.status >= 500) {
        setErrors(["Could not start funding. Please try again."]);
      } else {
        setErrors(toMessages(e.data));
      }
    } finally {
      setLoading(false);
    }
  };

  const copy = async () => {
    if (!req) return;
    await Clipboard.setStringAsync(req.account_number);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const reset = () => {
    setReq(null);
    setAmount("");
    setErrors([]);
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
        <Text style={styles.title}>Fund Wallet</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        {/* 1. enter an amount */}
        {!req && (
          <View style={styles.card}>
            <Text style={styles.label}>Amount (₦)</Text>
            <TextInput
              placeholder="Enter amount"
              placeholderTextColor={colors.textMuted}
              keyboardType="number-pad"
              value={amount}
              onChangeText={(t) => setAmount(t.replace(/\D/g, "").slice(0, 7))}
              style={styles.input}
            />

            <View style={styles.quick}>
              {QUICK.map((q) => {
                const selected = amountNumber === q;
                return (
                  <Pressable
                    key={q}
                    onPress={() => setAmount(String(q))}
                    style={[styles.chip, selected && styles.chipSelected]}
                  >
                    <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
                      ₦{q.toLocaleString("en-US")}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {errors.map((msg, i) => (
              <View key={i} style={styles.errorRow}>
                <Ionicons name="alert-circle" size={16} color={colors.error} />
                <Text style={styles.errorText}>{msg}</Text>
              </View>
            ))}

            <Pressable
              onPress={start}
              disabled={!canStart}
              style={({ pressed }) => [
                styles.primary,
                pressed && { backgroundColor: colors.primaryDark },
                !canStart && { opacity: 0.5 },
              ]}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.primaryText}>Fund wallet</Text>
              )}
            </Pressable>
            <Text style={styles.note}>
              Pay by bank transfer. No fees. Minimum ₦{MIN_AMOUNT}.
            </Text>
          </View>
        )}

        {/* 2. waiting for the transfer */}
        {req?.status === "pending" && (
          <View style={styles.card}>
            <Text style={styles.center}>Transfer exactly</Text>
            <Text style={styles.bigAmount}>₦{fmt(req.amount)}</Text>

            <View style={styles.row}>
              <Text style={styles.rowLabel}>Bank</Text>
              <Text style={styles.rowValue}>{req.bank_name}</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.rowLabel}>Account name</Text>
              <Text style={styles.rowValue}>{req.account_name}</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.rowLabel}>Account number</Text>
              <Text style={[styles.rowValue, styles.acct]} selectable>
                {req.account_number}
              </Text>
            </View>

            <Pressable onPress={copy} style={styles.secondary}>
              <Ionicons
                name={copied ? "checkmark" : "copy-outline"}
                size={18}
                color={colors.primary}
              />
              <Text style={styles.secondaryText}>
                {copied ? "Copied" : "Copy account number"}
              </Text>
            </Pressable>

            <Text style={styles.timer}>
              {left > 0 ? `Account expires in ${label}` : "Checking..."}
            </Text>
            <Text style={styles.note}>
              This account is for this payment only. Send the exact amount and your
              wallet will be credited automatically.
            </Text>
          </View>
        )}

        {/* 3. credited */}
        {req?.status === "success" && (
          <View style={[styles.card, styles.centerBox]}>
            <Ionicons name="checkmark-circle" size={64} color={colors.success} />
            <Text style={styles.bigAmount}>₦{fmt(req.amount)} added</Text>
            <Text style={styles.note}>Your wallet has been credited.</Text>
            <Pressable onPress={() => router.back()} style={styles.primary}>
              <Text style={styles.primaryText}>Back to home</Text>
            </Pressable>
          </View>
        )}

        {/* 4. expired or needs a check */}
        {(req?.status === "expired" || req?.status === "review") && (
          <View style={[styles.card, styles.centerBox]}>
            <Ionicons
              name={req.status === "review" ? "search-circle" : "time"}
              size={64}
              color={req.status === "review" ? "#D97706" : colors.textMuted}
            />
            <Text style={styles.bigAmount}>
              {req.status === "review" ? "Payment under review" : "Account expired"}
            </Text>
            <Text style={styles.note}>
              {req.status === "review"
                ? "We received a payment that needs a quick check. It will be sorted out shortly."
                : "If you already sent the money, it will still be credited. Otherwise, start again."}
            </Text>
            <Pressable onPress={reset} style={styles.primary}>
              <Text style={styles.primaryText}>
                {req.status === "review" ? "Done" : "Try again"}
              </Text>
            </Pressable>
          </View>
        )}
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
    container: { padding: 20, paddingBottom: 40 },
    card: {
      backgroundColor: colors.surface,
      borderRadius: 18,
      padding: 20,
    },
    centerBox: { alignItems: "center", gap: 8 },
    label: { fontSize: 13, color: colors.textMuted, marginBottom: 8 },
    input: {
      backgroundColor: colors.background,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
      padding: 14,
      fontSize: 18,
      color: colors.text,
      marginBottom: 14,
    },
    quick: {
      flexDirection: "row",
      flexWrap: "wrap",
      justifyContent: "space-between",
      rowGap: 10,
      marginBottom: 18,
    },
    chip: {
      width: "31.5%",
      alignItems: "center",
      paddingVertical: 12,
      borderRadius: 12,
      backgroundColor: colors.background,
      borderWidth: 1,
      borderColor: colors.border,
    },
    chipSelected: { backgroundColor: colors.primary, borderColor: colors.primary },
    chipText: { color: colors.dark, fontWeight: "600", fontSize: 14 },
    chipTextSelected: { color: "#fff" },
    errorRow: { flexDirection: "row", alignItems: "flex-start", gap: 6, marginBottom: 12 },
    errorText: { color: colors.error, fontSize: 14, flexShrink: 1 },
    primary: {
      backgroundColor: colors.primary,
      padding: 16,
      borderRadius: 12,
      alignItems: "center",
      alignSelf: "stretch",
      marginTop: 6,
    },
    primaryText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
    note: {
      color: colors.textMuted,
      fontSize: 13,
      textAlign: "center",
      marginTop: 12,
    },
    center: { textAlign: "center", color: colors.textMuted, fontSize: 14 },
    bigAmount: {
      fontSize: 30,
      fontWeight: "bold",
      color: colors.dark,
      textAlign: "center",
      marginVertical: 12,
    },
    row: {
      flexDirection: "row",
      justifyContent: "space-between",
      gap: 12,
      marginBottom: 14,
    },
    rowLabel: { color: colors.textMuted, fontSize: 14 },
    rowValue: {
      color: colors.dark,
      fontSize: 14,
      fontWeight: "600",
      flexShrink: 1,
      textAlign: "right",
    },
    acct: { fontSize: 18, letterSpacing: 1 },
    secondary: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      borderWidth: 1.5,
      borderColor: colors.primary,
      borderRadius: 12,
      padding: 13,
      marginTop: 6,
    },
    secondaryText: { color: colors.primary, fontWeight: "bold", fontSize: 15 },
    timer: {
      textAlign: "center",
      color: colors.dark,
      fontWeight: "600",
      marginTop: 16,
    },
  });