import { useEffect, useState } from "react";
import { ActivityIndicator, Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import PasswordInput from "./PasswordInput";
import { Palette } from "../constants/theme";
import { useTheme, useThemedStyles } from "../context/ThemeContext";

type Props = {
  visible: boolean;
  title: string;
  lines: { label: string; value: string }[];
  errors: string[];
  loading: boolean;
  onConfirm: (pin: string) => void;
  onCancel: () => void;
};

export default function PinSheet({
  visible,
  title,
  lines,
  errors,
  loading,
  onConfirm,
  onCancel,
}: Props) {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const [pin, setPin] = useState("");

  useEffect(() => {
    if (!visible) setPin("");
  }, [visible]);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={[styles.overlay, { paddingTop: insets.top + 60 }]}>
        <View style={styles.card}>
          <Text style={styles.title}>{title}</Text>

          {lines.map((l) => (
            <View key={l.label} style={styles.line}>
              <Text style={styles.lineLabel}>{l.label}</Text>
              <Text style={styles.lineValue}>{l.value}</Text>
            </View>
          ))}

          <View style={styles.divider} />

          <PasswordInput
            placeholder="Enter 4-digit PIN"
            value={pin}
            onChangeText={(t) => setPin(t.replace(/\D/g, "").slice(0, 4))}
            maxLength={4}
            numeric
          />

          {errors.map((msg, i) => (
            <View key={i} style={styles.errorRow}>
              <Ionicons name="alert-circle" size={16} color={colors.error} />
              <Text style={styles.errorText}>{msg}</Text>
            </View>
          ))}

          <View style={styles.buttons}>
            <Pressable
              onPress={onCancel}
              disabled={loading}
              style={[styles.btn, styles.cancel, loading && { opacity: 0.5 }]}
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </Pressable>
            <Pressable
              onPress={() => onConfirm(pin)}
              disabled={loading || pin.length !== 4}
              style={[
                styles.btn,
                styles.confirm,
                (loading || pin.length !== 4) && { opacity: 0.5 },
              ]}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.confirmText}>Confirm</Text>
              )}
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
    overlay: {
      flex: 1,
      backgroundColor: "rgba(0,0,0,0.55)",
      paddingHorizontal: 20,
    },
    card: {
      backgroundColor: colors.background,
      borderRadius: 20,
      padding: 20,
    },
    title: { fontSize: 18, fontWeight: "bold", color: colors.dark, marginBottom: 16 },
    line: {
      flexDirection: "row",
      justifyContent: "space-between",
      marginBottom: 10,
      gap: 12,
    },
    lineLabel: { color: colors.textMuted, fontSize: 14 },
    lineValue: { color: colors.dark, fontSize: 14, fontWeight: "600", flexShrink: 1, textAlign: "right" },
    divider: { height: 1, backgroundColor: colors.border, marginVertical: 12 },
    errorRow: { flexDirection: "row", alignItems: "flex-start", gap: 6, marginBottom: 8 },
    errorText: { color: colors.error, fontSize: 14, flexShrink: 1 },
    buttons: { flexDirection: "row", gap: 12, marginTop: 6 },
    btn: { flex: 1, padding: 14, borderRadius: 10, alignItems: "center" },
    cancel: { borderWidth: 1.5, borderColor: colors.border },
    cancelText: { color: colors.dark, fontWeight: "bold", fontSize: 15 },
    confirm: { backgroundColor: colors.primary },
    confirmText: { color: "#fff", fontWeight: "bold", fontSize: 15 },
  });