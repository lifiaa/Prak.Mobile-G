import {
  Stack,
  useSegments,
  useRouter,
} from "expo-router";
import { useEffect } from "react";
import { ThemeProvider } from "../context/ThemeContext";
import { PetProvider } from "../context/PetContext";
import { AuthProvider, useAuth } from "../context/AuthContext";
import NotificationListener from "../components/NotificationListener";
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
  const segments = useSegments();
  const router = useRouter();

  const currentSegment = segments[0];

  const isAuthScreen =
    currentSegment === "login" ||
    currentSegment === "register";

  useEffect(() => {
    if (isLoading) return;

    if (!session && !isAuthScreen) {
      router.replace("/login");
      return;
    }

    if (session && isAuthScreen) {
      router.replace("/");
    }
  }, [session, isLoading, isAuthScreen, router]);

  return (
    <>
      {session && <NotificationListener />}

      <Stack>
        <Stack.Screen
          name="(tabs)"
          options={{ headerShown: false }}
        />

        <Stack.Screen
          name="register"
          options={{ headerShown: false }}
        />

        <Stack.Screen
          name="login"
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
