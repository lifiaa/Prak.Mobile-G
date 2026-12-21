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
import { schedulePetReminder } from "../services/notificationService";

export default function NotificationScreen() {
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

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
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

      {/* Main Reminder Card */}
      <View style={styles.card}>
        <View style={styles.iconContainer}>
          <Ionicons
            name="notifications-outline"
            size={34}
            color="#263F73"
          />
        </View>

        <Text style={styles.cardTitle}>
          Pengingat PetCare+
        </Text>

        <Text style={styles.cardDescription}>
          Pastikan kebutuhan hewan kesayanganmu selalu
          terpenuhi dengan pengingat perawatan yang tepat.
        </Text>

        <TouchableOpacity
          style={[
            styles.button,
            loading && styles.buttonDisabled,
          ]}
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

      {/* Reminder Information */}
      <Text style={styles.sectionTitle}>
        Manfaat Pengingat
      </Text>

      <View style={styles.infoCard}>
        <View style={styles.infoIcon}>
          <Ionicons
            name="restaurant-outline"
            size={23}
            color="#263F73"
          />
        </View>

        <View style={styles.infoContent}>
          <Text style={styles.infoTitle}>Jadwal Makan</Text>
          <Text style={styles.infoDescription}>
            Ingatkan waktu makan hewan peliharaanmu.
          </Text>
        </View>
      </View>

      <View style={styles.infoCard}>
        <View style={styles.infoIcon}>
          <Ionicons
            name="medical-outline"
            size={23}
            color="#263F73"
          />
        </View>

        <View style={styles.infoContent}>
          <Text style={styles.infoTitle}>Vaksinasi</Text>
          <Text style={styles.infoDescription}>
            Jangan sampai melewatkan jadwal vaksin.
          </Text>
        </View>
      </View>

      <View style={styles.infoCard}>
        <View style={styles.infoIcon}>
          <Ionicons
            name="cut-outline"
            size={23}
            color="#263F73"
          />
        </View>

        <View style={styles.infoContent}>
          <Text style={styles.infoTitle}>Grooming</Text>
          <Text style={styles.infoDescription}>
            Jaga kebersihan dan kesehatan hewanmu.
          </Text>
        </View>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <Ionicons
          name="paw"
          size={16}
          color="#94A3B8"
        />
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
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    marginBottom: 28,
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
    marginBottom: 24,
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
