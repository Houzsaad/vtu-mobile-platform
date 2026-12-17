import { useState } from "react";
import { Pressable, StyleSheet, TextInput, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Palette } from "../constants/theme";
import { useTheme, useThemedStyles } from "../context/ThemeContext";

type Props = {
  placeholder: string;
  value: string;
  onChangeText: (text: string) => void;
  maxLength?: number;
  numeric?: boolean;
};

export default function PasswordInput({
  placeholder,
  value,
  onChangeText,
  maxLength,
  numeric,
}: Props) {
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const [show, setShow] = useState(false);

  return (
    <View style={styles.row}>
      <TextInput
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        secureTextEntry={!show}
        autoCapitalize="none"
        keyboardType={numeric ? "number-pad" : "default"}
        maxLength={maxLength}
        value={value}
        onChangeText={onChangeText}
        style={styles.input}
      />
      <Pressable onPress={() => setShow(!show)} hitSlop={10}>
        <Ionicons
          name={show ? "eye-off-outline" : "eye-outline"}
          size={22}
          color={colors.textMuted}
        />
      </Pressable>
    </View>
  );
}

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
    row: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 10,
      paddingHorizontal: 14,
      marginBottom: 14,
    },
    input: { flex: 1, paddingVertical: 14, fontSize: 16, color: colors.text },
  });