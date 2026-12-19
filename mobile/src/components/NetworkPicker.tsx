import { Pressable, StyleSheet, Text, View } from "react-native";
import { Palette } from "../constants/theme";
import { useThemedStyles } from "../context/ThemeContext";

export const NETWORKS = [
  { value: "mtn", label: "MTN", short: "MTN", bg: "#FFCC00", fg: "#111111" },
  { value: "glo", label: "Glo", short: "glo", bg: "#2FA44F", fg: "#FFFFFF" },
  { value: "airtel", label: "Airtel", short: "airtel", bg: "#E40000", fg: "#FFFFFF" },
  { value: "9mobile", label: "9mobile", short: "9", bg: "#00704A", fg: "#FFFFFF" },
] as const;

export type NetworkValue = (typeof NETWORKS)[number]["value"];

export default function NetworkPicker({
  value,
  onChange,
}: {
  value: NetworkValue;
  onChange: (v: NetworkValue) => void;
}) {
  const styles = useThemedStyles(makeStyles);

  return (
    <View style={styles.row}>
      {NETWORKS.map((n) => {
        const selected = n.value === value;
        return (
          <Pressable
            key={n.value}
            onPress={() => onChange(n.value)}
            style={[styles.tile, selected && styles.tileSelected]}
          >
            <View style={[styles.badge, { backgroundColor: n.bg }]}>
              <Text style={[styles.badgeText, { color: n.fg }]}>{n.short}</Text>
            </View>
            <Text style={styles.label}>{n.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
    row: { flexDirection: "row", gap: 10, marginBottom: 18 },
    tile: {
      flex: 1,
      alignItems: "center",
      gap: 6,
      paddingVertical: 10,
      backgroundColor: colors.surface,
      borderWidth: 2,
      borderColor: colors.border,
      borderRadius: 14,
    },
    tileSelected: { borderColor: colors.primary },
    badge: {
      width: 48,
      height: 48,
      borderRadius: 24,
      alignItems: "center",
      justifyContent: "center",
    },
    badgeText: { fontSize: 12, fontWeight: "bold" },
    label: { fontSize: 12, fontWeight: "600", color: colors.dark },
  });