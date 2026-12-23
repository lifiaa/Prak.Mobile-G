import { useEffect, useState } from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ScrollView,
  TextInput,
  Alert,
  Platform,
} from "react-native";
import * as Notifications from "expo-notifications";

// Menampilkan notifikasi ketika aplikasi sedang terbuka
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

const CHANNEL_ID = "petcare-reminders";

export default function NewScreen() {
  const [permission, setPermission] = useState(false);

  // Scheduled notification
  const [scheduledId, setScheduledId] = useState<string | null>(null);

  // Data-driven notification
  const [daysUntilVaccine, setDaysUntilVaccine] = useState("3");
  const [vaccineId, setVaccineId] = useState<string | null>(null);

  // Active-state notification
  const [isGrooming, setIsGrooming] = useState(false);
  const [groomingId, setGroomingId] = useState<string | null>(null);

  useEffect(() => {
    initializeNotifications();
  }, []);

  const initializeNotifications = async () => {
    const result = await Notifications.requestPermissionsAsync();
    setPermission(result.granted);

    if (Platform.OS === "android") {
      await Notifications.setNotificationChannelAsync(
        CHANNEL_ID,
        {
          name: "PetCare Reminders",
          importance: Notifications.AndroidImportance.MAX,
          sound: "default",
        }
      );
    }

    // Memulihkan status jadwal dari sistem notifikasi
    const scheduled =
      await Notifications.getAllScheduledNotificationsAsync();

    const meal = scheduled.find(
      (item) => item.content.data?.type === "meal"
    );

    const vaccine = scheduled.find(
      (item) => item.content.data?.type === "vaccine"
    );

    setScheduledId(meal?.identifier ?? null);
    setVaccineId(vaccine?.identifier ?? null);
  };

  // =====================================
  // 1. SCHEDULED NOTIFICATION
  // =====================================

  const scheduleMeal = async () => {
    if (!permission) {
      Alert.alert("Izin diperlukan", "Aktifkan izin notifikasi terlebih dahulu.");
      return;
    }

    if (scheduledId) {
      await Notifications.cancelScheduledNotificationAsync(
        scheduledId
      );
    }

    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: "🐾 Waktunya Makan!",
        body: "Jangan lupa beri Milo makan hari ini.",
        sound: "default",
        data: {
          type: "meal",
          route: "/schedule",
        },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour: 8,
        minute: 0,
        channelId: CHANNEL_ID,
      },
    });

    setScheduledId(id);
    Alert.alert("Berhasil", "Pengingat makan harian aktif pukul 08.00.");
  };

  const cancelMeal = async () => {
    if (!scheduledId) return;

    await Notifications.cancelScheduledNotificationAsync(
      scheduledId
    );

    setScheduledId(null);
    Alert.alert("Berhasil", "Pengingat makan dinonaktifkan.");
  };

  // =====================================
  // 2. DATA-DRIVEN NOTIFICATION
  // =====================================

  const checkVaccine = async () => {
    const days = Number(daysUntilVaccine);

    if (!Number.isFinite(days) || days < 0) {
      Alert.alert("Input tidak valid", "Masukkan jumlah hari yang benar.");
      return;
    }

    // Kondisi: vaksin akan datang dalam 7 hari
    if (days <= 7 && days > 0) {
      if (vaccineId) {
        await Notifications.cancelScheduledNotificationAsync(
          vaccineId
        );
      }

      const date = new Date();
      date.setDate(date.getDate() + days);
      date.setHours(9, 0, 0, 0);

      const id = await Notifications.scheduleNotificationAsync({
        content: {
          title: "💉 Pengingat Vaksin Milo",
          body: `Jadwal vaksin Milo tinggal ${days} hari lagi!`,
          sound: "default",
          data: {
            type: "vaccine",
            route: "/schedule",
          },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date,
          channelId: CHANNEL_ID,
        },
      });

      setVaccineId(id);
      Alert.alert(
        "Kondisi terpenuhi",
        "Pengingat vaksin berhasil dijadwalkan."
      );
    } else {
      // Kondisi tidak berlaku: hapus pengingat sebelumnya
      if (vaccineId) {
        await Notifications.cancelScheduledNotificationAsync(
          vaccineId
        );
      }

      setVaccineId(null);

      Alert.alert(
        "Tidak ada pengingat",
        "Vaksin belum mendekati jadwal atau sudah jatuh tempo."
      );
    }
  };

  // =====================================
  // 3. ACTIVE-STATE NOTIFICATION
  // =====================================

  const startGrooming = async () => {
    if (!permission) return;

    if (groomingId) return;

    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: "✂️ Grooming Milo",
        body: "Milo sedang menjalani proses grooming.",
        sound: "default",
        sticky: true,
        data: {
          type: "grooming",
          route: "/schedule",
        },
      },
      trigger: null,
    });

    setGroomingId(id);
    setIsGrooming(true);
  };

  const finishGrooming = async () => {
    if (groomingId) {
      await Notifications.dismissNotificationAsync(groomingId);
    }

    setGroomingId(null);
    setIsGrooming(false);

    Alert.alert("Selesai", "Grooming Milo telah selesai.");
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      <Text style={styles.header}>🐾 PETCARE+</Text>
      <Text style={styles.subtitle}>
        Local Notification Practice Lab
      </Text>

      <View style={styles.status}>
        <Text style={styles.statusText}>
          Notification Permission: {permission ? "Granted ✓" : "Belum aktif"}
        </Text>
      </View>

      {/* FITUR 1 */}
      <View style={styles.card}>
        <Text style={styles.number}>01</Text>
        <Text style={styles.title}>Scheduled Notification</Text>
        <Text style={styles.description}>
          Pengingat makan Milo setiap hari pukul 08.00.
        </Text>

        <Text style={styles.info}>
          Status: {scheduledId ? "Aktif" : "Tidak aktif"}
        </Text>

        <Pressable style={styles.button} onPress={scheduleMeal}>
          <Text style={styles.buttonText}>Aktifkan Pengingat</Text>
        </Pressable>

        <Pressable style={styles.cancelButton} onPress={cancelMeal}>
          <Text style={styles.buttonText}>Nonaktifkan Pengingat</Text>
        </Pressable>
      </View>

      {/* FITUR 2 */}
      <View style={styles.card}>
        <Text style={styles.number}>02</Text>
        <Text style={styles.title}>Data-Driven Notification</Text>
        <Text style={styles.description}>
          Pengingat muncul jika jadwal vaksin tinggal maksimal 7 hari.
        </Text>

        <Text style={styles.label}>
          Jarak ke jadwal vaksin (hari)
        </Text>

        <TextInput
          style={styles.input}
          keyboardType="numeric"
          value={daysUntilVaccine}
          onChangeText={setDaysUntilVaccine}
          placeholder="Masukkan jumlah hari"
        />

        <Text style={styles.info}>
          Status: {vaccineId ? "Pengingat terjadwal" : "Tidak ada pengingat"}
        </Text>

        <Pressable style={styles.button} onPress={checkVaccine}>
          <Text style={styles.buttonText}>Periksa Kondisi Vaksin</Text>
        </Pressable>
      </View>

      {/* FITUR 3 */}
      <View style={styles.card}>
        <Text style={styles.number}>03</Text>
        <Text style={styles.title}>Active-State Notification</Text>
        <Text style={styles.description}>
          Notifikasi aktif selama proses grooming berlangsung.
        </Text>

        <Text style={styles.info}>
          Status: {isGrooming ? "Grooming berlangsung" : "Tidak aktif"}
        </Text>

        {!isGrooming ? (
          <Pressable style={styles.button} onPress={startGrooming}>
            <Text style={styles.buttonText}>Mulai Grooming</Text>
          </Pressable>
        ) : (
          <Pressable style={styles.cancelButton} onPress={finishGrooming}>
            <Text style={styles.buttonText}>Selesaikan Grooming</Text>
          </Pressable>
        )}
      </View>

      <Text style={styles.footer}>
        PetCare+ • Notification Practice
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F7F2",
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  header: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#304B3D",
    marginTop: 35,
  },
  subtitle: {
    fontSize: 14,
    color: "#82917B",
    marginBottom: 20,
  },
  status: {
    backgroundColor: "#E4EEE2",
    padding: 14,
    borderRadius: 12,
    marginBottom: 20,
  },
  statusText: {
    color: "#304B3D",
    fontWeight: "600",
  },
  card: {
    backgroundColor: "#FFFFFF",
    padding: 18,
    borderRadius: 16,
    marginBottom: 18,
    elevation: 2,
  },
  number: {
    color: "#82917B",
    fontWeight: "bold",
    fontSize: 13,
  },
  title: {
    fontSize: 19,
    fontWeight: "bold",
    color: "#304B3D",
    marginTop: 5,
  },
  description: {
    color: "#777777",
    marginTop: 8,
    marginBottom: 12,
    lineHeight: 21,
  },
  info: {
    color: "#304B3D",
    fontWeight: "600",
    marginBottom: 12,
  },
  label: {
    color: "#304B3D",
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: "#D5DED2",
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
    color: "#20231F",
  },
  button: {
    backgroundColor: "#304B3D",
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 8,
  },
  cancelButton: {
    backgroundColor: "#B75E4D",
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 8,
  },
  buttonText: {
    color: "#FFFFFF",
    fontWeight: "bold",
  },
  footer: {
    textAlign: "center",
    color: "#82917B",
    marginTop: 10,
  },
});
