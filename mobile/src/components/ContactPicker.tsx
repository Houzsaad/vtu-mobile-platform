import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Linking,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Palette } from "../constants/theme";
import { useTheme, useThemedStyles } from "../context/ThemeContext";
import * as Contacts from "expo-contacts/legacy";

type Row = { id: string; name: string; number: string };

// +234 906 826 9959, +2340906..., 2349068269959, 906 826 9959 -> 09068269959
export const normalizeNgNumber = (raw: string): string => {
  let d = raw.replace(/\D/g, "");
  if (d.startsWith("00")) d = d.slice(2);
  if (d.startsWith("2340") && d.length === 14) d = d.slice(3);
  else if (d.startsWith("234") && d.length === 13) d = "0" + d.slice(3);
  else if (d.length === 10 && /^[789]/.test(d)) d = "0" + d;
  return d;
};

type Props = {
  visible: boolean;
  onClose: () => void;
  onSelect: (number: string) => void;
};

export default function ContactPicker({ visible, onClose, onSelect }: Props) {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const [rows, setRows] = useState<Row[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [denied, setDenied] = useState(false);
  const [stats, setStats] = useState({ contacts: 0, withNumbers: 0 });

  useEffect(() => {
    if (!visible) return;
    let cancelled = false;

    (async () => {
      setLoading(true);
      setDenied(false);
      setQuery("");
      try {
        const { status } = await Contacts.requestPermissionsAsync();
        if (status !== "granted") {
          if (!cancelled) setDenied(true);
          return;
        }

        // read every page, not just the first one
        let all: any[] = [];
        let offset = 0;
        while (true) {
          const { data, hasNextPage } = await Contacts.getContactsAsync({
            fields: [Contacts.Fields.PhoneNumbers],
            sort: Contacts.SortTypes.FirstName,
            pageSize: 500,
            pageOffset: offset,
          });
          all = all.concat(data);
          if (!hasNextPage || data.length === 0) break;
          offset += data.length;
        }

        const out: Row[] = [];
        const seen = new Set<string>();
        let withNumbers = 0;
        for (const c of all) {
          const phones = c.phoneNumbers ?? [];
          if (phones.length > 0) withNumbers++;
          const name = c.name || "Unnamed";
          for (const p of phones) {
            const number = normalizeNgNumber(p.number ?? p.digits ?? "");
            if (number.length !== 11 || !number.startsWith("0")) continue;
            const key = `${name}|${number}`;
            if (seen.has(key)) continue;
            seen.add(key);
            out.push({ id: `${c.id}-${number}`, name, number });
          }
        }
        if (!cancelled) {
          setRows(out);
          setStats({ contacts: all.length, withNumbers });
        }
      } catch {
        if (!cancelled) setRows([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [visible]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return rows;
    const digits = q.replace(/\D/g, "");
    return rows.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        (digits.length > 0 && r.number.includes(digits))
    );
  }, [rows, query]);

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={[styles.page, { paddingTop: insets.top }]}>
        <View style={styles.header}>
          <Pressable onPress={onClose} hitSlop={12}>
            <Ionicons name="close" size={26} color={colors.dark} />
          </Pressable>
          <Text style={styles.title}>Choose contact</Text>
        </View>

        {denied ? (
          <View style={styles.center}>
            <Text style={styles.note}>
              Contacts permission is off. Allow it in your phone settings to pick
              a number, or type it in yourself.
            </Text>
            <Pressable onPress={() => Linking.openSettings()} style={styles.btn}>
              <Text style={styles.btnText}>Open settings</Text>
            </Pressable>
          </View>
        ) : loading ? (
          <View style={styles.center}>
            <ActivityIndicator color={colors.primary} />
          </View>
        ) : (
          <>
            <TextInput
              placeholder="Search name or number"
              placeholderTextColor={colors.textMuted}
              value={query}
              onChangeText={setQuery}
              autoCapitalize="none"
              style={styles.search}
            />
            <FlatList
              data={filtered}
              keyExtractor={(r) => r.id}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={{ paddingBottom: insets.bottom + 20 }}
              ListEmptyComponent={
                <Text style={styles.note}>
                  {rows.length === 0
                    ? `No usable numbers found.\n${stats.contacts} contacts read, ${stats.withNumbers} with phone numbers.`
                    : "No match."}
                </Text>
              }
              renderItem={({ item }) => (
                <Pressable onPress={() => onSelect(item.number)} style={styles.row}>
                  <View style={styles.avatar}>
                    <Text style={styles.avatarText}>
                      {item.name.charAt(0).toUpperCase()}
                    </Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.name} numberOfLines={1}>
                      {item.name}
                    </Text>
                    <Text style={styles.number}>{item.number}</Text>
                  </View>
                </Pressable>
              )}
            />
          </>
        )}
      </View>
    </Modal>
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
    search: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
      padding: 14,
      fontSize: 16,
      color: colors.text,
      marginHorizontal: 16,
      marginBottom: 8,
    },
    center: { flex: 1, justifyContent: "center", alignItems: "center", padding: 24 },
    note: { textAlign: "center", color: colors.textMuted, marginTop: 24, fontSize: 14 },
    btn: {
      backgroundColor: colors.primary,
      paddingVertical: 12,
      paddingHorizontal: 24,
      borderRadius: 10,
      marginTop: 18,
    },
    btnText: { color: "#fff", fontWeight: "bold" },
    row: {
      flexDirection: "row",
      alignItems: "center",
      gap: 14,
      paddingHorizontal: 16,
      paddingVertical: 12,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    avatar: {
      width: 42,
      height: 42,
      borderRadius: 21,
      backgroundColor: colors.primary,
      alignItems: "center",
      justifyContent: "center",
    },
    avatarText: { color: "#fff", fontWeight: "bold", fontSize: 17 },
    name: { color: colors.dark, fontSize: 15, fontWeight: "600" },
    number: { color: colors.textMuted, fontSize: 13, marginTop: 2 },
  });