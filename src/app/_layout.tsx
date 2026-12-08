import { Stack } from "expo-router";
import { ActivityIndicator, View } from "react-native";
import { ThemeProvider } from "../context/ThemeContext";
import { PetProvider } from "../context/PetContext";
import { AuthProvider, useAuth } from "../context/AuthContext";

function RootNavigator() {
  const { isLoading } = useAuth();

  if (isLoading) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: "#FFFFFF",
        }}
      >
        <ActivityIndicator size="large" color="#151C32" />
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="register" />
      <Stack.Screen name="login" />
      <Stack.Screen name="(tabs)" />

      <Stack.Screen name="add-pet" />
      <Stack.Screen name="edit-pet" />
      <Stack.Screen name="notification" />
      <Stack.Screen name="petCareAI" />
      <Stack.Screen name="pet-explorer" />
      <Stack.Screen name="pet-explorer/cats" />
      <Stack.Screen name="pet-explorer/dogs" />
      <Stack.Screen name="telephony" />
      <Stack.Screen name="location" />
      <Stack.Screen name="lifecycle" />
      <Stack.Screen name="sensor" />
    </Stack>
  );
}

export default function Layout() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <PetProvider>
          <RootNavigator />
        </PetProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
