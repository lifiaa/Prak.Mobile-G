import { useCallback, useMemo, useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { useRouter, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "../../../context/ThemeContext";
import { usePets } from "../../../context/PetContext";
import { getCareHistories } from "../../../services/scheduleService";
import type { CareHistory } from "../../../types/schedule";

type DateFilter = "all" | "7d" | "month" | "custom";

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

const toLocalDateKey = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const getHistoryEventDate = (item: CareHistory): Date | null => {
  const raw =
    item.status === "cancelled"
      ? item.cancelled_at ?? item.created_at
      : item.completed_at ?? item.created_at;
  const parsed = new Date(raw);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

export default function ScheduleHistoryScreen() {
  const router = useRouter();
  const { darkMode } = useTheme();
  const { pets } = usePets();

  const [histories, setHistories] = useState<CareHistory[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [dateFilter, setDateFilter] = useState<DateFilter>("all");
  const [customFrom, setCustomFrom] = useState("");
  const [customTo, setCustomTo] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const colors = {
    background: darkMode ? "#101827" : "#F1F5F9",
    header: darkMode ? "#172438" : "#F1F5F9",
    card: darkMode ? "#1B293C" : "#FFFFFF",
    text: darkMode ? "#F1F5F9" : "#101827",
    subtitle: darkMode ? "#AAB8C9" : "#64748B",
    primary: darkMode ? "#6F9BCB" : "#263B55",
    border: darkMode ? "#3A4B60" : "#CBD5E1",
    inactive: darkMode ? "#8394A8" : "#94A3B8",
  };

  const loadHistories = useCallback(async () => {
    try {
      const data = await getCareHistories();
      setHistories(data);
    } catch (error) {
      console.error("Gagal mengambil riwayat:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      loadHistories();
    }, [loadHistories])
  );

  const getPetName = (petId: string) => {
    return pets.find((pet) => pet.id === petId)?.name ?? "Pet";
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const filteredHistories = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const now = new Date();
    const todayKey = toLocalDateKey(now);

    return histories.filter((item) => {
      if (query) {
        const petName =
          pets.find((pet) => pet.id === item.pet_id)?.name ?? "";
        const statusLabel =
          item.status === "cancelled" ? "dibatalkan" : "selesai";
        const haystack = [
          item.title,
          item.category,
          item.location ?? "",
          item.notes ?? "",
          petName,
          statusLabel,
        ]
          .join(" ")
          .toLowerCase();

        if (!haystack.includes(query)) return false;
      }

      if (dateFilter === "all") return true;

      const eventDate = getHistoryEventDate(item);
      if (!eventDate) return false;

      const eventKey = toLocalDateKey(eventDate);

      if (dateFilter === "7d") {
        const sevenDaysAgo = new Date(now);
        sevenDaysAgo.setDate(now.getDate() - 6);
        const startKey = toLocalDateKey(sevenDaysAgo);
        return eventKey >= startKey && eventKey <= todayKey;
      }

      if (dateFilter === "month") {
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        const startKey = toLocalDateKey(monthStart);
        return eventKey >= startKey && eventKey <= todayKey;
      }

      const fromKey = DATE_PATTERN.test(customFrom.trim())
        ? customFrom.trim()
        : null;
      const toKey = DATE_PATTERN.test(customTo.trim())
        ? customTo.trim()
        : null;

      if (fromKey && eventKey < fromKey) return false;
      if (toKey && eventKey > toKey) return false;
      return true;
    });
  }, [histories, searchQuery, pets, dateFilter, customFrom, customTo]);

  const dateFilters: { id: DateFilter; label: string }[] = [
    { id: "all", label: "Semua tanggal" },
    { id: "7d", label: "7 hari terakhir" },
    { id: "month", label: "Bulan ini" },
    { id: "custom", label: "Kustom" },
  ];

  return (
    <SafeAreaView
      edges={["top"]}
      style={{ flex: 1, backgroundColor: colors.background }}
    >
      <View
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
        <Pressable
          onPress={() => router.back()}
          style={[
            styles.backButton,
            {
              backgroundColor: darkMode ? "#24364B" : "#E8EDF3",
            },
          ]}
        >
          <Ionicons name="arrow-back" size={21} color={colors.text} />
        </Pressable>

        <View style={styles.brand}>
          <Text style={[styles.brandName, { color: colors.text }]}>
            Care History
          </Text>
          <Text style={[styles.brandSubtitle, { color: colors.subtitle }]}>
            Riwayat perawatan hewan kesayangan
          </Text>
        </View>
      </View>

      <View style={styles.tabs}>
        <Pressable
          onPress={() => router.replace("/schedule")}
          style={[styles.tab, { backgroundColor: colors.card }]}
        >
          <Ionicons name="calendar-outline" size={18} color={colors.subtitle} />
          <Text style={[styles.tabText, { color: colors.subtitle }]}>Calendar</Text>
        </Pressable>

        <Pressable style={[styles.tab, { backgroundColor: colors.primary }]}>
          <Ionicons name="time-outline" size={18} color="#FFFFFF" />
          <Text style={styles.activeTabText}>History</Text>
        </Pressable>
      </View>

      <View style={styles.filterSection}>
        <View
          style={[
            styles.searchBox,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
            },
          ]}
        >
          <Ionicons name="search-outline" size={18} color={colors.subtitle} />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Cari judul, hewan, lokasi, atau catatan..."
            placeholderTextColor={colors.inactive}
            style={[styles.searchInput, { color: colors.text }]}
            autoCapitalize="none"
            autoCorrect={false}
          />
          {searchQuery.length > 0 && (
            <Pressable
              onPress={() => setSearchQuery("")}
              hitSlop={8}
            >
              <Ionicons
                name="close-circle"
                size={18}
                color={colors.subtitle}
              />
            </Pressable>
          )}
        </View>

        <Text style={[styles.filterTitle, { color: colors.text }]}>
          Filter berdasarkan tanggal
        </Text>

        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.filterRow}>
            {dateFilters.map((option) => (
              <Pressable
                key={option.id}
                onPress={() => setDateFilter(option.id)}
                style={[
                  styles.filterChip,
                  {
                    backgroundColor:
                      dateFilter === option.id ? colors.primary : colors.card,
                    borderColor: colors.border,
                  },
                ]}
              >
                <Text
                  style={{
                    color: dateFilter === option.id ? "#FFFFFF" : colors.subtitle,
                    fontWeight: "700",
                    fontSize: 12,
                  }}
                >
                  {option.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </ScrollView>

        {dateFilter === "custom" && (
          <View style={styles.customRangeRow}>
            <View style={styles.customInputWrap}>
              <Text style={[styles.customLabel, { color: colors.subtitle }]}>
                Dari (YYYY-MM-DD)
              </Text>
              <TextInput
                value={customFrom}
                onChangeText={setCustomFrom}
                placeholder="2026-12-01"
                placeholderTextColor={colors.inactive}
                style={[
                  styles.customInput,
                  {
                    backgroundColor: colors.card,
                    borderColor: colors.border,
                    color: colors.text,
                  },
                ]}
                autoCapitalize="none"
                maxLength={10}
              />
            </View>

            <View style={styles.customInputWrap}>
              <Text style={[styles.customLabel, { color: colors.subtitle }]}>
                Sampai (YYYY-MM-DD)
              </Text>
              <TextInput
                value={customTo}
                onChangeText={setCustomTo}
                placeholder="2026-12-31"
                placeholderTextColor={colors.inactive}
                style={[
                  styles.customInput,
                  {
                    backgroundColor: colors.card,
                    borderColor: colors.border,
                    color: colors.text,
                  },
                ]}
                autoCapitalize="none"
                maxLength={10}
              />
            </View>
          </View>
        )}
      </View>

      {loading ? (
        <ActivityIndicator
          size="large"
          color={colors.primary}
          style={{ marginTop: 40 }}
        />
      ) : (
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                loadHistories();
              }}
              tintColor={colors.primary}
            />
          }
        >
          <View style={styles.countRow}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Care History
            </Text>
            <Text style={[styles.count, { color: colors.primary }]}>
              {filteredHistories.length} riwayat
            </Text>
          </View>

          {filteredHistories.length === 0 ? (
            <View
              style={[
                styles.empty,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.border,
                },
              ]}
            >
              <Ionicons
                name="document-text-outline"
                size={42}
                color={colors.subtitle}
              />
              <Text style={[styles.emptyTitle, { color: colors.text }]}>
                Belum ada riwayat
              </Text>
              <Text style={[styles.emptyText, { color: colors.subtitle }]}>
                Perawatan yang sudah ditandai selesai atau dibatalkan akan muncul di sini.
              </Text>
            </View>
          ) : (
            filteredHistories.map((history) => {
              const isCancelled = history.status === "cancelled";
              const eventDate = isCancelled
                ? history.cancelled_at ?? history.created_at
                : history.completed_at ?? history.created_at;
              const statusColor = isCancelled ? "#C58B25" : colors.primary;
              const badgeBackground = isCancelled
                ? "#D99A3420"
                : darkMode
                  ? "#29415B"
                  : "#E5EDF6";
              const iconBackground = isCancelled
                ? "#D99A3420"
                : darkMode
                  ? "#263B55"
                  : "#E5EDF6";

              return (
              <View
                key={history.id}
                style={[
                  styles.historyCard,
                  {
                    backgroundColor: colors.card,
                    borderColor: colors.border,
                  },
                ]}
              >
                <View style={styles.cardTop}>
                  <View
                    style={[
                      styles.iconBox,
                      {
                        backgroundColor: iconBackground,
                      },
                    ]}
                  >
                    <Ionicons
                      name={isCancelled ? "close-circle" : "checkmark-circle"}
                      size={23}
                      color={statusColor}
                    />
                  </View>

                  <View style={{ flex: 1 }}>
                    <Text style={[styles.cardTitle, { color: colors.text }]}>
                      {history.title}
                    </Text>
                    <Text style={[styles.petName, { color: colors.subtitle }]}>
                      {getPetName(history.pet_id)} · {history.category}
                    </Text>
                  </View>

                  <View
                    style={[
                      styles.completedBadge,
                      {
                        backgroundColor: badgeBackground,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.completedText,
                        { color: statusColor },
                      ]}
                    >
                      {isCancelled ? "Dibatalkan" : "Selesai"}
                    </Text>
                  </View>
                </View>

                <View style={styles.infoRow}>
                  <Ionicons
                    name="calendar-outline"
                    size={16}
                    color={colors.primary}
                  />
                  <Text style={[styles.infoText, { color: colors.subtitle }]}>
                    {formatDate(eventDate)}
                  </Text>
                </View>

                {history.location && (
                  <View style={styles.infoRow}>
                    <Ionicons
                      name="location-outline"
                      size={16}
                      color={colors.primary}
                    />
                    <Text
                      style={[styles.infoText, { color: colors.subtitle }]}
                    >
                      {history.location}
                    </Text>
                  </View>
                )}

                {history.notes && (
                  <Text style={[styles.notes, { color: colors.subtitle }]}>
                    {history.notes}
                  </Text>
                )}
              </View>
              );
            })
          )}
        </ScrollView>
      )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  navbar: {
    height: 72,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    marginBottom: 18,
  },
  backButton: {
    position: "absolute",
    left: 16,
    top: 14,
    width: 44,
    height: 44,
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
  pageHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 22,
    paddingBottom: 18,
  },
  title: {
    fontSize: 23,
    fontWeight: "800",
  },
  subtitle: {
    fontSize: 12,
    marginTop: 4,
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
  activeTabText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "800",
  },
  filterSection: {
    marginTop: 20,
    paddingLeft: 20,
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 13,
    minHeight: 44,
    marginRight: 20,
    marginBottom: 16,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    paddingVertical: 8,
  },
  filterTitle: {
    fontSize: 13,
    fontWeight: "800",
    marginBottom: 11,
  },
  filterRow: {
    flexDirection: "row",
    gap: 8,
    paddingRight: 20,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
  },
  customRangeRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 12,
    paddingRight: 20,
  },
  customInputWrap: {
    flex: 1,
  },
  customLabel: {
    fontSize: 11,
    fontWeight: "700",
    marginBottom: 6,
  },
  customInput: {
    minHeight: 42,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    fontSize: 12,
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  countRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
  },
  count: {
    fontSize: 12,
    fontWeight: "800",
  },
  empty: {
    padding: 25,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: "center",
    gap: 10,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "800",
  },
  emptyText: {
    fontSize: 12,
    textAlign: "center",
    lineHeight: 19,
  },
  historyCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    marginBottom: 13,
  },
  cardTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    marginBottom: 14,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: "800",
  },
  petName: {
    fontSize: 11,
    marginTop: 5,
  },
  completedBadge: {
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 9,
  },
  completedText: {
    fontSize: 10,
    fontWeight: "800",
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 8,
  },
  infoText: {
    fontSize: 12,
  },
  notes: {
    fontSize: 12,
    lineHeight: 19,
    marginTop: 5,
  },
});
