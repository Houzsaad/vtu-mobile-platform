import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import * as Contacts from "expo-contacts/legacy";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { apiGet, apiPost } from "../api/client";
import { removeItem } from "../utils/storage";
import NetworkPicker, { NETWORKS, NetworkValue } from "../components/NetworkPicker";
import PinSheet from "../components/PinSheet";
import { normalizeNgNumber } from "../components/ContactPicker";
import { Palette } from "../constants/theme";
import { useTheme, useThemedStyles } from "../context/ThemeContext";

type Plan = { id: number; name: string; price: string | number };
type Result = { kind: "success" | "pending" | "failed"; message: string };

const fmtPrice = (v: string | number) =>
  Number(v).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const toMessages = (data: any): string[] => {
  if (!data) return ["Something went wrong, try again"];
  if (typeof data === "string") return [data];
  return Object.values(data)
    .flatMap((v) => (Array.isArray(v) ? v : [v]))
    .map(String);
};

export default function Data() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);

  const [network, setNetwork] = useState<NetworkValue>("mtn");
  const [phone, setPhone] = useState("");
  const [types, setTypes] = useState<string[]>([]);
  const [typesLoading, setTypesLoading] = useState(true);
  const [planType, setPlanType] = useState("");
  const [plans, setPlans] = useState<Plan[]>([]);
  const [plansLoading, setPlansLoading] = useState(false);
  const [planId, setPlanId] = useState<number | null>(null);
  const [loadError, setLoadError] = useState("");
  const [reload, setReload] = useState(0);

  const [sheetOpen, setSheetOpen] = useState(false);
  const [buying, setBuying] = useState(false);
  const [sheetErrors, setSheetErrors] = useState<string[]>([]);
  const [result, setResult] = useState<Result | null>(null);

  const selectedPlan = plans.find((p) => p.id === planId);
  const phoneOk = /^0\d{10}$/.test(phone);
  const canBuy = !!selectedPlan && phoneOk;
  const networkLabel = NETWORKS.find((n) => n.value === network)?.label ?? "";

  const backToLogin = async () => {
    await removeItem("access_token");
    await removeItem("refresh_token");
    await removeItem("user");
    router.replace("/login");
  };

  // network changed: load the plan types that have active plans
  useEffect(() => {
    let cancelled = false;
    setTypes([]);
    setPlanType("");
    setPlans([]);
    setPlanId(null);
    setLoadError("");
    setTypesLoading(true);

    apiGet(`/api/wallet/data/plan-types/?network=${network}`)
      .then((list) => {
        if (cancelled) return;
        setTypes(list);
        setPlanType(list[0] ?? "");
      })
      .catch(async (e: any) => {
        if (cancelled) return;
        if (e?.status === 401) return backToLogin();
        setLoadError("Could not load plan types.");
      })
      .finally(() => {
        if (!cancelled) setTypesLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [network, reload]);

  // plan type chosen: load only the plans of that type
  useEffect(() => {
    setPlanId(null);
    if (!planType) {
      setPlans([]);
      return;
    }
    let cancelled = false;
    setPlansLoading(true);

    apiGet(
      `/api/wallet/data/plans/?network=${network}&plan_type=${encodeURIComponent(planType)}`
    )
      .then((list) => {
        if (!cancelled) setPlans(list);
      })
      .catch(async (e: any) => {
        if (cancelled) return;
        if (e?.status === 401) return backToLogin();
        setLoadError("Could not load plans.");
      })
      .finally(() => {
        if (!cancelled) setPlansLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [network, planType, reload]);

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

  const openSheet = () => {
    setResult(null);
    setSheetErrors([]);
    setSheetOpen(true);
  };

  const confirm = async (pin: string) => {
    if (buying || !selectedPlan) return;
    setBuying(true);
    setSheetErrors([]);
    try {
      const res = await apiPost(
        "/api/wallet/data/purchase/",
        { plan_id: selectedPlan.id, phone, pin },
        { auth: true }
      );
      setSheetOpen(false);
      if (res?.status === "success") {
        setResult({
          kind: "success",
          message: `${res.plan} sent to ${res.recipient}.`,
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
      setPlanId(null);
    } catch (e: any) {
      if (e?.status === 401) {
        setSheetOpen(false);
        await backToLogin();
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
      setBuying(false);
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

  const header = (
    <View>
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

      <Text style={styles.label}>Network</Text>
      <NetworkPicker value={network} onChange={setNetwork} />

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

      {typesLoading ? (
        <ActivityIndicator color={colors.primary} style={{ marginVertical: 16 }} />
      ) : types.length > 0 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chips}
          keyboardShouldPersistTaps="handled"
        >
          {types.map((t) => {
            const selected = t === planType;
            return (
              <Pressable
                key={t}
                onPress={() => setPlanType(t)}
                style={[styles.chip, selected && styles.chipSelected]}
              >
                <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
                  {t}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      ) : null}

      {loadError ? (
        <View style={styles.messageRow}>
          <Ionicons name="alert-circle" size={16} color={colors.error} />
          <Text style={styles.errorText}>{loadError}</Text>
          <Pressable onPress={() => setReload((r) => r + 1)}>
            <Text style={styles.link}>Try again</Text>
          </Pressable>
        </View>
      ) : null}

      {!typesLoading && !loadError && types.length === 0 ? (
        <Text style={styles.note}>No plans available for this network yet.</Text>
      ) : null}

      {planType ? <Text style={styles.label}>Choose Package</Text> : null}
      {plansLoading ? (
        <ActivityIndicator color={colors.primary} style={{ marginVertical: 16 }} />
      ) : null}
      {planType && !plansLoading && !loadError && plans.length === 0 ? (
        <Text style={styles.note}>No plans in this category.</Text>
      ) : null}
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={[styles.topBar, { paddingTop: insets.top + 14 }]}>
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <Ionicons name="arrow-back" size={24} color={colors.dark} />
        </Pressable>
        <Text style={styles.title}>Buy Data</Text>
      </View>

      <FlatList
        data={plans}
        keyExtractor={(p) => String(p.id)}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={header}
        contentContainerStyle={{ padding: 20, paddingBottom: 130 }}
        renderItem={({ item }) => {
          const selected = item.id === planId;
          return (
            <Pressable
              onPress={() => setPlanId(item.id)}
              style={[styles.plan, selected && styles.planSelected]}
            >
              <Text style={styles.planName}>{item.name}</Text>
              <View style={styles.pricePill}>
                <Text style={styles.priceText}>₦{fmtPrice(item.price)}</Text>
              </View>
            </Pressable>
          );
        }}
      />

      <View style={[styles.bar, { paddingBottom: insets.bottom + 12 }]}>
        <View style={{ flex: 1 }}>
          <Text style={styles.barPlan} numberOfLines={1}>
            {selectedPlan ? `${networkLabel} ${selectedPlan.name}` : "No plan selected"}
          </Text>
          <Text style={styles.barHint}>
            {!selectedPlan
              ? "Pick a plan above"
              : phoneOk
              ? `₦${fmtPrice(selectedPlan.price)}`
              : "Enter a valid 11-digit number"}
          </Text>
        </View>
        <Pressable
          disabled={!canBuy}
          onPress={openSheet}
          style={({ pressed }) => [
            styles.buyBtn,
            pressed && { backgroundColor: colors.primaryDark },
            !canBuy && { opacity: 0.5 },
          ]}
        >
          <Text style={styles.buyText}>Buy</Text>
        </Pressable>
      </View>

      <PinSheet
        visible={sheetOpen}
        title="Confirm purchase"
        lines={[
          { label: "Service", value: "Data" },
          { label: "Network", value: networkLabel },
          { label: "Plan", value: selectedPlan?.name ?? "" },
          { label: "Phone number", value: phone },
          {
            label: "Amount",
            value: selectedPlan ? `₦${fmtPrice(selectedPlan.price)}` : "",
          },
        ]}
        errors={sheetErrors}
        loading={buying}
        onConfirm={confirm}
        onCancel={() => setSheetOpen(false)}
      />
    </KeyboardAvoidingView>
  );
}

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
    flex: { flex: 1, backgroundColor: colors.background },
    topBar: {
      flexDirection: "row",
      alignItems: "center",
      gap: 14,
      paddingHorizontal: 16,
      paddingBottom: 14,
    },
    title: { fontSize: 20, fontWeight: "bold", color: colors.dark },
    label: { fontSize: 13, color: colors.textMuted, marginBottom: 8 },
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
    chips: { gap: 10, paddingBottom: 18 },
    chip: {
      paddingVertical: 10,
      paddingHorizontal: 18,
      borderRadius: 12,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    chipSelected: { backgroundColor: colors.primary, borderColor: colors.primary },
    chipText: { color: colors.dark, fontWeight: "600", fontSize: 14 },
    chipTextSelected: { color: "#fff" },
    messageRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      marginBottom: 14,
    },
    errorText: { color: colors.error, fontSize: 14, flexShrink: 1 },
    link: { color: colors.primary, fontWeight: "bold", fontSize: 14, marginTop: 4 },
    note: { color: colors.textMuted, fontSize: 14, marginBottom: 14 },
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
    plan: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 12,
      backgroundColor: colors.surface,
      borderWidth: 2,
      borderColor: colors.border,
      borderRadius: 14,
      padding: 14,
      marginBottom: 12,
    },
    planSelected: { borderColor: colors.primary },
    planName: { flex: 1, color: colors.dark, fontSize: 15, fontWeight: "600" },
    pricePill: {
      backgroundColor: colors.primary,
      borderRadius: 10,
      paddingVertical: 8,
      paddingHorizontal: 12,
    },
    priceText: { color: "#fff", fontWeight: "bold", fontSize: 14 },
    bar: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      paddingHorizontal: 20,
      paddingTop: 12,
      backgroundColor: colors.background,
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
    barPlan: { color: colors.dark, fontSize: 14, fontWeight: "600" },
    barHint: { color: colors.textMuted, fontSize: 13, marginTop: 2 },
    buyBtn: {
      backgroundColor: colors.primary,
      paddingVertical: 14,
      paddingHorizontal: 32,
      borderRadius: 12,
    },
    buyText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
  });