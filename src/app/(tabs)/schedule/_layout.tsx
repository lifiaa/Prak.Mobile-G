import { Stack } from "expo-router";

export default function ScheduleLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: "slide_from_right",
      }}
    >
      <Stack.Screen
        name="index"
        options={{ animation: "fade", animationDuration: 150 }}
      />
      {/* <Stack.Screen name="calendar" /> */}
      <Stack.Screen name="schedules" />
      <Stack.Screen
        name="history"
        options={{ animation: "fade", animationDuration: 150 }}
      />
      <Stack.Screen name="add" />
      <Stack.Screen name="edit" />
    </Stack>
  );
}
