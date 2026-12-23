import * as Device from "expo-device";
import { router } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { registerForPushNotifications } from "../../lib/pushNotifications";
import {
  checkPushReceipts,
  sendPushNotification,
} from "../../lib/sendPushNotifications";
import { supabase } from "../../lib/supabase";

type TargetScreen = "notifications" | "schedule" | "pets" | "reminders";

const targets: { value: TargetScreen; label: string }[] = [
  { value: "notifications", label: "Notifikasi" },
  { value: "schedule", label: "Schedule" },
  { value: "pets", label: "My Pets" },
  { value: "reminders", label: "Pengingat" },
];

export default function PushNotificationScreen() {
  const [token, setToken] = useState("");
  const [registered, setRegistered] = useState(false);
  const [registering, setRegistering] = useState(false);
  const [sending, setSending] = useState(false);
  const [title, setTitle] = useState("Tes Push Notification PetCare+");
  const [body, setBody] = useState(
    "Berhasil! Perangkatmu menerima notifikasi jarak jauh dari PetCare+.",
  );
  const [target, setTarget] = useState<TargetScreen>("notifications");

  const showMessage = (message: string) => {
    if (Platform.OS === "web") {
      window.alert(message);
    } else {
      Alert.alert("PetCare+", message);
    }
  };

  const handleRegisterToken = async () => {
    try {
      setRegistering(true);
      setRegistered(false);

      if (!Device.isDevice) {
        throw new Error(
          "Pendaftaran push notification harus menggunakan perangkat fisik.",
        );
      }

      const expoPushToken = await registerForPushNotifications();
      setToken(expoPushToken);
      setRegistered(true);
      showMessage("Push token berhasil didaftarkan ke Supabase.");
    } catch (error) {
      showMessage(
        error instanceof Error
          ? error.message
          : "Gagal mendaftarkan push token.",
      );
    } finally {
      setRegistering(false);
    }
  };

  const handleSendTestPush = async () => {
    if (!title.trim() || !body.trim()) {
      showMessage("Judul dan pesan notifikasi wajib diisi.");
      return;
    }

    try {
      setSending(true);

      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) throw userError;
      if (!user) throw new Error("Silakan login terlebih dahulu.");

      const tickets = await sendPushNotification({
        userId: user.id,
        title: title.trim(),
        body: body.trim(),
        data: {
          screen: target,
          source: "push-test",
          sentAt: new Date().toISOString(),
        },
      });

      // Memeriksa status pengiriman berdasarkan receipt Expo.
      const receipt = await checkPushReceipts(tickets);

      let message =
        `Tiket Expo: ${tickets.length}\n` +
        `Receipt berhasil: ${receipt.successful}\n` +
        `Receipt gagal: ${receipt.failed.length}\n` +
        `Receipt pending: ${receipt.pending}`;

      if (receipt.failed.length > 0) {
        message += `\n\nDetail kegagalan:\n${receipt.failed.join("\n")}`;
      }

      if (receipt.pending > 0) {
        message +=
          "\n\nSebagian receipt belum tersedia. Coba periksa kembali beberapa saat lagi.";
      }

      showMessage(message);
    } catch (error) {
      showMessage(
        error instanceof Error
          ? error.message
          : "Gagal mengirim push notification.",
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Text style={styles.backText}>‹</Text>
        </TouchableOpacity>

        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>Push Notification</Text>
          <Text style={styles.headerSubtitle}>
            Registrasi token dan uji notifikasi jarak jauh
          </Text>
        </View>
      </View>

      <View style={styles.hero}>
        <Text style={styles.heroIcon}>📲</Text>
        <Text style={styles.heroTitle}>PetCare+ Push Service</Text>
        <Text style={styles.heroDescription}>
          Daftarkan perangkat, lalu kirim notifikasi uji melalui Expo Push
          Service. Gunakan perangkat fisik untuk pengujian.
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>1. Registrasi Perangkat</Text>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Perangkat</Text>
          <Text style={styles.infoValue}>
            {Device.deviceName ?? "Tidak diketahui"}
          </Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Platform</Text>
          <Text style={styles.infoValue}>{Platform.OS}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Status token</Text>
          <Text style={[styles.infoValue, registered && styles.successText]}>
            {registered ? "Terdaftar" : "Belum terdaftar"}
          </Text>
        </View>

        <TouchableOpacity
          style={[styles.primaryButton, registering && styles.disabledButton]}
          onPress={handleRegisterToken}
          disabled={registering}
        >
          {registering ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.primaryButtonText}>Daftarkan Push Token</Text>
          )}
        </TouchableOpacity>

        {token !== "" && (
          <View style={styles.tokenBox}>
            <Text style={styles.tokenLabel}>Expo Push Token</Text>
            <Text selectable style={styles.tokenText}>
              {token}
            </Text>
          </View>
        )}
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>2. Uji Push Notification</Text>
        <Text style={styles.description}>
          Setelah token terdaftar, kirim pesan jarak jauh ke seluruh perangkat
          yang memiliki token pada akun ini.
        </Text>

        <Text style={styles.label}>Judul notifikasi</Text>
        <TextInput
          value={title}
          onChangeText={setTitle}
          style={styles.input}
          placeholder="Judul notifikasi"
          placeholderTextColor="#94A3B8"
        />

        <Text style={styles.label}>Isi pesan</Text>
        <TextInput
          value={body}
          onChangeText={setBody}
          style={[styles.input, styles.messageInput]}
          multiline
          textAlignVertical="top"
          placeholder="Isi notifikasi"
          placeholderTextColor="#94A3B8"
        />

        <Text style={styles.label}>Halaman saat notifikasi ditekan</Text>
        <View style={styles.targetWrap}>
          {targets.map((item) => (
            <TouchableOpacity
              key={item.value}
              onPress={() => setTarget(item.value)}
              style={[
                styles.targetChip,
                target === item.value && styles.targetChipActive,
              ]}
            >
              <Text
                style={[
                  styles.targetText,
                  target === item.value && styles.targetTextActive,
                ]}
              >
                {item.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity
          style={[styles.primaryButton, sending && styles.disabledButton]}
          onPress={handleSendTestPush}
          disabled={sending}
        >
          {sending ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.primaryButtonText}>Kirim Push Test</Text>
          )}
        </TouchableOpacity>

        <Text style={styles.hint}>
          Catatan: status berhasil berarti Expo menerima permintaan dan
          memberikan tiket pengiriman. Perangkat harus online, memiliki izin
          notifikasi, dan token masih valid agar pesan benar-benar diterima.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F3F6FC" },
  content: { padding: 20, paddingBottom: 45 },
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
  backText: { fontSize: 30, color: "#263F73", marginTop: -4 },
  headerTitle: { fontSize: 21, fontWeight: "800", color: "#1E293B" },
  headerSubtitle: { fontSize: 12, color: "#64748B", marginTop: 3 },
  hero: {
    backgroundColor: "#263F73",
    borderRadius: 22,
    padding: 24,
    marginBottom: 20,
  },
  heroIcon: { fontSize: 32, marginBottom: 12 },
  heroTitle: { fontSize: 22, fontWeight: "800", color: "#FFFFFF" },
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
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  infoLabel: { fontSize: 13, color: "#64748B" },
  infoValue: { fontSize: 13, fontWeight: "700", color: "#334155" },
  successText: { color: "#15803D" },
  primaryButton: {
    backgroundColor: "#263F73",
    padding: 16,
    borderRadius: 13,
    alignItems: "center",
    marginTop: 20,
  },
  primaryButtonText: { color: "#FFFFFF", fontSize: 14, fontWeight: "800" },
  disabledButton: { opacity: 0.6 },
  tokenBox: {
    backgroundColor: "#F1F5F9",
    padding: 14,
    borderRadius: 12,
    marginTop: 16,
  },
  tokenLabel: {
    fontSize: 11,
    color: "#64748B",
    fontWeight: "700",
    marginBottom: 7,
  },
  tokenText: { color: "#334155", fontSize: 11, lineHeight: 18 },
  description: {
    fontSize: 13,
    color: "#64748B",
    lineHeight: 20,
    marginBottom: 8,
  },
  label: {
    fontSize: 13,
    fontWeight: "700",
    color: "#334155",
    marginBottom: 8,
    marginTop: 14,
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
  messageInput: { minHeight: 88 },
  targetWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  targetChip: {
    borderWidth: 1,
    borderColor: "#DCE4F0",
    backgroundColor: "#F8FAFC",
    borderRadius: 20,
    paddingHorizontal: 13,
    paddingVertical: 9,
  },
  targetChipActive: { backgroundColor: "#263F73", borderColor: "#263F73" },
  targetText: { color: "#475569", fontSize: 12, fontWeight: "700" },
  targetTextActive: { color: "#FFFFFF" },
  hint: { fontSize: 11, lineHeight: 17, color: "#8994A5", marginTop: 14 },
});
