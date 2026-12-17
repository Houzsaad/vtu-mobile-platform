import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { API_BASE_URL } from "../constants/config";
import { getItem, saveItem } from "../utils/storage";
import { Palette } from "../constants/theme";
import { useTheme, useThemedStyles } from "../context/ThemeContext";

const KEY = "dismissed_announcements";

type Announcement = {
  id: number;
  title: string;
  message: string;
  level?: string;
};

// translucent backgrounds look right on both light and dark pages
const LEVEL_STYLES: Record<string, { bg: string; border: string }> = {
  info: { bg: "rgba(79,70,229,0.14)", border: "#4F46E5" },
  success: { bg: "rgba(22,163,74,0.14)", border: "#16A34A" },
  warning: { bg: "rgba(217,119,6,0.16)", border: "#D97706" },
  error: { bg: "rgba(185,28,28,0.14)", border: "#B91C1C" },
};

export default function AnnouncementBanner() {
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const [items, setItems] = useState<Announcement[]>([]);
  const [dismissed, setDismissed] = useState<number[]>([]);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const saved = await getItem(KEY);
        if (saved && !cancelled) setDismissed(JSON.parse(saved));
      } catch {
        // ignore bad saved data
      }
      try {
        const res = await fetch(`${API_BASE_URL}/api/announcements/`);
        const list = res.ok ? await res.json() : [];
        if (!cancelled && Array.isArray(list)) setItems(list);
      } catch {
        // banner is optional, fail silently
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const close = async (id: number) => {
    const next = [...dismissed, id];
    setDismissed(next);
    await saveItem(KEY, JSON.stringify(next));
  };

  const visible = items.filter((a) => !dismissed.includes(a.id));
  if (visible.length === 0) return null;

  return (
    <View style={styles.wrap}>
      {visible.map((a) => {
        const look = LEVEL_STYLES[a.level ?? "info"] ?? LEVEL_STYLES.info;
        return (
          <View
            key={a.id}
            style={[
              styles.banner,
              { backgroundColor: look.bg, borderLeftColor: look.border },
            ]}
          >
            <View style={styles.textWrap}>
              <Text style={styles.title}>{a.title}</Text>
              <Text style={styles.message}>{a.message}</Text>
            </View>
            <Pressable onPress={() => close(a.id)} hitSlop={10}>
              <Ionicons name="close" size={20} color={colors.textMuted} />
            </Pressable>
          </View>
        );
      })}
    </View>
  );
}

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
    wrap: { marginHorizontal: 16, marginBottom: 12, gap: 8 },
    banner: {
      flexDirection: "row",
      alignItems: "flex-start",
      borderLeftWidth: 4,
      borderRadius: 10,
      padding: 12,
      gap: 10,
    },
    textWrap: { flex: 1 },
    title: { fontSize: 14, fontWeight: "bold", color: colors.dark },
    message: { fontSize: 13, color: colors.text, marginTop: 2 },
  });