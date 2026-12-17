import { Pressable, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { removeItem } from "../../utils/storage";
import { colors } from "../../constants/theme";

export default function Profile() {
  const router = useRouter();

  const logout = async () => {
    await removeItem("access_token");
    await removeItem("refresh_token");
    await removeItem("user");
    router.replace("/login");
  };

  return (
    <View
      style={{
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        gap: 20,
        backgroundColor: colors.background,
      }}
    >
      <Text style={{ color: colors.textMuted }}>Profile (coming next)</Text>
      <Pressable
        onPress={logout}
        style={{
          backgroundColor: colors.primary,
          paddingVertical: 12,
          paddingHorizontal: 28,
          borderRadius: 10,
        }}
      >
        <Text style={{ color: "#fff", fontWeight: "bold" }}>Logout</Text>
      </Pressable>
    </View>
  );
}