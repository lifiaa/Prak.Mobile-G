import Constants from "expo-constants";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import { Alert, Platform } from "react-native";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function configureNotifications() {
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("default", {
      name: "PetCare+ Notifications",
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#263F73",
      sound: "default",
    });
  }
}

export async function requestNotificationPermission() {
  if (!Device.isDevice) {
    throw new Error("Notifikasi membutuhkan perangkat fisik.");
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();

  let finalStatus = existingStatus;

  if (existingStatus !== "granted") {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== "granted") {
    throw new Error("Izin notifikasi belum diberikan.");
  }

  return true;
}

export async function sendLocalNotification(title: string, body: string) {
  await requestNotificationPermission();

  return Notifications.scheduleNotificationAsync({
    content: {
      title,
      body,
      sound: "default",
      data: {
        screen: "notification",
      },
    },
    trigger: null,
  });
}

export async function schedulePetReminder(
  title: string,
  body: string,
  date: Date,
) {
  await requestNotificationPermission();

  if (date.getTime() <= Date.now()) {
    throw new Error("Waktu pengingat harus di masa depan.");
  }

  return Notifications.scheduleNotificationAsync({
    content: {
      title,
      body,
      sound: "default",
      data: {
        screen: "schedule",
      },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date,
      channelId: "default",
    },
  });
}

export async function cancelNotification(notificationId: string) {
  await Notifications.cancelScheduledNotificationAsync(notificationId);
}

export async function cancelAllNotifications() {
  await Notifications.cancelAllScheduledNotificationsAsync();
}

export async function getScheduledNotifications() {
  return Notifications.getAllScheduledNotificationsAsync();
}

export async function registerPushToken() {
  await requestNotificationPermission();

  const projectId =
    Constants.easConfig?.projectId ??
    Constants.expoConfig?.extra?.eas?.projectId;

  if (!projectId) {
    throw new Error("EAS projectId belum dikonfigurasi.");
  }

  const token = await Notifications.getExpoPushTokenAsync({
    projectId,
  });

  return token.data;
}

export function showMessage(
  title: string,
  message: string,
  onPress?: () => void,
) {
  if (Platform.OS === "web") {
    window.alert(`${title}\n\n${message}`);
    onPress?.();
  } else {
    Alert.alert(title, message, [
      {
        text: "OK",
        onPress,
      },
    ]);
  }
}
