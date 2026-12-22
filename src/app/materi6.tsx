import { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  StatusBar,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";

import { useTheme } from "../context/ThemeContext";
import { themeColors } from "../styles";

type ModuleTopic = {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  icon: keyof typeof Ionicons.glyphMap;
  materials: string[];
  description: string;
  route?: string;
};

const moduleTopics: ModuleTopic[] = [
  {
    id: "basic",
    number: "01",
    title: "Dasar-Dasar Notifikasi",
    subtitle: "Memahami konsep notification",
    icon: "notifications-outline",
    description:
      "Mempelajari konsep notifikasi dan perbedaan Local Notification dengan Remote Push Notification.",
    materials: [
      "1.1 Local Notification vs Remote Push Notification",
      "1.2 Siklus Hidup Push dan Komunikasi Tiga Arah",
      "Push Token sebagai identitas perangkat",
      "Permission dan Notification Channel",
    ],
  },
  {
    id: "local",
    number: "02",
    title: "Notifikasi Lokal & Terjadwal",
    subtitle: "Local Notification",
    icon: "alarm-outline",
    description:
      "Membuat notifikasi langsung maupun terjadwal menggunakan expo-notifications.",
    materials: [
      "2.1 Penanganan Notifikasi di Foreground",
      "2.2 Pemicu Notifikasi Instan dan Tertunda",
      "2.3 Membatalkan Notifikasi Terjadwal",
      "Menyimpan dan menggunakan Notification ID",
    ],
    route: "/notifications/local",
  },
  {
    id: "push",
    number: "03",
    title: "Push Notification Jarak Jauh",
    subtitle: "Expo Push Service & Firebase",
    icon: "cloud-upload-outline",
    description:
      "Mengirim notifikasi dari server menuju perangkat melalui Expo Push Service.",
    materials: [
      "3.1 Pengaturan Firebase Cloud Messaging (FCM)",
      "3.2 Validasi Perangkat dan Android Notification Channel",
      "3.3 Permission dan Registrasi Expo Push Token",
      "3.4 Membuat Layar Token Push",
      "3.5 Pengiriman Payload HTTP dari Backend",
    ],
    route: "/notifications/push",
  },
  {
    id: "lifecycle",
    number: "04",
    title: "Lifecycle & Routing Notifikasi",
    subtitle: "Notification Response & Deep Linking",
    icon: "git-branch-outline",
    description:
      "Menangani notifikasi berdasarkan kondisi aplikasi dan mengarahkan pengguna ke halaman yang sesuai.",
    materials: [
      "4.1 Foreground, Background, dan Cold Start",
      "4.2 Menangani Interaksi Pengguna",
      "Membaca Notification Response",
      "Mengambil Payload Data",
      "Menggunakan Router untuk navigasi",
    ],
  },
  {
    id: "codelab",
    number: "05",
    title: "Codelab & Live Modification",
    subtitle: "Latihan persiapan demo",
    icon: "code-slash-outline",
    description:
      "Latihan implementasi dan modifikasi kode berdasarkan materi Modul 6.",
    materials: [
      "Codelab 1: Notifikasi Lokal Terjadwal",
      "Codelab 2: Membatalkan Notifikasi Tertentu",
      "Codelab 3: Routing Berdasarkan Payload",
      "Latihan mengubah judul dan isi notifikasi",
      "Latihan mengubah waktu trigger",
      "Latihan mengubah notification data",
    ],
  },
];

export default function Module6QuickAccess() {
  const router = useRouter();
  const { darkMode } = useTheme();
  const theme = darkMode ? themeColors.dark : themeColors.light;

  const [expandedTopic, setExpandedTopic] = useState<string | null>(
    null
  );

  const toggleTopic = (id: string) => {
    setExpandedTopic((current) => (current === id ? null : id));
  };

  return (
    <SafeAreaView
      style={[
        styles.container,
        { backgroundColor: theme.background },
      ]}
      edges={["top"]}
    >
      <StatusBar
        barStyle={darkMode ? "light-content" : "dark-content"}
        backgroundColor={theme.background}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {/* HEADER */}
        <Pressable
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <Ionicons
            name="arrow-back"
            size={22}
            color={theme.text}
          />
          <Text style={{ color: theme.text, fontWeight: "600" }}>
            Kembali
          </Text>
        </Pressable>

        {/* TITLE */}
        <View style={styles.header}>
          <View
            style={[
              styles.headerIcon,
              {
                backgroundColor: darkMode ? "#24364B" : "#E2E8F0",
              },
            ]}
          >
            <Ionicons
              name="notifications"
              size={32}
              color={theme.accent}
            />
          </View>

          <Text style={[styles.eyebrow, { color: theme.accent }]}>
            PETCARE+ / MODULE 06
          </Text>

          <Text style={[styles.title, { color: theme.text }]}>
            Push Notification
          </Text>

          <Text
            style={[
              styles.description,
              { color: theme.subtitle },
            ]}
          >
            Pelajari materi, pahami implementasi, dan persiapkan
            dirimu untuk demo Modul 6.
          </Text>
        </View>

        {/* SUMMARY */}
        <View
          style={[
            styles.summaryCard,
            {
              backgroundColor: theme.card,
              borderColor: theme.border,
            },
          ]}
        >
          <View style={styles.summaryItem}>
            <Text style={[styles.summaryNumber, { color: theme.text }]}>
              04
            </Text>
            <Text style={[styles.summaryLabel, { color: theme.subtitle }]}>
              Materi Utama
            </Text>
          </View>

          <View
            style={[styles.summaryDivider, { backgroundColor: theme.border }]}
          />

          <View style={styles.summaryItem}>
            <Text style={[styles.summaryNumber, { color: theme.text }]}>
              03
            </Text>
            <Text style={[styles.summaryLabel, { color: theme.subtitle }]}>
              Codelab
            </Text>
          </View>

          <View
            style={[styles.summaryDivider, { backgroundColor: theme.border }]}
          />

          <View style={styles.summaryItem}>
            <Text style={[styles.summaryNumber, { color: theme.text }]}>
              05
            </Text>
            <Text style={[styles.summaryLabel, { color: theme.subtitle }]}>
              Quick Access
            </Text>
          </View>
        </View>

        {/* TOPIC LIST */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>
              Materi Modul 6
            </Text>
            <Text style={[styles.sectionSubtitle, { color: theme.subtitle }]}>
              Pilih topik untuk melihat subbab
            </Text>
          </View>

          <Ionicons
            name="grid-outline"
            size={23}
            color={theme.accent}
          />
        </View>

        <View style={styles.topicList}>
          {moduleTopics.map((topic) => {
            const isExpanded = expandedTopic === topic.id;

            return (
              <View
                key={topic.id}
                style={[
                  styles.topicCard,
                  {
                    backgroundColor: theme.card,
                    borderColor: isExpanded
                      ? theme.accent
                      : theme.border,
                  },
                ]}
              >
                <Pressable
                  onPress={() => toggleTopic(topic.id)}
                  style={({ pressed }) => [
                    styles.topicButton,
                    { opacity: pressed ? 0.75 : 1 },
                  ]}
                >
                  <View
                    style={[
                      styles.topicIcon,
                      {
                        backgroundColor: darkMode
                          ? "#24364B"
                          : "#E2E8F0",
                      },
                    ]}
                  >
                    <Ionicons
                      name={topic.icon}
                      size={24}
                      color={theme.accent}
                    />
                  </View>

                  <View style={styles.topicInfo}>
                    <Text
                      style={[
                        styles.topicNumber,
                        { color: theme.accent },
                      ]}
                    >
                      TOPIK {topic.number}
                    </Text>

                    <Text
                      style={[
                        styles.topicTitle,
                        { color: theme.text },
                      ]}
                    >
                      {topic.title}
                    </Text>

                    <Text
                      style={[
                        styles.topicSubtitle,
                        { color: theme.subtitle },
                      ]}
                    >
                      {topic.subtitle}
                    </Text>
                  </View>

                  <Ionicons
                    name={
                      isExpanded
                        ? "chevron-up"
                        : "chevron-down"
                    }
                    size={21}
                    color={theme.subtitle}
                  />
                </Pressable>

                {isExpanded && (
                  <View
                    style={[
                      styles.expandedContent,
                      { borderTopColor: theme.border },
                    ]}
                  >
                    <Text
                      style={[
                        styles.topicDescription,
                        { color: theme.subtitle },
                      ]}
                    >
                      {topic.description}
                    </Text>

                    <Text
                      style={[
                        styles.subtopicHeading,
                        { color: theme.text },
                      ]}
                    >
                      Subbab Materi
                    </Text>

                    {topic.materials.map((material, index) => (
                      <View
                        key={`${topic.id}-${index}`}
                        style={styles.materialRow}
                      >
                        <Ionicons
                          name="checkmark-circle-outline"
                          size={17}
                          color={theme.accent}
                        />
                        <Text
                          style={[
                            styles.materialText,
                            { color: theme.text },
                          ]}
                        >
                          {material}
                        </Text>
                      </View>
                    ))}

                    {topic.route && (
                      <Pressable
                        onPress={() => router.push(topic.route as any)}
                        style={[
                          styles.openButton,
                          { backgroundColor: theme.button },
                        ]}
                      >
                        <Text
                          style={[
                            styles.openButtonText,
                            { color: theme.buttonText },
                          ]}
                        >
                          Buka Praktik
                        </Text>
                        <Ionicons
                          name="arrow-forward"
                          size={17}
                          color={theme.buttonText}
                        />
                      </Pressable>
                    )}
                  </View>
                )}
              </View>
            );
          })}
        </View>

        {/* FOOTER */}
        <View style={styles.footer}>
          <Ionicons
            name="paw"
            size={18}
            color={theme.accent}
          />
          <Text style={[styles.footerText, { color: theme.subtitle }]}>
            PETCARE+ / MODULE 06 / PUSH NOTIFICATION
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  backButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 24,
  },
  header: {
    alignItems: "center",
    marginBottom: 24,
  },
  headerIcon: {
    width: 72,
    height: 72,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  eyebrow: {
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 2,
    marginBottom: 8,
  },
  title: {
    fontSize: 27,
    fontWeight: "800",
    textAlign: "center",
  },
  description: {
    fontSize: 13,
    lineHeight: 21,
    textAlign: "center",
    marginTop: 9,
    maxWidth: 310,
  },
  summaryCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    borderWidth: 1,
    borderRadius: 18,
    paddingVertical: 18,
    marginBottom: 30,
  },
  summaryItem: {
    alignItems: "center",
    flex: 1,
  },
  summaryNumber: {
    fontSize: 22,
    fontWeight: "800",
  },
  summaryLabel: {
    fontSize: 10,
    marginTop: 4,
  },
  summaryDivider: {
    width: 1,
    height: 32,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: "800",
  },
  sectionSubtitle: {
    fontSize: 12,
    marginTop: 4,
  },
  topicList: {
    gap: 12,
  },
  topicCard: {
    borderRadius: 17,
    borderWidth: 1,
    overflow: "hidden",
  },
  topicButton: {
    flexDirection: "row",
    alignItems: "center",
    padding: 15,
    gap: 12,
  },
  topicIcon: {
    width: 48,
    height: 48,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  topicInfo: {
    flex: 1,
  },
  topicNumber: {
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1,
    marginBottom: 4,
  },
  topicTitle: {
    fontSize: 14,
    fontWeight: "700",
  },
  topicSubtitle: {
    fontSize: 11,
    marginTop: 4,
  },
  expandedContent: {
    borderTopWidth: 1,
    padding: 15,
  },
  topicDescription: {
    fontSize: 12,
    lineHeight: 19,
    marginBottom: 16,
  },
  subtopicHeading: {
    fontSize: 13,
    fontWeight: "800",
    marginBottom: 12,
  },
  materialRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 9,
    marginBottom: 11,
  },
  materialText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 18,
  },
  openButton: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    padding: 13,
    borderRadius: 11,
    gap: 8,
    marginTop: 12,
  },
  openButtonText: {
    fontSize: 12,
    fontWeight: "700",
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 30,
  },
  footerText: {
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1,
  },
});
