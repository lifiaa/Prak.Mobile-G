import { useCallback, useState } from "react";
import {
  View,
  Text,
  Pressable,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  Modal,
} from "react-native";
import { useRouter, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "../../../context/ThemeContext";
import { usePets } from "../../../context/PetContext";
import {
  getSchedules,
  completeSchedule,
  cancelSchedule,
  deleteSchedule,
} from "../../../services/scheduleService";
import type { CareSchedule } from "../../../types/schedule";

type ActionType = "complete" | "cancel" | "delete";

export default function SchedulesScreen() {
  const router = useRouter();
  const { darkMode } = useTheme();
  const { pets } = usePets();

  const [schedules, setSchedules] = useState<CareSchedule[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedSchedule, setSelectedSchedule] =
    useState<CareSchedule | null>(null);
  const [selectedAction, setSelectedAction] =
    useState<ActionType | null>(null);
  const [processing, setProcessing] = useState(false);
  const [message, setMessage] = useState("");

  const colors = {
    background: darkMode ? "#101827" : "#F1F5F9",
    header: darkMode ? "#172438" : "#F1F5F9",
    card: darkMode ? "#1B293C" : "#FFFFFF",
    text: darkMode ? "#F1F5F9" : "#101827",
    subtitle: darkMode ? "#AAB8C9" : "#64748B",
    primary: darkMode ? "#6F9BCB" : "#263B55",
    border: darkMode ? "#3A4B60" : "#CBD5E1",
    danger: "#D9534F",
    modalOverlay: "rgba(0,0,0,0.5)",
  };

  const loadSchedules = useCallback(async () => {
    try {
      const data = await getSchedules({ status: "scheduled" });
      setSchedules(data);
    } catch (error) {
      console.error("Gagal mengambil jadwal:", error);
      setMessage("Jadwal tidak dapat dimuat. Silakan coba lagi.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadSchedules();
    }, [loadSchedules])
  );

  const getPetName = (petId: string) =>
    pets.find((pet) => pet.id === petId)?.name ?? "Pet";

  const formatDate = (date: string) =>
    new Date(`${date}T00:00:00`).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });

  const openConfirmation = (
    schedule: CareSchedule,
    action: ActionType
  ) => {
    setSelectedSchedule(schedule);
    setSelectedAction(action);
  };

  const closeConfirmation = () => {
    if (processing) return;
    setSelectedSchedule(null);
    setSelectedAction(null);
  };

  const getConfirmationContent = () => {
    switch (selectedAction) {
      case "complete":
        return {
          title: "Selesaikan Perawatan",
          description: `Tandai ${selectedSchedule?.title} untuk ${selectedSchedule ? getPetName(selectedSchedule.pet_id) : "pet"} sebagai selesai?`,
          button: "Ya, Selesaikan",
          icon: "checkmark-circle-outline" as const,
          color: colors.primary,
        };
      case "cancel":
        return {
          title: "Batalkan Jadwal",
          description: `Apakah kamu yakin ingin membatalkan jadwal ${selectedSchedule?.title}?`,
          button: "Ya, Batalkan",
          icon: "close-circle-outline" as const,
          color: "#C58B25",
        };
      case "delete":
        return {
          title: "Hapus Jadwal",
          description:
            "Jadwal ini akan dihapus secara permanen dan tidak dapat dikembalikan. Lanjutkan?",
          button: "Ya, Hapus",
          icon: "trash-outline" as const,
          color: colors.danger,
        };
      default:
        return null;
    }
  };

  const handleConfirmAction = async () => {
    if (!selectedSchedule || !selectedAction || processing) return;

    setProcessing(true);

    try {
      if (selectedAction === "complete") {
        await completeSchedule(selectedSchedule.id);
      } else if (selectedAction === "cancel") {
        await cancelSchedule(selectedSchedule.id);
      } else {
        await deleteSchedule(selectedSchedule.id);
      }

      setSchedules((current) =>
        current.filter((item) => item.id !== selectedSchedule.id)
      );

      setSelectedSchedule(null);
      setSelectedAction(null);

      if (selectedAction === "complete") {
        setMessage("Perawatan berhasil ditandai selesai.");
      } else if (selectedAction === "cancel") {
        setMessage("Jadwal berhasil dibatalkan.");
      } else {
        setMessage("Jadwal berhasil dihapus.");
      }

      await loadSchedules();
    } catch (error) {
      console.error("Gagal memproses jadwal:", error);
      setMessage(
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan saat memproses jadwal."
      );
    } finally {
      setProcessing(false);
    }
  };

  const confirmation = getConfirmationContent();

  return (
    <SafeAreaView
      edges={["top"]}
      style={{ flex: 1, backgroundColor: colors.background }}
    >
      <View style={[styles.container, { backgroundColor: colors.background }]}>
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
            All Schedule
          </Text>
          <Text style={[styles.brandSubtitle, { color: colors.subtitle }]}>
            Rencanakan Agenda untuk Kesayanganmu
          </Text>
        </View>
      </View>

      <View style={styles.tabs}>
        <Pressable
          onPress={() => router.replace("/schedule")}
          style={[styles.tab, { backgroundColor: colors.card }]}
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
          style={[styles.tab, { backgroundColor: colors.primary }]}
        >
          <Ionicons name="list" size={17} color="#FFFFFF" />
          <Text style={styles.activeTabText}>Schedules</Text>
        </Pressable>

        <Pressable
          onPress={() => router.replace("/schedule/history")}
          style={[styles.tab, { backgroundColor: colors.card }]}
        >
          <Ionicons
            name="time-outline"
            size={17}
            color={colors.subtitle}
          />
          <Text style={[styles.tabText, { color: colors.subtitle }]}>
            History
          </Text>
        </Pressable>
      </View>

      {loading ? (
        <ActivityIndicator
          size="large"
          color={colors.primary}
          style={{ marginTop: 50 }}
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
                loadSchedules();
              }}
            />
          }
        >
          <View style={styles.countRow}>
            <View>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                Upcoming Care
              </Text>
              <Text style={[styles.count, { color: colors.subtitle }]}>
                {schedules.length} jadwal aktif
              </Text>
            </View>

            <Pressable
              onPress={() => router.push("/schedule/add")}
              style={[styles.addButton, { backgroundColor: colors.primary }]}
            >
              <Ionicons name="add" size={23} color="#FFFFFF" />
            </Pressable>
          </View>

          {schedules.length === 0 ? (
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
                name="calendar-clear-outline"
                size={42}
                color={colors.subtitle}
              />
              <Text style={[styles.emptyTitle, { color: colors.text }]}>
                Belum ada jadwal
              </Text>
              <Text style={[styles.emptyText, { color: colors.subtitle }]}>
                Tambahkan jadwal perawatan untuk hewan kesayanganmu.
              </Text>

              <Pressable
                onPress={() => router.push("/schedule/add")}
                style={[
                  styles.createButton,
                  { backgroundColor: colors.primary },
                ]}
              >
                <Text style={styles.createButtonText}>Buat Jadwal</Text>
              </Pressable>
            </View>
          ) : (
            schedules.map((schedule) => (
              <View
                key={schedule.id}
                style={[
                  styles.card,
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
                      { backgroundColor: `${colors.primary}20` },
                    ]}
                  >
                    <Ionicons
                      name="paw"
                      size={22}
                      color={colors.primary}
                    />
                  </View>

                  <View style={{ flex: 1 }}>
                    <Text style={[styles.cardTitle, { color: colors.text }]}>
                      {schedule.title}
                    </Text>
                    <Text style={[styles.petName, { color: colors.subtitle }]}>
                      {getPetName(schedule.pet_id)} · {schedule.category}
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
                    {formatDate(schedule.schedule_date)}
                  </Text>
                </View>

                {schedule.schedule_time && (
                  <View style={styles.infoRow}>
                    <Ionicons
                      name="time-outline"
                      size={16}
                      color={colors.primary}
                    />
                    <Text style={[styles.infoText, { color: colors.subtitle }]}>
                      {schedule.schedule_time.slice(0, 5)}
                    </Text>
                  </View>
                )}

                {schedule.location && (
                  <View style={styles.infoRow}>
                    <Ionicons
                      name="location-outline"
                      size={16}
                      color={colors.primary}
                    />
                    <Text style={[styles.infoText, { color: colors.subtitle }]}>
                      {schedule.location}
                    </Text>
                  </View>
                )}

                <View
                  style={[
                    styles.actions,
                    { borderTopColor: colors.border },
                  ]}
                >
                  <Pressable
                    onPress={() => openConfirmation(schedule, "complete")}
                    disabled={processing}
                    style={[
                      styles.actionButton,
                      { backgroundColor: colors.primary },
                    ]}
                  >
                    <Ionicons name="checkmark" size={16} color="#FFFFFF" />
                    <Text style={styles.actionText}>Selesai</Text>
                  </Pressable>

                  <Pressable
                    onPress={() => openConfirmation(schedule, "cancel")}
                    disabled={processing}
                    style={[
                      styles.actionButton,
                      { backgroundColor: "#D99A3420" },
                    ]}
                  >
                    <Ionicons name="close" size={16} color="#C58B25" />
                    <Text style={[styles.actionText, { color: "#C58B25" }]}>
                      Batal
                    </Text>
                  </Pressable>

                  <Pressable
                    onPress={() => openConfirmation(schedule, "delete")}
                    disabled={processing}
                    style={[
                      styles.deleteButton,
                      { backgroundColor: "#D9534F18" },
                    ]}
                  >
                    <Ionicons
                      name="trash-outline"
                      size={17}
                      color={colors.danger}
                    />
                  </Pressable>
                </View>
              </View>
            ))
          )}
        </ScrollView>
      )}

      <Modal
        visible={selectedSchedule !== null && selectedAction !== null}
        transparent
        animationType="fade"
        onRequestClose={closeConfirmation}
      >
        <View
          style={[
            styles.modalOverlay,
            { backgroundColor: colors.modalOverlay },
          ]}
        >
          <View
            style={[
              styles.modalCard,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
              },
            ]}
          >
            {confirmation && (
              <>
                <View
                  style={[
                    styles.modalIcon,
                    { backgroundColor: `${confirmation.color}20` },
                  ]}
                >
                  <Ionicons
                    name={confirmation.icon}
                    size={32}
                    color={confirmation.color}
                  />
                </View>

                <Text style={[styles.modalTitle, { color: colors.text }]}>
                  {confirmation.title}
                </Text>

                <Text
                  style={[
                    styles.modalDescription,
                    { color: colors.subtitle },
                  ]}
                >
                  {confirmation.description}
                </Text>

                <View style={styles.modalActions}>
                  <Pressable
                    onPress={closeConfirmation}
                    disabled={processing}
                    style={[
                      styles.modalButton,
                      styles.secondaryButton,
                      { borderColor: colors.border },
                    ]}
                  >
                    <Text
                      style={[
                        styles.secondaryButtonText,
                        { color: colors.text },
                      ]}
                    >
                      Kembali
                    </Text>
                  </Pressable>

                  <Pressable
                    onPress={handleConfirmAction}
                    disabled={processing}
                    style={[
                      styles.modalButton,
                      { backgroundColor: confirmation.color },
                    ]}
                  >
                    {processing ? (
                      <ActivityIndicator color="#FFFFFF" />
                    ) : (
                      <Text style={styles.confirmButtonText}>
                        {confirmation.button}
                      </Text>
                    )}
                  </Pressable>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>

      <Modal
        visible={message.length > 0}
        transparent
        animationType="fade"
        onRequestClose={() => setMessage("")}
      >
        <View
          style={[
            styles.modalOverlay,
            { backgroundColor: colors.modalOverlay },
          ]}
        >
          <View
            style={[
              styles.messageCard,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
              },
            ]}
          >
            <Ionicons
              name="information-circle-outline"
              size={34}
              color={colors.primary}
            />
            <Text style={[styles.messageText, { color: colors.text }]}>
              {message}
            </Text>
            <Pressable
              onPress={() => setMessage("")}
              style={[
                styles.messageButton,
                { backgroundColor: colors.primary },
              ]}
            >
              <Text style={styles.confirmButtonText}>OK</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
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
  addButton: {
    width: 43,
    height: 43,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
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
    fontSize: 11,
    fontWeight: "800",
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
    fontSize: 11,
    fontWeight: "600",
    marginTop: 4,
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
  createButton: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 8,
  },
  createButtonText: {
    color: "#FFFFFF",
    fontWeight: "800",
  },
  card: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    marginBottom: 14,
  },
  cardTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 15,
  },
  iconBox: {
    width: 45,
    height: 45,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: "800",
  },
  petName: {
    fontSize: 11,
    marginTop: 5,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    marginBottom: 9,
  },
  infoText: {
    fontSize: 12,
  },
  actions: {
    flexDirection: "row",
    alignItems: "center",
    borderTopWidth: 1,
    marginTop: 8,
    paddingTop: 13,
    gap: 8,
  },
  actionButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    borderRadius: 10,
    gap: 5,
  },
  actionText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "800",
  },
  deleteButton: {
    width: 39,
    height: 38,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalCard: {
    width: "100%",
    maxWidth: 420,
    borderRadius: 22,
    borderWidth: 1,
    padding: 24,
    alignItems: "center",
  },
  modalIcon: {
    width: 65,
    height: 65,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 19,
    fontWeight: "800",
    textAlign: "center",
  },
  modalDescription: {
    fontSize: 13,
    lineHeight: 21,
    textAlign: "center",
    marginTop: 10,
  },
  modalActions: {
    flexDirection: "row",
    width: "100%",
    gap: 10,
    marginTop: 24,
  },
  modalButton: {
    flex: 1,
    minHeight: 45,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 8,
  },
  secondaryButton: {
    borderWidth: 1,
  },
  secondaryButtonText: {
    fontSize: 12,
    fontWeight: "700",
  },
  confirmButtonText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "800",
  },
  messageCard: {
    width: "100%",
    maxWidth: 380,
    borderRadius: 20,
    borderWidth: 1,
    padding: 24,
    alignItems: "center",
    gap: 14,
  },
  messageText: {
    fontSize: 14,
    lineHeight: 21,
    textAlign: "center",
  },
  messageButton: {
    width: "100%",
    padding: 13,
    borderRadius: 12,
    alignItems: "center",
  },
});
