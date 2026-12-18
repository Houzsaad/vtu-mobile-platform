import { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { Redirect } from "expo-router";
import { getItem } from "../utils/storage";
import { useTheme } from "../context/ThemeContext";

export default function Index() {
  const { colors } = useTheme();
  const [dest, setDest] = useState<"home" | "login" | null>(null);

  useEffect(() => {
    getItem("access_token")
      .then((token) => setDest(token ? "home" : "login"))
      .catch(() => setDest("login"));
  }, []);

  if (dest === "home") return <Redirect href="/home" />;
  if (dest === "login") return <Redirect href="/login" />;

  return (
    <View
      style={{
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: colors.background,
      }}
    >
      <ActivityIndicator color={colors.primary} />
    </View>
  );
}