import { useCallback, useMemo, useState } from "react";
import {
  View,
  Text,
  Pressable,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Calendar, DateData } from "react-native-calendars";
import { useTheme } from "../../../context/ThemeContext";
import { usePets } from "../../../context/PetContext";
import { getSchedules } from "../../../services/scheduleService";
import type { CareSchedule } from "../../../types/schedule";

type ScheduleTab = "calendar" | "schedules" | "history";

const getLocalDate = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

export default function ScheduleScreen() {
  const router = useRouter();
  const { darkMode } = useTheme();
  const { pets } = usePets();

  const [activeTab] = useState<ScheduleTab>("calendar");
  const [schedules, setSchedules] = useState<CareSchedule[]>([]);
  const [selectedDate, setSelectedDate] = useState(getLocalDate(new Date()));
  const [loading, setLoading] = useState(true);
  const [currentMonth, setCurrentMonth] = useState(
    getLocalDate(new Date())
  );

  const colors = {
    background: darkMode ? "#101827" : "#F1F5F9",
    header: darkMode ? "#172438" : "#F1F5F9",
    card: darkMode ? "#1B293C" : "#FFFFFF",
    text: darkMode ? "#F1F5F9" : "#101827",
    subtitle: darkMode ? "#AAB8C9" : "#64748B",
    primary: darkMode ? "#6F9BCB" : "#263B55",
    border: darkMode ? "#3A4B60" : "#CBD5E1",
    inactive: darkMode ? "#8394A8" : "#A0AFC0",
    selectedText: "#FFFFFF",
  };

  const loadSchedules = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getSchedules({ status: "scheduled" });
      setSchedules(data);
    } catch (error) {
      console.error("Gagal memuat kalender:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadSchedules();
    }, [loadSchedules])
  );

  const getPetName = (petId: string) =>
    pets.find((pet) => pet.id === petId)?.name ?? "Pet";

  const getPetType = (petId: string) =>
    pets.find((pet) => pet.id === petId)?.type?.toLowerCase() ?? "";

  const getPetIcon = (petId: string) => {
    const type = getPetType(petId);

    if (type.includes("dog") || type.includes("anjing")) return "🐶";
    if (type.includes("cat") || type.includes("kucing")) return "🐱";

    return "🐾";
  };

  const petIconsByDate = useMemo(() => {
    const result: Record<string, string[]> = {};

    schedules.forEach((schedule) => {
      const date = schedule.schedule_date;
      const icon = getPetIcon(schedule.pet_id);

      if (!result[date]) {
        result[date] = [];
      }

      if (!result[date].includes(icon)) {
        result[date].push(icon);
      }
    });

    return result;
  }, [schedules, pets]);

  const selectedSchedules = useMemo(
    () => schedules.filter((item) => item.schedule_date === selectedDate),
    [schedules, selectedDate]
  );

  const formatDate = (date: string) =>
    new Date(`${date}T00:00:00`).toLocaleDateString("id-ID", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });

  const tabs = [
    {
      id: "calendar" as const,
      label: "Calendar",
      icon: "calendar-outline" as const,
    },
    {
      id: "schedules" as const,
      label: "Schedules",
      icon: "list-outline" as const,
    },
    {
      id: "history" as const,
      label: "History",
      icon: "time-outline" as const,
    },
  ];

  const handleTabPress = (tab: ScheduleTab) => {
    if (tab === "calendar") {
      router.replace("/schedule");
    } else {
      router.replace(`/schedule/${tab}`);
    }
  };

  const handleDayPress = (day: DateData) => {
    setSelectedDate(day.dateString);
  };

  return (
    <SafeAreaView
      edges={["top"]}
      style={[
        styles.container,
        { backgroundColor: colors.background },
      ]}
    >
      <View
        style={[
          styles.navbar,
          {
            backgroundColor: colors.background,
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
        </View>

        <View style={styles.brand}>
          <Text style={[styles.brandName, { color: colors.text }]}>
            Pet Schedule
          </Text>
          <Text style={[styles.brandSubtitle, { color: colors.subtitle }]}>
            Manage your pet's care activities
          </Text>
        </View>
        <View style={styles.pageHeader}>
          <Pressable
            onPress={() => router.push("/schedule/add")}
            style={[
              styles.addButton,
              { backgroundColor: colors.primary },
            ]}
          >
            <Ionicons name="add" size={25} color="#FFFFFF" />
          </Pressable>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <View style={styles.tabContainer}>
          {tabs.map((tab) => {
            const selected = activeTab === tab.id;

            return (
              <Pressable
                key={tab.id}
                onPress={() => handleTabPress(tab.id)}
                style={[
                  styles.tab,
                  {
                    backgroundColor: selected ? colors.primary : colors.card,
                  },
                ]}
              >
                <Ionicons
                  name={tab.icon}
                  size={18}
                  color={selected ? "#FFFFFF" : colors.subtitle}
                />
                <Text
                  style={[
                    styles.tabText,
                    {
                      color: selected ? "#FFFFFF" : colors.subtitle,
                    },
                  ]}
                >
                  {tab.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Pressable
          onPress={() => router.push("/reminders")}
          style={[styles.reminderShortcut, { backgroundColor: colors.card, borderColor: colors.border }]}
        >
          <Ionicons name="notifications-outline" size={18} color={colors.primary} />
          <Text style={[styles.reminderShortcutText, { color: colors.text }]}>Pengingat Mandiri</Text>
          <Ionicons name="chevron-forward" size={17} color={colors.subtitle} />
        </Pressable>

        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Calendar
          </Text>
          <Text
            style={[
              styles.sectionSubtitle,
              { color: colors.subtitle },
            ]}
          >
            Your pet care schedule
          </Text>
        </View>

        <View
          style={[
            styles.calendarCard,
            {
              backgroundColor: colors.card,
            },
          ]}
        >
          {loading ? (
            <ActivityIndicator
              color={colors.primary}
              style={{ padding: 50 }}
            />
          ) : (
            <Calendar
              current={currentMonth}
              onMonthChange={(month) =>
                setCurrentMonth(month.dateString)
              }
              onDayPress={handleDayPress}
              enableSwipeMonths
              dayComponent={({ date, state, onPress }) => {
                if (!date) return null;

                const isSelected = date.dateString === selectedDate;
                const isToday =
                  date.dateString === getLocalDate(new Date());
                const isDisabled = state === "disabled";
                const icons = petIconsByDate[date.dateString] ?? [];

                return (
                  <Pressable
                    onPress={() => onPress?.(date)}
                    style={[
                      styles.dayContainer,
                      isSelected && {
                        backgroundColor: colors.primary,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.dayText,
                        {
                          color: isSelected
                            ? colors.selectedText
                            : isDisabled
                              ? colors.inactive
                              : colors.text,
                        },
                        isToday &&
                          !isSelected && {
                            color: colors.primary,
                            fontWeight: "900",
                          },
                      ]}
                    >
                      {date.day}
                    </Text>

                    <View style={styles.dayIcons}>
                      {icons.slice(0, 3).map((icon, index) => (
                        <Text
                          key={`${date.dateString}-${index}`}
                          style={styles.dayEmoji}
                        >
                          {icon}
                        </Text>
                      ))}
                    </View>
                  </Pressable>
                );
              }}
              theme={{
                backgroundColor: colors.card,
                calendarBackground: colors.card,
                textSectionTitleColor: colors.subtitle,
                monthTextColor: colors.text,
                dayTextColor: colors.text,
                todayTextColor: colors.primary,
                selectedDayBackgroundColor: colors.primary,
                selectedDayTextColor: "#FFFFFF",
                arrowColor: colors.primary,
                textDisabledColor: colors.inactive,
                textDayFontWeight: "500",
                textMonthFontWeight: "800",
                textDayHeaderFontWeight: "700",
              }}
            />
          )}

          <View
            style={[
              styles.legend,
              { borderTopColor: colors.border },
            ]}
          >
            <Text style={[styles.legendText, { color: colors.subtitle }]}>
              🐶 Anjing
            </Text>
            <Text style={[styles.legendText, { color: colors.subtitle }]}>
              🐱 Kucing
            </Text>
            <Text style={[styles.legendText, { color: colors.subtitle }]}>
              🐾 Lainnya
            </Text>
          </View>
        </View>

        <View style={styles.agendaHeader}>
          <View>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Agenda Perawatan
            </Text>
            <Text
              style={[
                styles.sectionSubtitle,
                { color: colors.subtitle },
              ]}
            >
              {formatDate(selectedDate)}
            </Text>
          </View>

          <Text style={[styles.count, { color: colors.primary }]}>
            {selectedSchedules.length} jadwal
          </Text>
        </View>

        {selectedSchedules.length === 0 ? (
          <View
            style={[
              styles.empty,
              {
                backgroundColor: colors.card,
              },
            ]}
          >
            <Ionicons
              name="calendar-clear-outline"
              size={35}
              color={colors.subtitle}
            />
            <Text style={[styles.emptyTitle, { color: colors.text }]}>
              Tidak ada jadwal
            </Text>
            <Text
              style={[
                styles.emptyText,
                { color: colors.subtitle },
              ]}
            >
              Belum ada perawatan yang dijadwalkan pada tanggal ini.
            </Text>
          </View>
        ) : (
          selectedSchedules.map((schedule) => (
            <View
              key={schedule.id}
              style={[
                styles.scheduleCard,
                {
                  backgroundColor: colors.card,
                },
              ]}
            >
              <View
                style={[
                  styles.scheduleIcon,
                  {
                    backgroundColor: darkMode
                      ? "#263B55"
                      : "#E5EDF6",
                  },
                ]}
              >
                <Text style={{ fontSize: 25 }}>
                  {getPetIcon(schedule.pet_id)}
                </Text>
              </View>

              <View style={{ flex: 1 }}>
                <Text
                  style={[
                    styles.scheduleTitle,
                    { color: colors.text },
                  ]}
                >
                  {schedule.title}
                </Text>

                <Text
                  style={[
                    styles.scheduleSubtitle,
                    { color: colors.subtitle },
                  ]}
                >
                  {getPetName(schedule.pet_id)} · {schedule.category}
                </Text>

                <Text
                  style={[
                    styles.scheduleSubtitle,
                    { color: colors.subtitle },
                  ]}
                >
                  {schedule.schedule_time?.slice(0, 5) ??
                    "Waktu belum ditentukan"}
                </Text>
              </View>
            </View>
          ))
        )}

        <Pressable
          onPress={() => router.push("/schedule/add")}
          style={[
            styles.createButton,
            { backgroundColor: colors.primary },
          ]}
        >
          <Ionicons
            name="add-circle-outline"
            size={21}
            color="#FFFFFF"
          />
          <Text style={styles.createButtonText}>
            Create New Schedule
          </Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  navbar: {
    height: 72,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    position: "relative",
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  headerSpacer: {
    width: 44,
    height: 44,
  },
    logo: {
    width: 48,
    height: 48,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  brand: {
    alignItems: "center",
    justifyContent: "center",
  },
  brandName: {
    fontSize: 15,
    fontWeight: "800",
    letterSpacing: -0.3,
  },
  brandSubtitle: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.5,
    marginTop: 3,
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  pageHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
    gap: 12,
  },
  pageHeaderText: {
    flex: 1,
  },
  title: {
    fontSize: 23,
    fontWeight: "800",
  },
  subtitle: {
    fontSize: 12,
    marginTop: 4,
  },
  addButton: {
    width: 44,
    marginTop:20,
    height: 44,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  tabContainer: {
    flexDirection: "row",
    marginBottom: 24,
    gap: 8,
  },
  tabs: {
    flexDirection: "row",
    paddingHorizontal: 20,
    gap: 8,
  },
  tab: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    borderRadius: 13,
    gap: 5,
  },
  tabText: {
    fontSize: 11,
    fontWeight: "700",
  },
  reminderShortcut: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderWidth: 1,
    borderRadius: 14,
    padding: 13,
    marginBottom: 20,
  },
  reminderShortcutText: {
    flex: 1,
    fontSize: 12,
    fontWeight: "800",
  },
  sectionHeader: {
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
  calendarCard: {
    borderRadius: 22,
    overflow: "hidden",
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  dayContainer: {
    width: 40,
    height: 48,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 3,
  },
  dayText: {
    fontSize: 13,
    fontWeight: "600",
  },
  dayIcons: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    minHeight: 13,
    gap: 1,
  },
  dayEmoji: {
    fontSize: 8,
    lineHeight: 11,
  },
  legend: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 18,
    borderTopWidth: 1,
    paddingVertical: 14,
  },
  legendText: {
    fontSize: 11,
    fontWeight: "600",
  },
  agendaHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 25,
    marginBottom: 14,
  },
  count: {
    fontSize: 12,
    fontWeight: "800",
  },
  empty: {
    padding: 26,
    borderRadius: 20,
    alignItems: "center",
    gap: 9,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.07,
    shadowRadius: 10,
    elevation: 3,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: "800",
  },
  emptyText: {
    fontSize: 12,
    textAlign: "center",
    lineHeight: 19,
  },
  scheduleCard: {
    borderRadius: 20,
    padding: 15,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },
  scheduleIcon: {
    width: 48,
    height: 48,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  scheduleTitle: {
    fontSize: 14,
    fontWeight: "800",
  },
  scheduleSubtitle: {
    fontSize: 11,
    marginTop: 4,
  },
  createButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    borderRadius: 15,
    marginTop: 20,
    gap: 9,
  },
  createButtonText: {
    color: "#FFFFFF",
    fontWeight: "800",
    fontSize: 14,
  },
});
