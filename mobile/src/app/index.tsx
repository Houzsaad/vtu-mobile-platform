import { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { Redirect } from "expo-router";
import { getItem, removeItem, saveItem } from "../utils/storage";
import { isUnlocked } from "../utils/session";
import { useTheme } from "../context/ThemeContext";

// set to true to preview the intro on a phone that's already logged in, then back to false
const FORCE_ONBOARDING = false;

type Dest = "home" | "unlock" | "login" | "onboarding";

export default function Index() {
  const { colors } = useTheme();
  const [dest, setDest] = useState<Dest | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const [token, seen, identifier] = await Promise.all([
          getItem("access_token"),
          getItem("onboarding_seen"),
          getItem("login_identifier"),
        ]);

        if (FORCE_ONBOARDING) return setDest("onboarding");

        if (token) {
          // existing users never need the intro
          if (seen !== "true") saveItem("onboarding_seen", "true").catch(() => {});

          if (isUnlocked()) return setDest("home");
          if (identifier) return setDest("unlock");

          // an older session with no saved email or phone: sign in again once
          await removeItem("access_token");
          await removeItem("refresh_token");
          await removeItem("user");
          return setDest("login");
        }
        setDest(seen === "true" ? "login" : "onboarding");
      } catch {
        setDest("login");
      }
    })();
  }, []);

  if (dest === "home") return <Redirect href="/home" />;
  if (dest === "unlock") return <Redirect href="/unlock" />;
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