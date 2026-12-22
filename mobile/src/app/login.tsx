// import { useState } from "react";
// import {
//   ActivityIndicator,
//   KeyboardAvoidingView,
//   Platform,
//   Pressable,
//   ScrollView,
//   StyleSheet,
//   Text,
//   TextInput,
//   View,
// } from "react-native";
// import { Ionicons } from "@expo/vector-icons";
// import { useRouter } from "expo-router";
// import { apiPost } from "../api/client";
// import { saveItem } from "../utils/storage";
// import { Palette } from "../constants/theme";
// import { useTheme, useThemedStyles } from "../context/ThemeContext";

// export default function Login() {
//   const router = useRouter();
//   const { colors } = useTheme();
//   const styles = useThemedStyles(makeStyles);
//   const [username, setUsername] = useState("");
//   const [password, setPassword] = useState("");
//   const [showPassword, setShowPassword] = useState(false);
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState("");

//   const handleLogin = async () => {
//     if (!username.trim() || !password) {
//       setError("Enter your username and password");
//       return;
//     }
//     setLoading(true);
//     setError("");
//     try {
//       const res = await apiPost("/api/accounts/login/", {
//         username: username.trim(),
//         password,
//       });
//       await saveItem("access_token", res.access);
//       await saveItem("refresh_token", res.refresh);
//       await saveItem("user", JSON.stringify(res));
//       router.replace("/home");
//     } catch (e: any) {
//       setError(
//         e?.status === 401
//           ? "Wrong username or password"
//           : "Something went wrong, try again"
//       );
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <KeyboardAvoidingView
//       style={styles.flex}
//       behavior={Platform.OS === "ios" ? "padding" : undefined}
//     >
//       <ScrollView
//         contentContainerStyle={styles.container}
//         keyboardShouldPersistTaps="handled"
//       >
//         <View style={styles.header}>
//           <Text style={styles.title}>Welcome back</Text>
//           <Text style={styles.subtitle}>Login to continue</Text>
//         </View>

//         <Text style={styles.label}>Username</Text>
//         <TextInput
//           placeholder="Enter your username"
//           placeholderTextColor={colors.textMuted}
//           autoCapitalize="none"
//           value={username}
//           onChangeText={setUsername}
//           style={styles.input}
//         />

//         <Text style={styles.label}>Password</Text>
//         <View style={styles.passwordRow}>
//           <TextInput
//             placeholder="Enter your password"
//             placeholderTextColor={colors.textMuted}
//             secureTextEntry={!showPassword}
//             autoCapitalize="none"
//             value={password}
//             onChangeText={setPassword}
//             style={styles.passwordInput}
//           />
//           <Pressable onPress={() => setShowPassword(!showPassword)} hitSlop={10}>
//             <Ionicons
//               name={showPassword ? "eye-off-outline" : "eye-outline"}
//               size={22}
//               color={colors.textMuted}
//             />
//           </Pressable>
//         </View>

//         <Pressable
//           onPress={() => router.push("/forgot-password")}
//           style={styles.forgotLink}
//         >
//           <Text style={styles.linkText}>Forgot password?</Text>
//         </Pressable>

//         {error ? (
//           <View style={styles.errorBox}>
//             <Ionicons name="alert-circle" size={18} color={colors.error} />
//             <Text style={styles.errorText}>{error}</Text>
//           </View>
//         ) : null}

//         <Pressable
//           onPress={handleLogin}
//           disabled={loading}
//           style={({ pressed }) => [
//             styles.button,
//             pressed && { backgroundColor: colors.primaryDark },
//             loading && { opacity: 0.7 },
//           ]}
//         >
//           {loading ? (
//             <ActivityIndicator color="#fff" />
//           ) : (
//             <Text style={styles.buttonText}>Login</Text>
//           )}
//         </Pressable>

//         <View style={styles.registerRow}>
//           <Text style={styles.registerText}>Don't have an account? </Text>
//           <Pressable onPress={() => router.push("/register")}>
//             <Text style={styles.linkText}>Register</Text>
//           </Pressable>
//         </View>
//       </ScrollView>
//     </KeyboardAvoidingView>
//   );
// }

// const makeStyles = (colors: Palette) =>
//   StyleSheet.create({
//     flex: { flex: 1, backgroundColor: colors.background },
//     container: { flexGrow: 1, justifyContent: "center", padding: 24 },
//     header: { marginBottom: 32 },
//     title: { fontSize: 28, fontWeight: "bold", color: colors.text },
//     subtitle: { fontSize: 15, color: colors.textMuted, marginTop: 4 },
//     label: {
//       fontSize: 14,
//       fontWeight: "600",
//       color: colors.text,
//       marginBottom: 6,
//     },
//     input: {
//       backgroundColor: colors.surface,
//       borderWidth: 1,
//       borderColor: colors.border,
//       borderRadius: 10,
//       padding: 14,
//       fontSize: 16,
//       color: colors.text,
//       marginBottom: 16,
//     },
//     passwordRow: {
//       flexDirection: "row",
//       alignItems: "center",
//       backgroundColor: colors.surface,
//       borderWidth: 1,
//       borderColor: colors.border,
//       borderRadius: 10,
//       paddingHorizontal: 14,
//       marginBottom: 12,
//     },
//     passwordInput: {
//       flex: 1,
//       paddingVertical: 14,
//       fontSize: 16,
//       color: colors.text,
//     },
//     forgotLink: { alignSelf: "flex-end", marginBottom: 16 },
//     linkText: { color: colors.primary, fontSize: 14, fontWeight: "600" },
//     errorBox: {
//       flexDirection: "row",
//       alignItems: "center",
//       gap: 6,
//       marginBottom: 16,
//     },
//     errorText: { color: colors.error, fontSize: 14, flexShrink: 1 },
//     button: {
//       backgroundColor: colors.primary,
//       padding: 16,
//       borderRadius: 10,
//       alignItems: "center",
//       marginTop: 4,
//     },
//     buttonText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
//     registerRow: {
//       flexDirection: "row",
//       justifyContent: "center",
//       marginTop: 20,
//     },
//     registerText: { color: colors.textMuted, fontSize: 14 },
//   });


import { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { apiPost } from "../api/client";
import { saveItem } from "../utils/storage";
import { Palette } from "../constants/theme";
import { useTheme, useThemedStyles } from "../context/ThemeContext";

const firstMessage = (data: any): string => {
  if (!data) return "";
  if (typeof data === "string") return data;
  const v: any = Object.values(data)[0];
  return String(Array.isArray(v) ? v[0] : v ?? "");
};

export default function Login() {
  const router = useRouter();
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async () => {
    if (loading) return;
    if (!identifier.trim() || !password) {
      setError("Enter your email or phone number and your password");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await apiPost("/api/accounts/login/", {
        identifier: identifier.trim(),
        password,
      });
      if (!res?.access || !res?.refresh) {
        setError("Something went wrong, try again");
        return;
      }
      await saveItem("access_token", res.access);
      await saveItem("refresh_token", res.refresh);
      await saveItem("user", JSON.stringify(res));
      router.replace("/home");
    } catch (e: any) {
      if (e?.status === 400 || e?.status === 401) {
        setError(
          firstMessage(e.data) || "Wrong email, phone number or password"
        );
      } else {
        setError("Something went wrong, try again");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <Text style={styles.title}>Welcome back</Text>
          <Text style={styles.subtitle}>Login to continue</Text>
        </View>

        <Text style={styles.label}>Email or phone number</Text>
        <TextInput
          placeholder="Enter your email or phone number"
          placeholderTextColor={colors.textMuted}
          autoCapitalize="none"
          autoCorrect={false}
          value={identifier}
          onChangeText={setIdentifier}
          style={styles.input}
        />

        <Text style={styles.label}>Password</Text>
        <View style={styles.passwordRow}>
          <TextInput
            placeholder="Enter your password"
            placeholderTextColor={colors.textMuted}
            secureTextEntry={!showPassword}
            autoCapitalize="none"
            value={password}
            onChangeText={setPassword}
            style={styles.passwordInput}
          />
          <Pressable onPress={() => setShowPassword(!showPassword)} hitSlop={10}>
            <Ionicons
              name={showPassword ? "eye-off-outline" : "eye-outline"}
              size={22}
              color={colors.textMuted}
            />
          </Pressable>
        </View>

        <Pressable
          onPress={() => router.push("/forgot-password")}
          style={styles.forgotLink}
        >
          <Text style={styles.linkText}>Forgot password?</Text>
        </Pressable>

        {error ? (
          <View style={styles.errorBox}>
            <Ionicons name="alert-circle" size={18} color={colors.error} />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        <Pressable
          onPress={handleLogin}
          disabled={loading}
          style={({ pressed }) => [
            styles.button,
            pressed && { backgroundColor: colors.primaryDark },
            loading && { opacity: 0.7 },
          ]}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>Login</Text>
          )}
        </Pressable>

        <View style={styles.registerRow}>
          <Text style={styles.registerText}>Don't have an account? </Text>
          <Pressable onPress={() => router.push("/register")}>
            <Text style={styles.linkText}>Register</Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
    flex: { flex: 1, backgroundColor: colors.background },
    container: { flexGrow: 1, justifyContent: "center", padding: 24 },
    header: { marginBottom: 32 },
    title: { fontSize: 28, fontWeight: "bold", color: colors.text },
    subtitle: { fontSize: 15, color: colors.textMuted, marginTop: 4 },
    label: {
      fontSize: 14,
      fontWeight: "600",
      color: colors.text,
      marginBottom: 6,
    },
    input: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 10,
      padding: 14,
      fontSize: 16,
      color: colors.text,
      marginBottom: 16,
    },
    passwordRow: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 10,
      paddingHorizontal: 14,
      marginBottom: 12,
    },
    passwordInput: {
      flex: 1,
      paddingVertical: 14,
      fontSize: 16,
      color: colors.text,
    },
    forgotLink: { alignSelf: "flex-end", marginBottom: 16 },
    linkText: { color: colors.primary, fontSize: 14, fontWeight: "600" },
    errorBox: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      marginBottom: 16,
    },
    errorText: { color: colors.error, fontSize: 14, flexShrink: 1 },
    button: {
      backgroundColor: colors.primary,
      padding: 16,
      borderRadius: 10,
      alignItems: "center",
      marginTop: 4,
    },
    buttonText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
    registerRow: {
      flexDirection: "row",
      justifyContent: "center",
      marginTop: 20,
    },
    registerText: { color: colors.textMuted, fontSize: 14 },
  });