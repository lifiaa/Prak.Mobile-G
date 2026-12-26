import { useState } from "react";
import * as Haptics from "expo-haptics";
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  StyleSheet,
  Alert,
  ActivityIndicator,
  Platform,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../../context/ThemeContext";
import { usePets } from "../../../context/PetContext";
import { createSchedule } from "../../../services/scheduleService";
import type { RecurrenceFrequency } from "../../../types/schedule";
import { getRecurrenceOccurrenceCount } from "../../../utils/recurrence";

const categories = [
  "Grooming",
  "Vaccination",
  "Veterinary",
  "Medication",
  "Dental Care",
  "Other",
];

const reminderOptions = [
  { minutes: 10, label: "10 menit" },
  { minutes: 30, label: "30 menit" },
  { minutes: 60, label: "1 jam" },
  { minutes: 1440, label: "1 hari" },
];

const recurrenceOptions: {
  value: RecurrenceFrequency;
  label: string;
}[] = [
  { value: "none", label: "Tidak berulang" },
  { value: "daily", label: "Harian" },
  { value: "weekly", label: "Mingguan" },
  { value: "monthly", label: "Bulanan" },
  { value: "yearly", label: "Tahunan" },
];

const getLocalDate = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const showMessage = (
  title: string,
  message: string,
  onConfirm?: () => void
) => {
  if (Platform.OS === "web") {
    globalThis.alert(`${title}\n\n${message}`);
    onConfirm?.();
    return;
  }

  Alert.alert(title, message, [
    {
      text: "OK",
      onPress: onConfirm,
    },
  ]);
};

