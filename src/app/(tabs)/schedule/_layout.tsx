import { Stack } from "expo-router";

export default function ScheduleLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: "slide_from_right",
      }}
    >
      <Stack.Screen name="index" />
      {/* <Stack.Screen name="calendar" /> */}
      <Stack.Screen name="schedules" />
      <Stack.Screen name="history" />
      <Stack.Screen name="add" />
    </Stack>
  );
}
