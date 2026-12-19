import { useState } from "react";
import {
  Alert,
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
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { apiPost } from "../api/client";
import { removeItem } from "../utils/storage";
import NetworkPicker, { NETWORKS, NetworkValue } from "../components/NetworkPicker";
import PinSheet from "../components/PinSheet";
import ContactPicker from "../components/ContactPicker";
import { Palette } from "../constants/theme";
import { useTheme, useThemedStyles } from "../context/ThemeContext";
import * as Contacts from "expo-contacts/legacy";
import { normalizeNgNumber } from "../components/ContactPicker";

const PRESETS = [50, 100, 200, 300, 500, 700, 1000, 1500, 2000];

type Result = { kind: "success" | "pending" | "failed"; message: string };

const toMessages = (data: any): string[] => {
  if (!data) return ["Something went wrong, try again"];
  if (typeof data === "string") return [data];
  return Object.values(data)
    .flatMap((v) => (Array.isArray(v) ? v : [v]))
    .map(String);
};

export default function Airtime() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);

  const [network, setNetwork] = useState<NetworkValue>("mtn");
  const [phone, setPhone] = useState("");
  const [amount, setAmount] = useState("");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [contactsOpen, setContactsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [sheetErrors, setSheetErrors] = useState<string[]>([]);
  const [result, setResult] = useState<Result | null>(null);

  const amountNumber = parseInt(amount || "0", 10);
  const canBuy = phone.length === 11 && amountNumber > 0;
  const networkLabel = NETWORKS.find((n) => n.value === network)?.label ?? "";

  const openSheet = () => {
    setResult(null);
    setSheetErrors([]);
    setSheetOpen(true);
  };

  const confirm = async (pin: string) => {
    if (loading) return;
    setLoading(true);
    setSheetErrors([]);
    try {
      const res = await apiPost(
        "/api/wallet/airtime/purchase/",
        { network, phone, amount: amountNumber, pin },
        { auth: true }
      );
      setSheetOpen(false);
      if (res?.status === "success") {
        setResult({
          kind: "success",
          message: `₦${res.amount} airtime sent to ${res.recipient}.`,
        });
      } else if (res?.status === "pending") {
        setResult({
          kind: "pending",
          message: "Your purchase is processing. Check History for the final status.",
        });
      } else {
        setResult({
          kind: "failed",
          message: "Purchase failed. Your wallet was refunded.",
        });
      }
      setPhone("");
      setAmount("");
    } catch (e: any) {
      if (e?.status === 401) {
        await removeItem("access_token");
        await removeItem("refresh_token");
        await removeItem("user");
        setSheetOpen(false);
        router.replace("/login");
        return;
      }
      if (!e?.status || e.status >= 500) {
        // the purchase may have gone through, so don't invite a blind retry
        setSheetErrors([
          "We could not confirm this purchase. Check History before trying again.",
        ]);
      } else {
        setSheetErrors(toMessages(e.data));
      }
    } finally {
      setLoading(false);
    }
  };

  const pickFromPhone = async () => {
  try {
    const contact: any = await Contacts.presentContactPickerAsync();
    if (!contact) return;
    const numbers = (contact.phoneNumbers ?? [])
      .map((p: any) => normalizeNgNumber(p.number ?? p.digits ?? ""))
      .filter((n: string) => n.length === 11 && n.startsWith("0"));
    if (numbers.length === 0) {
      Alert.alert("No valid number", "That contact has no Nigerian 11-digit number.");
      return;
    }
    setPhone(numbers[0]);
  } catch (e: any) {
    Alert.alert("Contacts error", String(e?.message ?? e));
  }
};

  const resultColor =
    result?.kind === "success"
      ? colors.success
      : result?.kind === "pending"
      ? "#D97706"
      : colors.error;
  const resultIcon =
    result?.kind === "success"
      ? "checkmark-circle"
      : result?.kind === "pending"
      ? "time"
      : "close-circle";

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={[styles.header, { paddingTop: insets.top + 14 }]}>
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <Ionicons name="arrow-back" size={24} color={colors.dark} />
        </Pressable>
        <Text style={styles.title}>Buy Airtime</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        {result && (
          <View style={styles.result}>
            <Ionicons name={resultIcon} size={24} color={resultColor} />
            <View style={{ flex: 1 }}>
              <Text style={styles.resultText}>{result.message}</Text>
              <Pressable onPress={() => router.push("/history")}>
                <Text style={styles.link}>View history</Text>
              </Pressable>
            </View>
          </View>
        )}

        <Text style={styles.label}>Phone Number</Text>
        <View style={styles.phoneRow}>
          <TextInput
            placeholder="Enter phone number"
            placeholderTextColor={colors.textMuted}
            keyboardType="number-pad"
            value={phone}
            onChangeText={(t) => setPhone(t.replace(/\D/g, "").slice(0, 11))}
            style={styles.phoneInput}
          />
          <Pressable onPress={pickFromPhone} hitSlop={10}>
            <Ionicons name="person-circle-outline" size={28} color={colors.primary} />
          </Pressable>
        </View>

        <Text style={styles.label}>Network</Text>
        <NetworkPicker value={network} onChange={setNetwork} />

        <View style={styles.presets}>
          {PRESETS.map((p) => {
            const selected = amountNumber === p;
            return (
              <Pressable
                key={p}
                onPress={() => setAmount(String(p))}
                style={[styles.preset, selected && styles.presetSelected]}
              >
                <Text style={[styles.presetText, selected && styles.presetTextSelected]}>
                  ₦{p.toLocaleString("en-US")}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={styles.label}>Amount</Text>
        <TextInput
          placeholder="Enter amount (₦)"
          placeholderTextColor={colors.textMuted}
          keyboardType="number-pad"
          value={amount}
          onChangeText={(t) => setAmount(t.replace(/\D/g, "").slice(0, 6))}
          style={styles.input}
        />

        <Pressable
          onPress={openSheet}
          disabled={!canBuy}
          style={({ pressed }) => [
            styles.buyBtn,
            pressed && { backgroundColor: colors.primaryDark },
            !canBuy && { opacity: 0.5 },
          ]}
        >
          <Text style={styles.buyText}>Buy</Text>
        </Pressable>
      </ScrollView>

      <ContactPicker
        visible={contactsOpen}
        onClose={() => setContactsOpen(false)}
        onSelect={(n) => {
          setPhone(n);
          setContactsOpen(false);
        }}
      />

      <PinSheet
        visible={sheetOpen}
        title="Confirm purchase"
        lines={[
          { label: "Service", value: "Airtime" },
          { label: "Network", value: networkLabel },
          { label: "Phone number", value: phone },
          { label: "Amount", value: `₦${amountNumber.toLocaleString("en-US")}` },
        ]}
        errors={sheetErrors}
        loading={loading}
        onConfirm={confirm}
        onCancel={() => setSheetOpen(false)}
      />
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
    label: { fontSize: 13, color: colors.textMuted, marginBottom: 8 },
    input: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
      padding: 14,
      fontSize: 16,
      color: colors.text,
      marginBottom: 18,
    },
    phoneRow: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
      paddingHorizontal: 14,
      marginBottom: 18,
    },
    phoneInput: { flex: 1, paddingVertical: 14, fontSize: 16, color: colors.text },
    presets: {
      flexDirection: "row",
      flexWrap: "wrap",
      justifyContent: "space-between",
      rowGap: 10,
      marginBottom: 18,
    },
    preset: {
      width: "31.5%",
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
      paddingVertical: 14,
      alignItems: "center",
    },
    presetSelected: { backgroundColor: colors.primary, borderColor: colors.primary },
    presetText: { color: colors.dark, fontWeight: "600", fontSize: 15 },
    presetTextSelected: { color: "#fff" },
    buyBtn: {
      backgroundColor: colors.primary,
      padding: 16,
      borderRadius: 12,
      alignItems: "center",
      marginTop: 6,
    },
    buyText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
    result: {
      flexDirection: "row",
      alignItems: "flex-start",
      gap: 10,
      backgroundColor: colors.surface,
      borderRadius: 12,
      padding: 14,
      marginBottom: 18,
    },
    resultText: { color: colors.text, fontSize: 14 },
    link: { color: colors.primary, fontWeight: "bold", fontSize: 14, marginTop: 6 },
  });