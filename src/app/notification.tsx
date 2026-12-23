import { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Alert,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { schedulePetReminder } from "../services/notificationService";

export default function NotificationScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleReminder = async () => {
    try {
      setLoading(true);

      await schedulePetReminder(
        "Pengingat PetCare+ 🐾",
        "Jangan lupa merawat hewan peliharaanmu hari ini!",
        10
      );

      Alert.alert(
        "Pengingat Berhasil Dibuat",
        "Notifikasi akan muncul dalam 10 detik. Pastikan izin notifikasi sudah aktif."
      );
    } catch (error) {
      Alert.alert(
        "Gagal Membuat Pengingat",
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan saat membuat pengingat."
      );
    } finally {
      setLoading(false);
    }
  };

  const handlePushNotification = () => {
    router.push("/notifications/push");
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* HEADER */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <Text style={styles.title}>Notification</Text>
          <Text style={styles.subtitle}>
            Jangan lewatkan jadwal perawatan hewan kesayanganmu.
          </Text>
        </View>

        <View style={styles.headerIcon}>
          <Ionicons
            name="notifications-outline"
            size={25}
            color="#263F73"
          />
        </View>
      </View>

      {/* LOCAL NOTIFICATION */}
      <View style={styles.card}>
        <View style={styles.iconContainer}>
          <Ionicons
            name="notifications-outline"
            size={34}
            color="#263F73"
          />
        </View>

        <Text style={styles.cardTitle}>Pengingat PetCare+</Text>

        <Text style={styles.cardDescription}>
          Pastikan kebutuhan hewan kesayanganmu selalu
          terpenuhi dengan pengingat perawatan yang tepat.
        </Text>

        <TouchableOpacity
          style={[styles.button, loading && styles.buttonDisabled]}
          onPress={handleReminder}
          disabled={loading}
          activeOpacity={0.8}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <>
              <Ionicons
                name="notifications"
                size={19}
                color="#FFFFFF"
              />
              <Text style={styles.buttonText}>
                Jadwalkan Pengingat
              </Text>
            </>
          )}
        </TouchableOpacity>

        <View style={styles.noteContainer}>
          <Ionicons
            name="information-circle-outline"
            size={17}
            color="#64748B"
          />
          <Text style={styles.note}>
            Pengingat uji coba akan muncul dalam 10 detik
            setelah berhasil dijadwalkan.
          </Text>
        </View>
      </View>

      {/* REMOTE PUSH NOTIFICATION */}
      <View style={styles.pushCard}>
        <View style={styles.pushHeader}>
          <View style={styles.pushIcon}>
            <Ionicons
              name="paper-plane-outline"
              size={27}
              color="#263F73"
            />
          </View>

          <View style={styles.pushBadge}>
            <Text style={styles.pushBadgeText}>REMOTE PUSH</Text>
          </View>
        </View>

        <Text style={styles.cardTitle}>
          Push Notification
        </Text>

        <Text style={styles.cardDescription}>
          Terima informasi dan pemberitahuan PetCare+
          secara langsung melalui perangkatmu, bahkan
          ketika aplikasi tidak sedang dibuka.
        </Text>

        <View style={styles.featureList}>
          <View style={styles.featureItem}>
            <Ionicons name="checkmark-circle" size={17} color="#36845B" />
            <Text style={styles.featureText}>
              Registrasi Expo Push Token
            </Text>
          </View>

          <View style={styles.featureItem}>
            <Ionicons name="checkmark-circle" size={17} color="#36845B" />
            <Text style={styles.featureText}>
              Pengiriman notifikasi jarak jauh
            </Text>
          </View>

          <View style={styles.featureItem}>
            <Ionicons name="checkmark-circle" size={17} color="#36845B" />
            <Text style={styles.featureText}>
              Pengarahan ke halaman aplikasi
            </Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.pushButton}
          onPress={handlePushNotification}
          activeOpacity={0.8}
        >
          <Ionicons
            name="paper-plane"
            size={18}
            color="#FFFFFF"
          />
          <Text style={styles.buttonText}>
            Daftarkan & Uji Push Notification
          </Text>
          <Ionicons
            name="arrow-forward"
            size={17}
            color="#FFFFFF"
          />
        </TouchableOpacity>

        <Text style={styles.pushNote}>
          Gunakan perangkat fisik untuk melakukan pengujian
          push notification.
        </Text>
      </View>

      {/* FOOTER */}
      <View style={styles.footer}>
        <Ionicons name="paw" size={16} color="#94A3B8" />
        <Text style={styles.footerText}>
          PetCare+ · Care for Every Paw
        </Text>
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
    padding: 24,
    paddingBottom: 110,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 28,
  },
  headerContent: {
    flex: 1,
    paddingRight: 12,
  },
  title: {
    fontSize: 27,
    fontWeight: "800",
    color: "#263F73",
  },
  subtitle: {
    fontSize: 13,
    color: "#7B8798",
    marginTop: 7,
    lineHeight: 20,
    maxWidth: 260,
  },
  headerIcon: {
    width: 46,
    height: 46,
    borderRadius: 15,
    backgroundColor: "#E7EDF8",
    alignItems: "center",
    justifyContent: "center",
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    padding: 24,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E5EAF2",
    elevation: 2,
    shadowColor: "#263F73",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    marginBottom: 20,
  },
  iconContainer: {
    width: 76,
    height: 76,
    borderRadius: 24,
    backgroundColor: "#EAF0FA",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },
  cardTitle: {
    fontSize: 21,
    fontWeight: "800",
    color: "#263F73",
    marginBottom: 10,
  },
  cardDescription: {
    fontSize: 13,
    color: "#7B8798",
    textAlign: "center",
    lineHeight: 21,
    marginBottom: 22,
  },
  button: {
    width: "100%",
    backgroundColor: "#263F73",
    paddingVertical: 17,
    paddingHorizontal: 14,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 10,
  },
  buttonDisabled: {
    opacity: 0.65,
  },
  buttonText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 14,
  },
  noteContainer: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 7,
    marginTop: 18,
    paddingHorizontal: 4,
  },
  note: {
    flex: 1,
    fontSize: 11,
    color: "#8994A5",
    lineHeight: 17,
    textAlign: "center",
  },
  pushCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    padding: 22,
    borderWidth: 1,
    borderColor: "#DCE5F3",
    marginBottom: 28,
    elevation: 2,
    shadowColor: "#263F73",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
  },
  pushHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 18,
  },
  pushIcon: {
    width: 58,
    height: 58,
    borderRadius: 18,
    backgroundColor: "#EAF0FA",
    alignItems: "center",
    justifyContent: "center",
  },
  pushBadge: {
    backgroundColor: "#E8EEF9",
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 20,
  },
  pushBadgeText: {
    color: "#263F73",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.6,
  },
  featureList: {
    gap: 12,
    marginBottom: 22,
  },
  featureItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
  },
  featureText: {
    fontSize: 12,
    color: "#526078",
    flex: 1,
  },
  pushButton: {
    backgroundColor: "#263F73",
    paddingVertical: 16,
    paddingHorizontal: 12,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 9,
  },
  pushNote: {
    color: "#8994A5",
    fontSize: 11,
    lineHeight: 17,
    textAlign: "center",
    marginTop: 13,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: "#263F73",
    marginBottom: 14,
  },
  infoCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E5EAF2",
  },
  infoIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: "#EAF0FA",
    alignItems: "center",
    justifyContent: "center",
  },
  infoContent: {
    flex: 1,
    marginLeft: 14,
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#263F73",
  },
  infoDescription: {
    fontSize: 12,
    color: "#8994A5",
    marginTop: 5,
    lineHeight: 18,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 7,
    marginTop: 20,
  },
  footerText: {
    fontSize: 11,
    color: "#94A3B8",
    fontWeight: "600",
  },
});
