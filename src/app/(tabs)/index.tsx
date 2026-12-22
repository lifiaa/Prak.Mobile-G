import { useCallback, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StatusBar,
  Switch,
  Image,
} from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { StyleSheet } from "react-native";
import { themeColors } from "../../styles";
import { useTheme } from "../../context/ThemeContext";
import { usePets } from "../../context/PetContext";
import { useAuth } from "../../context/AuthContext";
import { supabase } from "../../lib/supabase";
import { SafeAreaView } from "react-native-safe-area-context";

type CareTask = {
  id: string;
  title: string;
  description: string;
  category: string;
  icon: keyof typeof Ionicons.glyphMap;
};

type Appointment = {
  id: string;
  petId: string;
  title: string;
  date: string;
  time: string;
  location: string;
};

const careTasks: CareTask[] = [
  {
    id: "feeding",
    title: "Jadwal Makan",
    description: "Pastikan makanan dan air minum tersedia sesuai rutinitas.",
    category: "RUTINITAS HARIAN",
    icon: "restaurant-outline",
  },
  {
    id: "health",
    title: "Pemeriksaan Kesehatan",
    description: "Perhatikan nafsu makan, aktivitas, dan kondisi tubuh.",
    category: "PEMANTAUAN KESEHATAN",
    icon: "heart-outline",
  },
  {
    id: "cleanliness",
    title: "Kebersihan Hewan",
    description: "Periksa kebersihan bulu, telinga, dan tempat tinggal.",
    category: "KEBERSIHAN",
    icon: "water-outline",
  },
];


const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    minHeight: 76,
  },
  brand: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  logo: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  brandName: {
    fontSize: 21,
    fontWeight: "900",
    letterSpacing: -0.7,
  },
  themeControl: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    paddingLeft: 9,
    paddingRight: 2,
    borderRadius: 20,
  },
  greeting: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
    marginBottom: 22,
  },
  greetingTitle: {
    fontSize: 25,
    lineHeight: 32,
    fontWeight: "800",
    letterSpacing: -0.7,
  },
  greetingSubtitle: {
    fontSize: 13,
    lineHeight: 20,
    marginTop: 6,
  },
  hero: {
    paddingHorizontal: 20,
    paddingVertical: 22,
    borderRadius: 24,
    marginBottom: 20,
    minHeight: 126,
    justifyContent: "center",
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  eyebrow: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.6,
  },
  description: {
    fontSize: 13,
    lineHeight: 19,
    marginTop: 7,
  },
  dashboard: {
    paddingHorizontal: 18,
    fontWeight: "900",
    // borderRadius: 22,
    // marginBottom: 16,
    // shadowColor: "#000000",
    // shadowOffset: { width: 0, height: 5 },
    // shadowOpacity: 0.08,
    // shadowRadius: 0,
    elevation: 4,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    // marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: "800",
    letterSpacing: -0.4,
  },
  statsRow: {
    flexDirection: "row",
    gap: 10,
  },
  statCard: {
    flex: 1,
    minHeight: 116,
    borderRadius: 17,
    padding: 14,
    justifyContent: "center",
  },
  statNumber: {
    fontSize: 25,
    fontWeight: "900",
    marginTop: 9,
    letterSpacing: -0.6,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: "600",
    marginTop: 3,
  },
  insight: {
    padding: 18,
    borderRadius: 22,
    marginBottom: 10,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  insightHeader: {
    flexDirection: "row",
    alignItems: "center",
  },
  insightTitle: {
    fontSize: 16,
    fontWeight: "800",
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 5,
    marginRight: 6,
  },
  section: {
    marginTop: 28,
  },
  upcomingCard: {
    borderRadius: 20,
    overflow: "hidden",
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  quickAccessHeading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  quickAccessDescription: {
    fontSize: 12,
    lineHeight: 18,
    marginTop: 5,
  },
  quickAccessBadge: {
    width: 46,
    height: 46,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 12,
  },
  quickAccessGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 12,
  },
  quickAccessCard: {
    width: "48.2%",
    minHeight: 142,
    borderRadius: 20,
    padding: 14,
    justifyContent: "space-between",
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },
  quickAccessCardTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 15,
  },
  quickAccessIcon: {
    width: 46,
    height: 46,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  quickAccessTitle: {
    fontSize: 14,
    fontWeight: "800",
    marginBottom: 5,
  },
  quickAccessSubtitle: {
    fontSize: 11,
    lineHeight: 16,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 28,
    paddingTop: 16,
  },
  footerText: {
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1,
  },
  systemStatus: {
    flexDirection: "row",
    alignItems: "center",
  },
});

