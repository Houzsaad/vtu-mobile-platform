import { useState } from "react";
import {
  ActivityIndicator, Pressable, Text, TextInput, View,
} from "react-native";
import { useRouter } from "expo-router";

import { apiPost } from "../api/client";
import { saveItem } from "../utils/storage";

export default function Login() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async () => {
    if (!username.trim() || !password) {
      setError("Enter your username and password");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await apiPost("/api/accounts/login/", {
        username: username.trim(),
        password,
      });
      await saveItem("access_token", res.access);
      await saveItem("refresh_token", res.refresh);
      await saveItem("user", JSON.stringify(res));
      router.replace("/home");
    } catch (e: any) {
      setError(
        e?.status === 401 ? "Wrong username or password" : "Something went wrong, try again"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ flex: 1, justifyContent: "center", padding: 20 }}>
      <Text style={{ fontSize: 24, marginBottom: 20 }}>Login</Text>

      <TextInput
        placeholder="Username"
        autoCapitalize="none"
        value={username}
        onChangeText={setUsername}
        style={{ borderWidth: 1, padding: 12, marginBottom: 12 }}
      />

      <TextInput
        placeholder="Password"
        secureTextEntry={!showPassword}
        autoCapitalize="none"
        value={password}
        onChangeText={setPassword}
        style={{ borderWidth: 1, padding: 12, marginBottom: 8 }}
      />
      <Pressable onPress={() => setShowPassword(!showPassword)}>
        <Text style={{ marginBottom: 12 }}>
          {showPassword ? "Hide" : "Show"} password
        </Text>
      </Pressable>

      {error ? <Text style={{ color: "red", marginBottom: 12 }}>{error}</Text> : null}

      <Pressable
        onPress={handleLogin}
        disabled={loading}
        style={{ backgroundColor: "#222", padding: 14, alignItems: "center" }}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={{ color: "#fff" }}>Login</Text>
        )}
      </Pressable>
    </View>
  );
}