export default function AddScheduleScreen() {
  const router = useRouter();
  const { darkMode } = useTheme();
  const { pets } = usePets();

  const selectablePets = pets.filter(
    (pet) => !pet.isDefault && !!pet.user_id
  );

  const [petId, setPetId] = useState("");
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Grooming");
  const [scheduleDate, setScheduleDate] = useState(getLocalDate());
  const [scheduleTime, setScheduleTime] = useState("09:00");
  const [location, setLocation] = useState("");
  const [notes, setNotes] = useState("");
  const [recurrence, setRecurrence] =
    useState<RecurrenceFrequency>("none");
  const [reminders, setReminders] = useState<number[]>([30]);
  const [saving, setSaving] = useState(false);

  const colors = {
    background: darkMode ? "#101827" : "#F1F5F9",
    header: darkMode ? "#172438" : "#F1F5F9",
    card: darkMode ? "#1B293C" : "#FFFFFF",
    text: darkMode ? "#F1F5F9" : "#101827",
    subtitle: darkMode ? "#AAB8C9" : "#64748B",
    primary: darkMode ? "#6F9BCB" : "#263B55",
    border: darkMode ? "#3A4B60" : "#CBD5E1",
    input: darkMode ? "#172438" : "#F8FAFC",
  };

  const toggleReminder = (minutes: number) => {
    setReminders((current) =>
      current.includes(minutes)
        ? current.filter((item) => item !== minutes)
        : [...current, minutes]
    );
  };

  const handleSave = async () => {
    if (!petId) {
      showMessage(
        "Pet belum dipilih",
        "Silakan pilih hewan terlebih dahulu."
      );
      return;
    }

    const selectedPet = selectablePets.find(
      (pet) => pet.id === petId
    );

    if (!selectedPet) {
      showMessage(
        "Pet tidak valid",
        "Silakan pilih ulang hewan yang ingin dijadwalkan."
      );
      setPetId("");
      return;
    }

    if (!title.trim()) {
      showMessage(
        "Nama perawatan kosong",
        "Masukkan nama perawatan."
      );
      return;
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(scheduleDate)) {
      showMessage(
        "Tanggal tidak valid",
        "Gunakan format YYYY-MM-DD."
      );
      return;
    }

    const [year, month, day] = scheduleDate.split("-").map(Number);
    const parsedDate = new Date(year, month - 1, day);

    if (
      parsedDate.getFullYear() !== year ||
      parsedDate.getMonth() !== month - 1 ||
      parsedDate.getDate() !== day
    ) {
      showMessage(
        "Tanggal tidak valid",
        "Periksa kembali tanggal perawatan."
      );
      return;
    }

    if (scheduleDate < getLocalDate()) {
      showMessage(
        "Tanggal tidak valid",
        "Jadwal tidak boleh dibuat pada tanggal yang sudah lewat."
      );
      return;
    }

    if (
      scheduleTime &&
      !/^([01]\d|2[0-3]):[0-5]\d$/.test(scheduleTime)
    ) {
      showMessage(
        "Waktu tidak valid",
        "Gunakan format HH:mm, contoh 09:30."
      );
      return;
    }

    
  try {
    setSaving(true);

    await createSchedule({
      pet_id: selectedPet.id,
      title: title.trim(),
      category,
      schedule_date: scheduleDate,
      schedule_time: scheduleTime
        ? `${scheduleTime}:00`
        : null,
      location: location.trim() || null,
      notes: notes.trim() || null,
      recurrence_frequency: recurrence,
      recurrence_interval: 1,
      reminders: reminders.map((minutes) => ({
        // days_before dipertahankan untuk kompatibilitas data lama.
        days_before: Math.floor(minutes / 1440),
        offset_minutes: minutes,
        reminder_time: "09:00:00",
        is_enabled: true,
      })),
    });

    // Feedback getaran setelah jadwal berhasil disimpan
    try {
      await Haptics.impactAsync(
        Haptics.ImpactFeedbackStyle.Heavy
      );

      console.log("Haptics berhasil dijalankan");
    } catch (error) {
      console.warn("Haptics gagal:", error);
    }

    // Kembali setelah jadwal berhasil disimpan
    router.back();

  } catch (error) {
    console.error("Gagal membuat jadwal:", error);

    showMessage(
      "Gagal",
      error instanceof Error
        ? error.message
        : "Jadwal tidak berhasil disimpan."
    );
  } finally {
    setSaving(false);
  }
}


  const inputStyle = [
    styles.input,
    {
      backgroundColor: colors.input,
      borderColor: colors.border,
      color: colors.text,
    },
  ];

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
        <Text style={[styles.headerTitle, { color: colors.text }]}>
          New Schedule
        </Text>
        <Text style={[styles.headerSubtitle, { color: colors.subtitle }]}>
          Buat jadwal perawatan hewan
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Pilih Hewan
        </Text>

        {selectablePets.length === 0 ? (
          <View
            style={[
              styles.emptyPets,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
              },
            ]}
          >
            <Ionicons
              name="paw-outline"
              size={30}
              color={colors.subtitle}
            />

            <Text
              style={{
                color: colors.subtitle,
                textAlign: "center",
                marginTop: 9,
                lineHeight: 19,
              }}
            >
              Belum ada hewan milikmu yang tersimpan. Tambahkan hewan
              terlebih dahulu sebelum membuat jadwal.
            </Text>

            <Pressable onPress={() => router.push("/pets")}>
              <Text
                style={{
                  color: colors.primary,
                  fontWeight: "800",
                  marginTop: 10,
                }}
              >
                Buka daftar hewan
              </Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.petList}>
            {selectablePets.map((pet) => {
              const selected = petId === pet.id;

              return (
                <Pressable
                  key={pet.id}
                  onPress={() => setPetId(pet.id)}
                  style={[
                    styles.petOption,
                    {
                      backgroundColor: selected
                        ? darkMode
                          ? "#263B55"
                          : "#E5EDF6"
                        : colors.card,
                      borderColor: selected
                        ? colors.primary
                        : colors.border,
                    },
                  ]}
                >
                  <Ionicons
                    name={
                      pet.type.toLowerCase().includes("cat") ||
                      pet.type.toLowerCase().includes("kucing")
                        ? "paw"
                        : "paw-outline"
                    }
                    size={20}
                    color={colors.primary}
                  />

                  <Text
                    style={[
                      styles.petName,
                      { color: colors.text },
                    ]}
                  >
                    {pet.name}
                  </Text>

                  {selected && (
                    <Ionicons
                      name="checkmark-circle"
                      size={20}
                      color={colors.primary}
                    />
                  )}
                </Pressable>
              );
            })}
          </View>
        )}

        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Informasi Perawatan
        </Text>

        <Text style={[styles.label, { color: colors.subtitle }]}>
          Nama perawatan
        </Text>

        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder="Contoh: Grooming bulanan"
          placeholderTextColor={colors.subtitle}
          style={inputStyle}
        />

        <Text style={[styles.label, { color: colors.subtitle }]}>
          Kategori
        </Text>

        <View style={styles.chipContainer}>
          {categories.map((item) => {
            const selected = category === item;

            return (
              <Pressable
                key={item}
                onPress={() => setCategory(item)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: selected
                      ? colors.primary
                      : colors.card,
                    borderColor: selected
                      ? colors.primary
                      : colors.border,
                  },
                ]}
              >
                <Text
                  style={{
                    color: selected ? "#FFFFFF" : colors.subtitle,
                    fontSize: 12,
                    fontWeight: "700",
                  }}
                >
                  {item}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={[styles.label, { color: colors.subtitle }]}>
          Tanggal (YYYY-MM-DD)
        </Text>

        <TextInput
          value={scheduleDate}
          onChangeText={setScheduleDate}
          placeholder="2026-12-15"
          placeholderTextColor={colors.subtitle}
          style={inputStyle}
          keyboardType="numbers-and-punctuation"
          maxLength={10}
        />

        <Text style={[styles.label, { color: colors.subtitle }]}>
          Waktu (HH:mm)
        </Text>

        <TextInput
          value={scheduleTime}
          onChangeText={setScheduleTime}
          placeholder="09:00"
          placeholderTextColor={colors.subtitle}
          style={inputStyle}
          keyboardType="numbers-and-punctuation"
          maxLength={5}
        />

        <Text style={[styles.label, { color: colors.subtitle }]}>
          Lokasi (opsional)
        </Text>

        <TextInput
          value={location}
          onChangeText={setLocation}
          placeholder="Nama klinik atau lokasi"
          placeholderTextColor={colors.subtitle}
          style={inputStyle}
        />

        <Text style={[styles.label, { color: colors.subtitle }]}>
          Catatan (opsional)
        </Text>

        <TextInput
          value={notes}
          onChangeText={setNotes}
          placeholder="Tambahkan catatan perawatan..."
          placeholderTextColor={colors.subtitle}
          style={[
            inputStyle,
            styles.notesInput,
          ]}
          multiline
          textAlignVertical="top"
        />

        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Pengingat
        </Text>

        <Text style={[styles.helper, { color: colors.subtitle }]}>
          Aktifkan satu atau beberapa pengingat. Notifikasi akan dikirim sebelum waktu agenda dimulai.
        </Text>

        <View style={styles.reminderContainer}>
          {reminderOptions.map((option) => {
            const selected = reminders.includes(option.minutes);

            return (
              <Pressable
                key={option.minutes}
                onPress={() => toggleReminder(option.minutes)}
                style={[
                  styles.reminderOption,
                  {
                    backgroundColor: selected
                      ? darkMode
                        ? "#263B55"
                        : "#E5EDF6"
                      : colors.card,
                    borderColor: selected
                      ? colors.primary
                      : colors.border,
                  },
                ]}
              >
                <Ionicons
                  name={selected ? "checkbox" : "square-outline"}
                  size={19}
                  color={colors.primary}
                />

                <Text
                  style={[
                    styles.reminderText,
                    { color: colors.text },
                  ]}
                >
                  {option.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Pengulangan
        </Text>

        <Text style={[styles.helper, { color: colors.subtitle }]}>
          {recurrence === "none"
            ? "Jadwal hanya dibuat satu kali pada tanggal yang dipilih."
            : `Jadwal berulang akan dibuat sebanyak ${getRecurrenceOccurrenceCount(recurrence)} jadwal (termasuk tanggal awal).`}
        </Text>

        <View style={styles.recurrenceContainer}>
          {recurrenceOptions.map((option) => {
            const selected = recurrence === option.value;

            return (
              <Pressable
                key={option.value}
                onPress={() => setRecurrence(option.value)}
                style={[
                  styles.recurrenceOption,
                  {
                    backgroundColor: selected
                      ? darkMode
                        ? "#263B55"
                        : "#E5EDF6"
                      : colors.card,
                    borderColor: selected
                      ? colors.primary
                      : colors.border,
                  },
                ]}
              >
                <Text
                  style={{
                    color: selected
                      ? colors.primary
                      : colors.subtitle,
                    fontSize: 12,
                    fontWeight: "700",
                  }}
                >
                  {option.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Pressable
          onPress={handleSave}
          disabled={saving || selectablePets.length === 0}
          accessibilityRole="button"
          style={[
            styles.saveButton,
            {
              backgroundColor: colors.primary,
              opacity:
                saving || selectablePets.length === 0 ? 0.6 : 1,
            },
          ]}
        >
          {saving ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <>
              <Ionicons
                name="save-outline"
                size={20}
                color="#FFFFFF"
              />

              <Text style={styles.saveButtonText}>
                Simpan Jadwal
              </Text>
            </>
          )}
        </Pressable>
      </ScrollView>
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
    paddingHorizontal: 20,
    paddingTop: 22,
    paddingBottom: 5,
  },
  headerTitle: {
    fontSize: 23,
    fontWeight: "800",
  },
  headerSubtitle: {
    fontSize: 12,
    marginTop: 4,
  },
  content: {
    padding: 20,
    paddingBottom: 50,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "800",
    marginTop: 19,
    marginBottom: 13,
  },
  petList: {
    gap: 9,
  },
  petOption: {
    flexDirection: "row",
    alignItems: "center",
    padding: 15,
    borderRadius: 14,
    borderWidth: 1,
    gap: 12,
  },
  petName: {
    flex: 1,
    fontSize: 13,
    fontWeight: "700",
  },
  emptyPets: {
    padding: 18,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: "center",
  },
  label: {
    fontSize: 12,
    fontWeight: "700",
    marginBottom: 8,
    marginTop: 13,
  },
  input: {
    minHeight: 48,
    borderWidth: 1,
    borderRadius: 13,
    paddingHorizontal: 14,
    fontSize: 13,
  },
  notesInput: {
    minHeight: 100,
    paddingTop: 13,
  },
  chipContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    paddingHorizontal: 13,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
  },
  helper: {
    fontSize: 12,
    lineHeight: 19,
    marginBottom: 12,
  },
  reminderContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 9,
  },
  reminderOption: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingHorizontal: 13,
    paddingVertical: 11,
    borderWidth: 1,
    borderRadius: 12,
  },
  reminderText: {
    fontSize: 12,
    fontWeight: "700",
  },
  recurrenceContainer: {
    gap: 8,
  },
  recurrenceOption: {
    padding: 13,
    borderRadius: 12,
    borderWidth: 1,
  },
  saveButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    borderRadius: 15,
    marginTop: 30,
    gap: 9,
  },
  saveButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
  },
});
