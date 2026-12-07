
import { Stack } from "expo-router";
import { ActivityIndicator, View } from "react-native";
import { ThemeProvider } from "../context/ThemeContext";
import { PetProvider } from "../context/PetContext";
import { AuthProvider, useAuth } from "../context/AuthContext";

function RootNavigator() {
  const { session, isLoading } = useAuth();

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
    <Stack>
      <Stack.Screen name="register" options={{ headerShown: false }} />
      <Stack.Screen name="login" options={{ headerShown: false }} />
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="notification" options={{ headerShown: false }} />
      <Stack.Screen name="profile" options={{ headerShown: false }} />
      <Stack.Screen name="pets/index" options={{ headerShown: false }} />
      <Stack.Screen name="pets/[id]" options={{ headerShown: false }} />
      <Stack.Screen name="add-pet" options={{ headerShown: false }} />
      <Stack.Screen name="edit-pet" options={{ headerShown: false }} />
      <Stack.Screen name="petCareAI" options={{ headerShown: false }} />
      <Stack.Screen name="pet-explorer" options={{ headerShown: false }} />
      <Stack.Screen name="pet-explorer/cats" options={{ headerShown: false }} />
      <Stack.Screen name="pet-explorer/dogs" options={{ headerShown: false }} />
      <Stack.Screen name="telephony" options={{ headerShown: false }} />
      <Stack.Screen name="location" options={{ headerShown: false }} />
      <Stack.Screen name="lifecycle" options={{ headerShown: false }} />
      <Stack.Screen name="sensor" options={{ headerShown: false }} />
      <Stack.Screen name="schedule" options={{ headerShown: false }} />
      <Stack.Screen name="schedule/add" options={{ headerShown: false }} />
      <Stack.Screen name="schedule/history" options={{ headerShown: false }} />
      <Stack.Screen name="schedule/schedules" options={{ headerShown: false }} />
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