const formatDate = (dateString: string) => {
  const [year, month, day] = dateString.split("-").map(Number);
  const date = new Date(year, month - 1, day);

  return date.toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

export default function Home() {
  const router = useRouter();
  const { darkMode, toggleTheme } = useTheme();
  const theme = darkMode ? themeColors.dark : themeColors.light;
  const { pets } = usePets();

  const { user } = useAuth();

  const userName =
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    user?.email?.split("@")[0] ||
    "Pengguna";

  const [upcomingAppointments, setUpcomingAppointments] = useState<Appointment[]>([]);
  const [appointmentsLoading, setAppointmentsLoading] = useState(true);

  const [TaskSelesai, setTaskSelesai] = useState<
    Record<string, boolean>
  >({});

  const completedCount = careTasks.filter(
    (task) => TaskSelesai[task.id]
  ).length;

  const totalTasks = careTasks.length;

  const progress = totalTasks
    ? Math.round((completedCount / totalTasks) * 100)
    : 0;

  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      const fetchUpcomingAppointments = async () => {
        try {
          setAppointmentsLoading(true);

          const now = new Date();
          const today = [
            now.getFullYear(),
            String(now.getMonth() + 1).padStart(2, "0"),
            String(now.getDate()).padStart(2, "0"),
          ].join("-");

          const { data, error } = await supabase
            .from("care_schedules")
            .select(
              "id, pet_id, title, schedule_date, schedule_time, location, status"
            )
            .gte("schedule_date", today)
            .order("schedule_date", { ascending: true })
            .order("schedule_time", { ascending: true });

          if (error) throw error;

          const petIds = new Set(pets.map((pet) => pet.id));

          const mappedAppointments: Appointment[] = (data ?? [])
            .filter(
              (item) =>
                item.status !== "completed" &&
                item.status !== "cancelled" &&
                petIds.has(item.pet_id)
            )
            .map((item) => ({
              id: item.id,
              petId: item.pet_id,
              title: item.title,
              date: item.schedule_date,
              time: item.schedule_time
                ? String(item.schedule_time).slice(0, 5)
                : "—",
              location: item.location || "Lokasi belum ditentukan",
            }));

          if (isActive) {
            setUpcomingAppointments(mappedAppointments);
          }
        } catch (error) {
          console.error("Gagal mengambil jadwal perawatan:", error);

          if (isActive) {
            setUpcomingAppointments([]);
          }
        } finally {
          if (isActive) {
            setAppointmentsLoading(false);
          }
        }
      };

      fetchUpcomingAppointments();

      return () => {
        isActive = false;
      };
    }, [pets])
  );

  const quickActions = [
    {
      title: "Notification",
      subtitle: "Atur pengingat perawatan hewan",
      icon: "notifications-outline" as const,
      onPress: () => router.push("/notification"),
    },
    {
      title: "Materi Modul 6",
      subtitle: "Materi Modul 6 yang akan diimplementasikan",
      icon: "book-outline" as const,
      onPress: () => router.push("/materi6"),
    },
    {
      title: "New",
      subtitle: "Fitur baru live coding",
      icon: "flower-outline" as const,
      onPress: () => router.push("/new"),
    },
    {
      title: "Telephony",
      subtitle: "Hubungi dokter hewan",
      icon: "call-outline" as const,
      onPress: () => router.push("/telephony"),
    },
    {
      title: "Pet Location",
      subtitle: "Lihat lokasi perangkat saat ini",
      icon: "location-outline" as const,
      onPress: () => router.push("/location"),
    },
    {
      title: "Pet Explorer",
      subtitle: "Jelajahi berbagai jenis hewan",
      icon: "search-outline" as const,
      onPress: () => router.push("/pet-explorer"),
    },
    {
      title: "App Lifecycle",
      subtitle: "Pantau status aplikasi",
      icon: "phone-portrait-outline" as const,
      onPress: () => router.push("/lifecycle"),
    },
  ];

  return (
    <SafeAreaView
      edges={["top"]}
      style={{
        flex: 1,
        backgroundColor: theme.background,
      }}
    >
      <View
        style={[
          styles.container,
          { backgroundColor: theme.background },
        ]}
      >
        <StatusBar
          barStyle={darkMode ? "light-content" : "dark-content"}
          backgroundColor={theme.background}
        />

        {/* HEADER */}
        <View
          style={[
            styles.header,
            {
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              paddingHorizontal: 20,
              paddingVertical: 12,
              backgroundColor: theme.background,
              borderBottomWidth:0,
              zIndex: 10,
            },
          ]}
        >
          <View style={styles.brand}>
            <View
              style={[
                styles.logo,
                {
                  backgroundColor: darkMode ? "#C0CAD6" : "#263B55",
                },
              ]}
            >
              <Ionicons
                name="paw"
                size={25}
                color={darkMode ? "#101827" : "#FFFFFF"}
              />
            </View>

            <Text style={styles.brandName}>
              <Text style={{ color: theme.text }}>Pet</Text>
              <Text style={{ color: theme.secondary }}>Care+</Text>
            </Text>
          </View>

          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 12,
            }}
          >
            <View style={styles.themeControl}>
              <Ionicons
                name={darkMode ? "moon" : "sunny-outline"}
                size={19}
                color={theme.text}
              />
              <Switch
                value={darkMode}
                onValueChange={toggleTheme}
                trackColor={{
                  false: "#CBD5E1",
                  true: "#64748B",
                }}
                thumbColor={darkMode ? "#F1F5F9" : "#FFFFFF"}
              />
            </View>

            <Pressable
              onPress={() => router.push("/profile")}
              style={({ pressed }) => ({
                width: 42,
                height: 42,
                borderRadius: 21,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: darkMode ? "#24364B" : "#E8EDF3",
                opacity: pressed ? 0.7 : 1,
              })}
            >
              <Ionicons
                name="person-outline"
                size={23}
                color={theme.accent}
              />
            </Pressable>
          </View>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            paddingHorizontal: 18,
            paddingTop: 18,
            paddingBottom: 40,
          }}
        >
          {/* HERO */}
          {/* DASHBOARD DAN STATISTIK */}
          <View
            style={[
              styles.dashboard,
              {
                // backgroundColor: theme.card,
              },
            ]}
          >
            <View style={styles.sectionHeader}>
              <View>
                <Text
                  style={[
                    styles.sectionTitle,
                    { color: theme.text },
                  ]}
                >
                  Selamat Datang, {userName}
                </Text>
              </View>

              <Ionicons
                name="cloud-outline"
                size={27}
                color={theme.accent}
              />
            </View>
          </View>


          {/* CARE INSIGHT */}
          <View
            style={{
              backgroundColor: theme.card,
              borderRadius: 22,
              padding: 20,
              marginTop: 20,
              marginBottom: 12,
              borderWidth: 1,
              borderColor: theme.border,
            }}
          >
            {/* HEADER */}
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 22,
              }}
            >
              <View style={{ flexDirection: "row", alignItems: "center", flex: 1 }}>
                <View
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 14,
                    backgroundColor: theme.field,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Ionicons
                    name="shield-checkmark-outline"
                    size={23}
                    color={theme.accent}
                  />
                </View>

                <View style={{ marginLeft: 12 }}>
                  <Text
                    style={{
                      color: theme.text,
                      fontSize: 17,
                      fontWeight: "800",
                    }}
                  >
                    Care Insight
                  </Text>
                  <Text
                    style={{
                      color: theme.subtitle,
                      fontSize: 12,
                      marginTop: 3,
                    }}
                  >
                    Ringkasan perawatan harian
                  </Text>
                </View>
              </View>

              <View
                style={{
                  backgroundColor:
                    completedCount === totalTasks
                      ? "#DCFCE7"
                      : "#FEF3C7",
                  paddingHorizontal: 11,
                  paddingVertical: 7,
                  borderRadius: 20,
                }}
              >
                <Text
                  style={{
                    color:
                      completedCount === totalTasks
                        ? "#15803D"
                        : "#B45309",
                    fontSize: 10,
                    fontWeight: "800",
                  }}
                >
                  {completedCount === totalTasks
                    ? "SELESAI"
                    : `${totalTasks - completedCount} TERSISA`}
                </Text>
              </View>
            </View>

            {/* PROGRESS */}
            <View style={{ marginBottom: 22 }}>
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 9,
                }}
              >
                <Text
                  style={{
                    color: theme.text,
                    fontSize: 14,
                    fontWeight: "700",
                  }}
                >
                  Rencana perawatan hari ini
                </Text>

                <Text
                  style={{
                    color: theme.accent,
                    fontSize: 12,
                    fontWeight: "800",
                  }}
                >
                  {totalTasks > 0
                    ? Math.round((completedCount / totalTasks) * 100)
                    : 0}%
                </Text>
              </View>

              <View
                style={{
                  height: 7,
                  backgroundColor: theme.field,
                  borderRadius: 10,
                  overflow: "hidden",
                }}
              >
                <View
                  style={{
                    width: `${
                      totalTasks > 0
                        ? (completedCount / totalTasks) * 100
                        : 0
                    }%`,
                    height: 7,
                    backgroundColor: "#22C55E",
                    borderRadius: 10,
                  }}
                />
              </View>

              <Text
                style={{
                  color: theme.subtitle,
                  fontSize: 11,
                  marginTop: 8,
                }}
              >
                Centang tugas setelah selesai dilakukan.
              </Text>
            </View>

            {/* TASK LIST */}
            <View style={{ gap: 10 }}>
              {careTasks.map((task) => {
                const isCompleted = Boolean(TaskSelesai[task.id]);

                return (
                  <Pressable
                    key={task.id}
                    onPress={() =>
                      setTaskSelesai((previous) => ({
                        ...previous,
                        [task.id]: !previous[task.id],
                      }))
                    }
                    style={({ pressed }) => ({
                      flexDirection: "row",
                      alignItems: "center",
                      padding: 14,
                      borderRadius: 16,
                      backgroundColor: isCompleted
                        ? darkMode
                          ? "#19352D"
                          : "#F0FDF4"
                        : theme.field,
                      opacity: pressed ? 0.75 : 1,
                      borderWidth: 1,
                      borderColor: isCompleted
                        ? "#86EFAC"
                        : theme.border,
                    })}
                  >
                    {/* ICON */}
                    <View
                      style={{
                        width: 45,
                        height: 45,
                        borderRadius: 14,
                        backgroundColor: isCompleted
                          ? darkMode
                            ? "#24543F"
                            : "#DCFCE7"
                          : theme.card,
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Ionicons
                        name={task.icon}
                        size={22}
                        color={isCompleted ? "#16A34A" : theme.accent}
                      />
                    </View>

                    {/* CONTENT */}
                    <View style={{ flex: 1, marginLeft: 13, marginRight: 10 }}>
                      <Text
                        style={{
                          color: theme.text,
                          fontSize: 14,
                          fontWeight: "700",
                          textDecorationLine: isCompleted
                            ? "line-through"
                            : "none",
                        }}
                      >
                        {task.title}
                      </Text>

                      <Text
                        style={{
                          color: theme.subtitle,
                          fontSize: 11,
                          lineHeight: 17,
                          marginTop: 4,
                        }}
                      >
                        {task.description}
                      </Text>

                      <Text
                        style={{
                          color: isCompleted ? "#16A34A" : theme.accent,
                          fontSize: 10,
                          fontWeight: "800",
                          marginTop: 7,
                          letterSpacing: 0.4,
                        }}
                      >
                        {isCompleted ? "✓ SELESAI" : task.category}
                      </Text>
                    </View>

                    {/* CHECKBOX */}
                    <Ionicons
                      name={
                        isCompleted
                          ? "checkmark-circle"
                          : "ellipse-outline"
                      }
                      size={25}
                      color={isCompleted ? "#22C55E" : theme.secondary}
                    />
                  </Pressable>
                );
              })}
            </View>

            {/* FOOTER */}
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
                marginTop: 18,
                paddingTop: 14,
                borderTopWidth: 1,
                borderTopColor: theme.border,
              }}
            >
              <Text
                style={{
                  color: theme.subtitle,
                  fontSize: 11,
                }}
              >
                Progress perawatan
              </Text>

              <Text
                style={{
                  color: theme.text,
                  fontSize: 12,
                  fontWeight: "800",
                }}
              >
                {completedCount} dari {totalTasks} selesai
              </Text>
            </View>
          </View>


          {/* TANYA AI */}
          <View style={{ marginTop: 28, marginBottom: 10 }}>
            <Text
              style={[
                styles.eyebrow,
                { color: theme.subtitle },
              ]}
            >
              ASISTEN PETCARE
            </Text>

            <Text
              style={[
                styles.sectionTitle,
                {
                  color: theme.text,
                  marginTop: 4,
                },
              ]}
            >
              Pet Encyclopedia
            </Text>
          </View>

          <Pressable
            onPress={() => router.push("/petCareAI")}
            style={({ pressed }) => [
              {
                flexDirection: "row",
                alignItems: "center",
                backgroundColor: theme.card,
                            borderRadius: 18,
                padding: 16,
                marginBottom: 28,
                opacity: pressed ? 0.75 : 1,
              },
            ]}
          >
            <View
              style={{
                width: 54,
                height: 54,
                borderRadius: 16,
                backgroundColor: darkMode
                  ? "#24364B"
                  : "#E2E8F0",
                alignItems: "center",
                justifyContent: "center",
                marginRight: 14,
              }}
            >
              <Ionicons
                name="sparkles-outline"
                size={27}
                color={theme.accent}
              />
            </View>

            <View style={{ flex: 1 }}>
              <Text
                style={{
                  color: theme.text,
                  fontSize: 15,
                  fontWeight: "800",
                }}
              >
                Tanya AI
              </Text>

              <Text
                style={{
                  color: theme.subtitle,
                  fontSize: 12,
                  lineHeight: 18,
                  marginTop: 5,
                }}
              >
                Dapatkan informasi dan saran seputar kesehatan,
                perawatan, serta kebutuhan hewan kesayanganmu.
              </Text>
            </View>

            <Ionicons
              name="chevron-forward"
              size={21}
              color={theme.secondary}
            />
          </Pressable>

          {/* PERAWATAN TERDEKAT */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View>
                <Text
                  style={[
                    styles.eyebrow,
                    { color: theme.subtitle },
                  ]}
                >
                  AKTIVITAS MENDATANG
                </Text>

                <Text
                  style={[
                    styles.sectionTitle,
                    { color: theme.text },
                  ]}
                >
                  Perawatan Terdekat
                </Text>
              </View>

              <Ionicons
                name="calendar-outline"
                size={25}
                color={theme.accent}
              />
            </View>

            {upcomingAppointments.length === 0 ? (
              <View
                style={[
                  styles.upcomingCard,
                  {
                    backgroundColor: theme.card,
                    padding: 18,
                  },
                ]}
              >
                <Ionicons
                  name="calendar-clear-outline"
                  size={28}
                  color={theme.secondary}
                />

                <Text
                  style={{
                    color: theme.text,
                    fontSize: 15,
                    fontWeight: "700",
                    marginTop: 10,
                  }}
                >
                  {appointmentsLoading
                    ? "Memuat jadwal perawatan..."
                    : "Belum ada jadwal perawatan"}
                </Text>

                <Text
                  style={{
                    color: theme.subtitle,
                    fontSize: 13,
                    marginTop: 5,
                  }}
                >
                  {appointmentsLoading
                    ? "Mengambil data dari akun PetCare+."
                    : ""}
                </Text>
              </View>
            ) : (
              upcomingAppointments.map((appointment) => {
                const pet = pets.find(
                  (item) => item.id === appointment.petId
                );

                if (!pet) return null;

                const isGrooming = appointment.title
                  .toLowerCase()
                  .includes("grooming");

                return (
                  <View
                    key={appointment.id}
                    style={[
                      styles.upcomingCard,
                      {
                        backgroundColor: theme.card,
                        padding: 16,
                        marginBottom: 12,
                        flexDirection: "row",
                        alignItems: "center",
                      },
                    ]}
                  >
                    {pet.image ? (
                      <Image
                        source={pet.image}
                        resizeMode="cover"
                        style={{
                          width: 64,
                          height: 64,
                          borderRadius: 15,
                          marginRight: 16,
                        }}
                      />
                    ) : (
                      <View
                        style={{
                          width: 64,
                          height: 64,
                          borderRadius: 30,
                          backgroundColor: darkMode
                            ? "#24364B"
                            : "#E2E8F0",
                          alignItems: "center",
                          justifyContent: "center",
                          marginRight: 16,
                        }}
                      >
                        <Ionicons
                          name="paw"
                          size={28}
                          color={theme.accent}
                        />
                      </View>
                    )}

                    <View style={{ flex: 1 }}>
                      <Text
                        style={{
                          color: theme.text,
                          fontSize: 15,
                          fontWeight: "700",
                        }}
                      >
                        {pet.name} — {appointment.title}
                      </Text>

                      <View
                        style={{
                          flexDirection: "row",
                          alignItems: "center",
                          marginTop: 8,
                        }}
                      >
                        <Ionicons
                          name="calendar-outline"
                          size={15}
                          color={theme.subtitle}
                        />

                        <Text
                          style={{
                            color: theme.subtitle,
                            fontSize: 12,
                            marginLeft: 6,
                            flexShrink: 1,
                          }}
                        >
                          {formatDate(appointment.date)}
                        </Text>
                      </View>

                      <View
                        style={{
                          flexDirection: "row",
                          alignItems: "center",
                          marginTop: 6,
                        }}
                      >
                        <Ionicons
                          name="time-outline"
                          size={15}
                          color={theme.subtitle}
                        />

                        <Text
                          style={{
                            color: theme.subtitle,
                            fontSize: 12,
                            marginLeft: 6,
                          }}
                        >
                          {appointment.time === "—"
                            ? "Waktu belum ditentukan"
                            : `Pukul ${appointment.time} WIB`}
                        </Text>
                      </View>

                      <Text
                        style={{
                          color: theme.accent,
                          fontSize: 12,
                          marginTop: 6,
                        }}
                      >
                        {appointment.location}
                      </Text>
                    </View>

                    <View
                      style={{
                        width: 48,
                        height: 48,
                        borderRadius: 16,
                        backgroundColor: darkMode
                          ? "#24364B"
                          : "#E2E8F0",
                        alignItems: "center",
                        justifyContent: "center",
                        marginLeft: 12,
                      }}
                    >
                      <Ionicons
                        name={
                          isGrooming
                            ? "cut-outline"
                            : "medkit-outline"
                        }
                        size={25}
                        color={theme.accent}
                      />
                    </View>
                  </View>
                );
              })
            )}
          </View>

          {/* QUICK ACCESS */}
          <View style={styles.section}>
            <View style={styles.quickAccessHeading}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.eyebrow, { color: theme.subtitle }]}>
                  NAVIGASI PETCARE
                </Text>
                <Text style={[styles.sectionTitle, { color: theme.text, marginTop: 5 }]}>
                  Quick Access
                </Text>
                <Text style={[styles.quickAccessDescription, { color: theme.subtitle }]}>
                  Akses fitur utama dengan lebih cepat
                </Text>
              </View>
              <View style={[styles.quickAccessBadge, { backgroundColor: darkMode ? "#24364B" : "#E2EAF3" }]}>
                <Ionicons name="grid-outline" size={21} color={theme.accent} />
              </View>
            </View>

            <View style={styles.quickAccessGrid}>
              {quickActions.map((action, index) => (
                <Pressable
                  key={action.title}
                  onPress={action.onPress}
                  style={({ pressed }) => [
                    styles.quickAccessCard,
                    {
                      backgroundColor: theme.card,
                      opacity: pressed ? 0.78 : 1,
                      transform: [{ scale: pressed ? 0.98 : 1 }],
                    },
                  ]}
                >
                  <View style={styles.quickAccessCardTop}>
                    <View
                      style={[
                        styles.quickAccessIcon,
                        { backgroundColor: darkMode ? "#263B55" : "#E8EEF5" },
                      ]}
                    >
                      <Ionicons name={action.icon} size={23} color={theme.accent} />
                    </View>
                    <Ionicons name="arrow-forward" size={17} color={theme.subtitle} />
                  </View>
                  <Text style={[styles.quickAccessTitle, { color: theme.text }]}>
                    {action.title}
                  </Text>
                  <Text
                    numberOfLines={2}
                    style={[styles.quickAccessSubtitle, { color: theme.subtitle }]}
                  >
                    {action.subtitle}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          {/* FOOTER */}
          <View style={styles.footer}>
            <Text
              style={[
                styles.footerText,
                { color: theme.subtitle },
              ]}
            >
              PETCARE OS / V3.0
            </Text>

            <View style={styles.systemStatus}>
              <View
                style={[
                  styles.statusDot,
                  { backgroundColor: "#22C55E" },
                ]}
              />

              <Text
                style={[
                  styles.footerText,
                  { color: theme.subtitle },
                ]}
              >
                SISTEM AKTIF
              </Text>
            </View>
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}