import { Text, View, StyleSheet } from "react-native";

// export default function Index() {
//   return (
//     <View style={styles.container}>
//       <Text>Edit src/app/index.tsx to edit this screen.</Text>
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     alignItems: "center",
//     justifyContent: "center",
//   },
// });

import { Redirect } from "expo-router";

export default function Index() {
  return <Redirect href="/login" />;
}

// import { useState } from "react";
// import { Button, Text, View } from "react-native";
// import { apiPost } from "./api/client";

// export default function Index() {
//   const [message, setMessage] = useState("Not tested yet");

//   const testLogin = async () => {
//     setMessage("Loading... (first call may take up to 60s)");
//     try {
//       const res = await apiPost("/api/accounts/login/", {
//         username: "JamesBond",
//         password: "@RandomBoss",
//       });
//       setMessage("Success! Welcome " + res.full_name);
//     } catch (e: any) {
//       setMessage("Failed: " + JSON.stringify(e));
//     }
//   };

//   return (
//     <View style={{ flex: 1, justifyContent: "center", padding: 20 }}>
//       <Button title="Test login" onPress={testLogin} />
//       <Text style={{ marginTop: 20 }}>{message}</Text>
//     </View>
//   );
// }