import { useState } from "react";
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { router } from "expo-router";
import {
  configureNotifications,
  sendLocalNotification,
  schedulePetReminder,
  getScheduledNotifications,
  cancelNotification,
} from "../../lib/notification";

export default function LocalNotificationScreen() {
  const [title, setTitle] = useState("Pengingat Perawatan PetCare+");
  const [body, setBody] = useState(
    "Jangan lupa perhatikan kebutuhan hewan kesayanganmu!"
  );
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [loading, setLoading] = useState(false);
  const [scheduledCount, setScheduledCount] = useState<number | null>(null);

  const showMessage = (message: string) => {
    if (Platform.OS === "web") {
      window.alert(message);
    } else {
      Alert.alert("PetCare+", message);
    }
  };

  const handleImmediateNotification = async () => {
    try {
      setLoading(true);
      await configureNotifications();
      await sendLocalNotification(title, body);
      showMessage("Notifikasi lokal berhasil dijadwalkan untuk ditampilkan.");
    } catch (error) {
      showMessage(
        error instanceof Error ? error.message : "Gagal membuat notifikasi."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleScheduleNotification = async () => {
    try {
      if (!date || !time) {
        showMessage("Silakan isi tanggal dan waktu pengingat.");
        return;
      }

      const scheduledDate = new Date(`${date}T${time}:00`);

      if (Number.isNaN(scheduledDate.getTime())) {
        showMessage("Format tanggal atau waktu tidak valid.");
        return;
      }

      setLoading(true);
      await configureNotifications();
      await schedulePetReminder(title, body, scheduledDate);

      showMessage("Pengingat berhasil dibuat.");
      setDate("");
      setTime("");
      await refreshScheduledNotifications();
    } catch (error) {
      showMessage(
        error instanceof Error ? error.message : "Gagal membuat pengingat."
      );
    } finally {
      setLoading(false);
    }
  };

  const refreshScheduledNotifications = async () => {
    try {
      const notifications = await getScheduledNotifications();
      setScheduledCount(notifications.length);
    } catch {
      setScheduledCount(null);
    }
  };

  const handleCancelAll = async () => {
    try {
      const notifications = await getScheduledNotifications();

      for (const notification of notifications) {
        await cancelNotification(notification.identifier);
      }

      setScheduledCount(0);
      showMessage("Semua pengingat terjadwal berhasil dibatalkan.");
    } catch {
      showMessage("Gagal membatalkan pengingat.");
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Text style={styles.backText}>‹</Text>
        </TouchableOpacity>

        <View>
          <Text style={styles.headerTitle}>Local Notification</Text>
          <Text style={styles.headerSubtitle}>
            Pengingat perawatan hewan PetCare+
          </Text>
        </View>
      </View>

      <View style={styles.hero}>
        <Text style={styles.heroIcon}>🔔</Text>
        <Text style={styles.heroTitle}>PetCare+ Reminder</Text>
        <Text style={styles.heroDescription}>
          Pastikan jadwal makan, vaksin, dan grooming hewan kesayanganmu tidak
          terlewat.
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Informasi Notifikasi</Text>

        <Text style={styles.label}>Judul Notifikasi</Text>
        <TextInput
          style={styles.input}
          value={title}
          onChangeText={setTitle}
          placeholder="Masukkan judul notifikasi"
          placeholderTextColor="#94A3B8"
        />

        <Text style={styles.label}>Pesan Notifikasi</Text>
        <TextInput
          style={[styles.input, styles.messageInput]}
          value={body}
          onChangeText={setBody}
          placeholder="Masukkan pesan notifikasi"
          placeholderTextColor="#94A3B8"
          multiline
          textAlignVertical="top"
        />

        <TouchableOpacity
          style={[styles.primaryButton, loading && styles.disabledButton]}
          onPress={handleImmediateNotification}
          disabled={loading}
        >
          <Text style={styles.primaryButtonText}>
            {loading ? "Memproses..." : "Kirim Notifikasi Langsung"}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Pengingat Terjadwal</Text>
        <Text style={styles.description}>
          Tentukan tanggal dan waktu untuk menerima pengingat.
        </Text>

        <Text style={styles.label}>Tanggal (YYYY-MM-DD)</Text>
        <TextInput
          style={styles.input}
          value={date}
          onChangeText={setDate}
          placeholder="Contoh: 2026-12-20"
          placeholderTextColor="#94A3B8"
          autoCapitalize="none"
        />

        <Text style={styles.label}>Waktu (HH:MM)</Text>
        <TextInput
          style={styles.input}
          value={time}
          onChangeText={setTime}
          placeholder="Contoh: 08:00"
          placeholderTextColor="#94A3B8"
        />

        <TouchableOpacity
          style={[styles.primaryButton, loading && styles.disabledButton]}
          onPress={handleScheduleNotification}
          disabled={loading}
        >
          <Text style={styles.primaryButtonText}>
            Jadwalkan Pengingat
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Pengelolaan Pengingat</Text>

        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={refreshScheduledNotifications}
        >
          <Text style={styles.secondaryButtonText}>
            Periksa Pengingat Terjadwal
          </Text>
        </TouchableOpacity>

        {scheduledCount !== null && (
          <Text style={styles.countText}>
            Jumlah pengingat terjadwal: {scheduledCount}
          </Text>
        )}

        <TouchableOpacity
          style={styles.cancelButton}
          onPress={handleCancelAll}
        >
          <Text style={styles.cancelButtonText}>
            Batalkan Semua Pengingat
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F3F6FC",
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    marginBottom: 24,
  },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  backText: {
    fontSize: 30,
    color: "#263F73",
    marginTop: -4,
  },
  headerTitle: {
    fontSize: 21,
    fontWeight: "800",
    color: "#1E293B",
  },
  headerSubtitle: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 3,
  },
  hero: {
    backgroundColor: "#263F73",
    borderRadius: 22,
    padding: 24,
    marginBottom: 20,
  },
  heroIcon: {
    fontSize: 32,
    marginBottom: 12,
  },
  heroTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: "#FFFFFF",
  },
  heroDescription: {
    fontSize: 13,
    color: "#DCE7FA",
    lineHeight: 21,
    marginTop: 8,
  },
  card: {
    backgroundColor: "#FFFFFF",
    padding: 20,
    borderRadius: 20,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: "#263F73",
    marginBottom: 16,
  },
  description: {
    fontSize: 13,
    color: "#64748B",
    marginBottom: 12,
    lineHeight: 20,
  },
  label: {
    fontSize: 13,
    fontWeight: "700",
    color: "#334155",
    marginBottom: 8,
    marginTop: 12,
  },
  input: {
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#DCE4F0",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 14,
    color: "#1E293B",
  },
  messageInput: {
    minHeight: 90,
  },
  primaryButton: {
    backgroundColor: "#263F73",
    padding: 16,
    borderRadius: 13,
    alignItems: "center",
    marginTop: 20,
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
  },
  disabledButton: {
    opacity: 0.6,
  },
  secondaryButton: {
    backgroundColor: "#EAF0FC",
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
  },
  secondaryButtonText: {
    color: "#263F73",
    fontWeight: "700",
    fontSize: 13,
  },
  countText: {
    marginTop: 12,
    color: "#475569",
    fontSize: 13,
  },
  cancelButton: {
    backgroundColor: "#FEF2F2",
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 12,
  },
  cancelButtonText: {
    color: "#DC2626",
    fontWeight: "700",
    fontSize: 13,
  },
});
