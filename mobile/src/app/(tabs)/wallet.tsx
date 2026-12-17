import { Text, View } from "react-native";
import { colors } from "../../constants/theme";

export default function Wallet() {
  return (
    <View
      style={{
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: colors.background,
      }}
    >
      <Text style={{ color: colors.textMuted }}>Wallet (coming soon)</Text>
    </View>
  );
}