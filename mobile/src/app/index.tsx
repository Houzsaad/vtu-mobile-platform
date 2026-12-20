import { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { Redirect } from "expo-router";
import { getItem, saveItem } from "../utils/storage";
import { useTheme } from "../context/ThemeContext";

// set to true to preview the intro on a phone that's already logged in, then back to false
const FORCE_ONBOARDING = false;

export default function Index() {
  const { colors } = useTheme();
  const [dest, setDest] = useState<"home" | "login" | "onboarding" | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const [token, seen] = await Promise.all([
          getItem("access_token"),
          getItem("onboarding_seen"),
        ]);

        if (FORCE_ONBOARDING) return setDest("onboarding");

        if (token) {
          // existing users never need the intro
          if (seen !== "true") saveItem("onboarding_seen", "true").catch(() => {});
          return setDest("home");
        }
        setDest(seen === "true" ? "login" : "onboarding");
      } catch {
        setDest("login");
      }
    })();
  }, []);

  if (dest === "home") return <Redirect href="/home" />;
  if (dest === "login") return <Redirect href="/login" />;
  if (dest === "onboarding") return <Redirect href="/onboarding" />;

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