
import { useCallback, useState } from "react";
import {
  View,
  Text,
  Pressable,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { useRouter, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../context/ThemeContext";
import { usePets } from "../../context/PetContext";
import { getCareHistories } from "../../services/scheduleService";
import type { CareHistory } from "../../types/schedule";

export default function ScheduleHistoryScreen() {
  const router = useRouter();
  const { darkMode } = useTheme();
  const { pets } = usePets();

  const [histories, setHistories] = useState<CareHistory[]>([]);
  const [selectedPet, setSelectedPet] = useState<string>("all");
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
      const data = await getCareHistories(
        selectedPet === "all" ? undefined : selectedPet
      );
      setHistories(data);
    } catch (error) {
      console.error("Gagal mengambil riwayat:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [selectedPet]);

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

  return (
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
            backgroundColor: colors.header,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <Pressable
          onPress={() => router.back()}
          style={[
            styles.backButton,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
            },
          ]}
        >
          <Ionicons name="arrow-back" size={21} color={colors.text} />
        </Pressable>

        <View style={styles.brand}>
          <Text style={[styles.brandName, { color: colors.text }]}>
            PetCare+
          </Text>
          <Text style={[styles.brandSubtitle, { color: colors.subtitle }]}>
            SCHEDULE
          </Text>
        </View>
      </View>

      <View style={styles.pageHeader}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.title, { color: colors.text }]}>
            Care History
          </Text>
          <Text style={[styles.subtitle, { color: colors.subtitle }]}>
            Riwayat perawatan hewan kesayangan
          </Text>
        </View>
      </View>

      <View
        style={[
          styles.tabs,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
          },
        ]}
      >
        <Pressable
          onPress={() => router.replace("/schedule")}
          style={styles.tab}
        >
          <Ionicons
            name="calendar-outline"
            size={17}
            color={colors.subtitle}
          />
          <Text style={[styles.tabText, { color: colors.subtitle }]}>
            Calendar
          </Text>
        </Pressable>

        <Pressable
          onPress={() => router.replace("/schedule/schedules")}
          style={styles.tab}
        >
          <Ionicons
            name="list-outline"
            size={17}
            color={colors.subtitle}
          />
          <Text style={[styles.tabText, { color: colors.subtitle }]}>
            Schedules
          </Text>
        </Pressable>

        <Pressable
          style={[
            styles.tab,
            { backgroundColor: colors.primary },
          ]}
        >
          <Ionicons name="time" size={17} color="#FFFFFF" />
          <Text style={styles.activeTabText}>History</Text>
        </Pressable>
      </View>

      <View style={styles.filterSection}>
        <Text style={[styles.filterTitle, { color: colors.text }]}>
          Filter berdasarkan pet
        </Text>

        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.filterRow}>
            <Pressable
              onPress={() => setSelectedPet("all")}
              style={[
                styles.filterChip,
                {
                  backgroundColor:
                    selectedPet === "all" ? colors.primary : colors.card,
                  borderColor: colors.border,
                },
              ]}
            >
              <Text
                style={{
                  color: selectedPet === "all" ? "#FFFFFF" : colors.subtitle,
                  fontWeight: "700",
                  fontSize: 12,
                }}
              >
                Semua
              </Text>
            </Pressable>

            {pets.map((pet) => (
              <Pressable
                key={pet.id}
                onPress={() => setSelectedPet(pet.id)}
                style={[
                  styles.filterChip,
                  {
                    backgroundColor:
                      selectedPet === pet.id ? colors.primary : colors.card,
                    borderColor: colors.border,
                  },
                ]}
              >
                <Text
                  style={{
                    color:
                      selectedPet === pet.id ? "#FFFFFF" : colors.subtitle,
                    fontWeight: "700",
                    fontSize: 12,
                  }}
                >
                  {pet.name}
                </Text>
              </Pressable>
            ))}
          </View>
        </ScrollView>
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
              Completed Care
            </Text>
            <Text style={[styles.count, { color: colors.primary }]}>
              {histories.length} riwayat
            </Text>
          </View>

          {histories.length === 0 ? (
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
                Perawatan yang sudah ditandai selesai akan muncul di sini.
              </Text>
            </View>
          ) : (
            histories.map((history) => (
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
                        backgroundColor: darkMode
                          ? "#263B55"
                          : "#E5EDF6",
                      },
                    ]}
                  >
                    <Ionicons
                      name="checkmark-circle"
                      size={23}
                      color={colors.primary}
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
                        backgroundColor: darkMode
                          ? "#29415B"
                          : "#E5EDF6",
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.completedText,
                        { color: colors.primary },
                      ]}
                    >
                      Selesai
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
                    {formatDate(history.completed_at)}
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
            ))
          )}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  navbar: {
    height: 66,
    borderBottomWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  backButton: {
    position: "absolute",
    left: 16,
    top: 11,
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  brand: {
    alignItems: "center",
    justifyContent: "center",
  },
  brandName: {
    fontSize: 14,
    fontWeight: "900",
    letterSpacing: -0.3,
  },
  brandSubtitle: {
    fontSize: 7,
    fontWeight: "700",
    letterSpacing: 1.4,
    marginTop: 2,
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
    marginHorizontal: 20,
    padding: 5,
    borderRadius: 16,
    borderWidth: 1,
    gap: 4,
  },
  tab: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    borderRadius: 12,
    gap: 5,
  },
  tabText: {
    fontSize: 11,
    fontWeight: "700",
  },
  activeTabText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "800",
  },
  filterSection: {
    marginTop: 23,
    paddingLeft: 20,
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
