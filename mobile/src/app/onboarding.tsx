import { useRef, useState } from "react";
import {
  FlatList,
  Image,
  ImageSourcePropType,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { saveItem } from "../utils/storage";
import { lightColors } from "../constants/theme";

type Slide = {
  key: string;
  title: string;
  text: string;
  icon: keyof typeof Ionicons.glyphMap;
  bg: string;
  image?: ImageSourcePropType;
};

// To use photos: put them in mobile/assets/onboarding/ and uncomment the image lines
const SLIDES: Slide[] = [
  {
    key: "1",
    title: "Data & Airtime in Seconds",
    text: "Top up MTN, Glo, Airtel and 9mobile straight from your phone.",
    icon: "flash",
    bg: "#E11D2E",
    // image: require("../../assets/onboarding/1.jpg"),
  },
  {
    key: "2",
    title: "Fund Your Wallet Easily",
    text: "Pay by bank transfer and your wallet is credited automatically.",
    icon: "wallet",
    bg: "#B3121F",
    // image: require("../../assets/onboarding/2.jpg"),
  },
  {
    key: "3",
    title: "Safe & Secure",
    text: "Every purchase is confirmed with your private transaction PIN.",
    icon: "shield-checkmark",
    bg: "#111111",
    // image: require("../../assets/onboarding/3.jpg"),
  },
];

export default function Onboarding() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const listRef = useRef<FlatList<Slide>>(null);
  const [index, setIndex] = useState(0);

  const last = index === SLIDES.length - 1;

  const finish = async () => {
    try {
      await saveItem("onboarding_seen", "true");
    } catch {
      // not critical: worst case it shows again next launch
    }
    router.replace("/login");
  };

  const next = () => {
    if (last) {
      finish();
      return;
    }
    listRef.current?.scrollToIndex({ index: index + 1, animated: true });
    setIndex(index + 1);
  };

  const onScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    setIndex(Math.round(e.nativeEvent.contentOffset.x / width));
  };

  return (
    <View style={styles.page}>
      <StatusBar style="light" />

      <FlatList
        ref={listRef}
        data={SLIDES}
        keyExtractor={(s) => s.key}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={onScrollEnd}
        getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
        renderItem={({ item }) => (
          <View style={{ width, height, backgroundColor: item.bg }}>
            {item.image ? (
              <>
                <Image
                  source={item.image}
                  style={StyleSheet.absoluteFill}
                  resizeMode="cover"
                />
                <View style={[StyleSheet.absoluteFill, styles.dim]} />
              </>
            ) : (
              <View style={styles.iconWrap}>
                <View style={styles.iconCircle}>
                  <Ionicons name={item.icon} size={84} color="#fff" />
                </View>
              </View>
            )}

            <View style={[styles.textBlock, { paddingBottom: insets.bottom + 110 }]}>
              <Text style={styles.title}>{item.title}</Text>
              <Text style={styles.text}>{item.text}</Text>
            </View>
          </View>
        )}
      />

      {/* progress bars */}
      <View style={[styles.bars, { top: insets.top + 12 }]}>
        {SLIDES.map((s, i) => (
          <View key={s.key} style={[styles.bar, i <= index && styles.barOn]} />
        ))}
      </View>

      {!last && (
        <Pressable
          onPress={finish}
          hitSlop={12}
          style={[styles.skip, { top: insets.top + 28 }]}
        >
          <Text style={styles.skipText}>Skip</Text>
        </Pressable>
      )}

      <Pressable
        onPress={next}
        style={({ pressed }) => [
          styles.button,
          { bottom: insets.bottom + 24 },
          pressed && { opacity: 0.85 },
        ]}
      >
        <Text style={styles.buttonText}>{last ? "Get Started" : "Next"}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#000" },
  dim: { backgroundColor: "rgba(0,0,0,0.45)" },
  iconWrap: { flex: 1, alignItems: "center", justifyContent: "center", paddingBottom: 120 },
  iconCircle: {
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: "rgba(255,255,255,0.18)",
    alignItems: "center",
    justifyContent: "center",
  },
  textBlock: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 24,
    alignItems: "center",
  },
  title: { color: "#fff", fontSize: 28, fontWeight: "bold", textAlign: "center" },
  text: {
    color: "#fff",
    fontSize: 16,
    textAlign: "center",
    marginTop: 10,
    opacity: 0.92,
  },
  bars: {
    position: "absolute",
    left: 20,
    right: 20,
    flexDirection: "row",
    gap: 8,
  },
  bar: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    backgroundColor: "rgba(255,255,255,0.35)",
  },
  barOn: { backgroundColor: "#fff" },
  skip: { position: "absolute", right: 20 },
  skipText: { color: "#fff", fontSize: 15, fontWeight: "600" },
  button: {
    position: "absolute",
    left: 24,
    right: 24,
    backgroundColor: lightColors.primary,
    borderRadius: 14,
    paddingVertical: 17,
    alignItems: "center",
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.9)",
  },
  buttonText: { color: "#fff", fontSize: 17, fontWeight: "bold" },
});