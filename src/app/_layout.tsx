import { Stack } from "expo-router";
import { ActivityIndicator, View } from "react-native";
import { ThemeProvider, useTheme } from "../context/ThemeContext";
import { PetProvider } from "../context/PetContext";
import { AuthProvider, useAuth } from "../context/AuthContext";
import NotificationListener from "../components/NotificationListener";
import { themeColors } from "../styles";
import * as Notifications from "expo-notifications";

// Konfigurasi tampilan notifikasi ketika aplikasi terbuka
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

function RootNavigator() {
  const { session, isLoading } = useAuth();
  const { darkMode } = useTheme();
  const theme = darkMode ? themeColors.dark : themeColors.light;

  if (isLoading) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: theme.background,
        }}
      >
        <ActivityIndicator size="large" color={theme.accent} />
      </View>
    );
  }

  return (
    <>
      {session && <NotificationListener />}

      <Stack>
        <Stack.Protected guard={!session}>
          <Stack.Screen
            name="login"
            options={{ headerShown: false }}
          />

          <Stack.Screen
            name="register"
            options={{ headerShown: false }}
          />
        </Stack.Protected>

        <Stack.Protected guard={!!session}>
          <Stack.Screen
            name="(tabs)"
            options={{ headerShown: false }}
          />

          <Stack.Screen
            name="add-pet"
            options={{ headerShown: false }}
          />

          <Stack.Screen
            name="edit-pet"
            options={{ headerShown: false }}
          />

          <Stack.Screen
            name="lifecycle"
            options={{ headerShown: false }}
          />

          <Stack.Screen
            name="location"
            options={{ headerShown: false }}
          />

          <Stack.Screen
            name="notification"
            options={{ headerShown: false }}
          />

          <Stack.Screen
            name="pet-explorer"
            options={{ headerShown: false }}
          />

          <Stack.Screen
            name="petCareAI"
            options={{ headerShown: false }}
          />

          <Stack.Screen
            name="sensor"
            options={{ headerShown: false }}
          />

          <Stack.Screen
            name="telephony"
            options={{ headerShown: false }}
          />

          <Stack.Screen
            name="notifications/index"
            options={{ headerShown: false }}
          />

          <Stack.Screen
            name="notifications/local"
            options={{ headerShown: false }}
          />

          <Stack.Screen
            name="notifications/push"
            options={{ headerShown: false }}
          />

          <Stack.Screen
            name="pet-explorer/cats"
            options={{ headerShown: false }}
          />

          <Stack.Screen
            name="pet-explorer/dogs"
            options={{ headerShown: false }}
          />

          <Stack.Screen
            name="reminders"
            options={{ headerShown: false }}
          />

          <Stack.Screen
            name="new"
            options={{ headerShown: false }}
          />

          <Stack.Screen
            name="materi6"
            options={{ headerShown: false }}
          />
        </Stack.Protected>
      </Stack>
    </>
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
