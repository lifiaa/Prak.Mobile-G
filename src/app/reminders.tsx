import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { usePets } from "../context/PetContext";
import { useTheme } from "../context/ThemeContext";
import {
  createStandaloneReminder,
  deleteStandaloneReminder,
  getStandaloneReminders,
  type ReminderRecurrence,
  type StandaloneReminder,
} from "../services/standaloneReminderService";

const categories = ["Feeding", "Grooming", "Vaccination", "Medication", "Health", "Other"];
const recurrences: { value: ReminderRecurrence; label: string }[] = [
  { value: "once", label: "Sekali" },
  { value: "daily", label: "Harian" },
  { value: "weekly", label: "Mingguan" },
  { value: "monthly", label: "Bulanan" },
  { value: "yearly", label: "Tahunan" },
];

const localDate = () => {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};

export default function RemindersScreen() {
  const router = useRouter();
  const { pets } = usePets();
  const { darkMode } = useTheme();
  const [items, setItems] = useState<StandaloneReminder[]>([]);
  const [petId, setPetId] = useState("");
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Feeding");
  const [date, setDate] = useState(localDate());
  const [time, setTime] = useState("08:00");
  const [recurrence, setRecurrence] = useState<ReminderRecurrence>("once");
  const [saving, setSaving] = useState(false);

  const palette = {
    background: darkMode ? "#101827" : "#F1F5F9",
    card: darkMode ? "#1B293C" : "#FFFFFF",
    text: darkMode ? "#F1F5F9" : "#101827",
    muted: darkMode ? "#AAB8C9" : "#64748B",
    primary: darkMode ? "#6F9BCB" : "#263B55",
    border: darkMode ? "#3A4B60" : "#CBD5E1",
    input: darkMode ? "#172438" : "#F8FAFC",
  };

  const load = useCallback(async () => {
    try {
      setItems(await getStandaloneReminders());
    } catch (error) {
      console.warn("Gagal memuat pengingat:", error);
    }
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const save = async () => {
    const pet = pets.find((item) => item.id === petId);
    if (!pet) return Alert.alert("Pilih hewan", "Pilih hewan peliharaan terlebih dahulu.");
    if (!title.trim()) return Alert.alert("Judul kosong", "Masukkan nama pengingat.");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) {
      return Alert.alert("Format tidak valid", "Gunakan tanggal YYYY-MM-DD dan waktu HH:mm.");
    }

    setSaving(true);
    try {
      await createStandaloneReminder({
        petId: pet.id,
        petName: pet.name,
        title: title.trim(),
        category,
        date,
        time,
        recurrence,
      });
      setTitle("");
      await load();
      Alert.alert("Berhasil", "Pengingat berhasil disimpan dan notifikasi dijadwalkan.");
    } catch (error) {
      Alert.alert("Gagal menyimpan", error instanceof Error ? error.message : "Terjadi kesalahan.");
    } finally {
      setSaving(false);
    }
  };

  const remove = (item: StandaloneReminder) => {
    Alert.alert("Hapus pengingat?", `Hapus "${item.title}" dan notifikasi terjadwalnya?`, [
      { text: "Batal", style: "cancel" },
      { text: "Hapus", style: "destructive", onPress: async () => {
        await deleteStandaloneReminder(item.id);
        await load();
      }},
    ]);
  };

  const fieldStyle = [styles.input, { backgroundColor: palette.input, color: palette.text, borderColor: palette.border }];

  return (
    <View style={[styles.container, { backgroundColor: palette.background }]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={[styles.back, { backgroundColor: palette.card }]}>
          <Ionicons name="arrow-back" size={21} color={palette.text} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={[styles.heading, { color: palette.text }]}>Pengingat</Text>
          <Text style={[styles.subheading, { color: palette.muted }]}>Buat pengingat mandiri untuk hewanmu</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}>
          <Text style={[styles.sectionTitle, { color: palette.text }]}>Pengingat baru</Text>
          <Text style={[styles.label, { color: palette.muted }]}>Pilih hewan</Text>
          <View style={styles.wrap}>
            {pets.filter((pet) => !pet.isDefault && !!pet.user_id).map((pet) => (
              <Pressable key={pet.id} onPress={() => setPetId(pet.id)} style={[styles.chip, { backgroundColor: petId === pet.id ? palette.primary : palette.input, borderColor: palette.border }]}>
                <Text style={{ color: petId === pet.id ? "#FFFFFF" : palette.text, fontWeight: "700" }}>{pet.name}</Text>
              </Pressable>
            ))}
          </View>

          <Text style={[styles.label, { color: palette.muted }]}>Nama pengingat</Text>
          <TextInput value={title} onChangeText={setTitle} placeholder="Contoh: Beri makan Loopy" placeholderTextColor={palette.muted} style={fieldStyle} />

          <Text style={[styles.label, { color: palette.muted }]}>Kategori</Text>
          <View style={styles.wrap}>
            {categories.map((item) => (
              <Pressable key={item} onPress={() => setCategory(item)} style={[styles.chip, { backgroundColor: category === item ? palette.primary : palette.input, borderColor: palette.border }]}>
                <Text style={{ color: category === item ? "#FFFFFF" : palette.text, fontWeight: "700" }}>{item}</Text>
              </Pressable>
            ))}
          </View>

          <Text style={[styles.label, { color: palette.muted }]}>Tanggal (YYYY-MM-DD)</Text>
          <TextInput value={date} onChangeText={setDate} style={fieldStyle} placeholder="2026-12-25" placeholderTextColor={palette.muted} />
          <Text style={[styles.label, { color: palette.muted }]}>Waktu (HH:mm)</Text>
          <TextInput value={time} onChangeText={setTime} style={fieldStyle} placeholder="08:00" placeholderTextColor={palette.muted} />

          <Text style={[styles.label, { color: palette.muted }]}>Pengulangan</Text>
          <View style={styles.wrap}>
            {recurrences.map((item) => (
              <Pressable key={item.value} onPress={() => setRecurrence(item.value)} style={[styles.chip, { backgroundColor: recurrence === item.value ? palette.primary : palette.input, borderColor: palette.border }]}>
                <Text style={{ color: recurrence === item.value ? "#FFFFFF" : palette.text, fontWeight: "700" }}>{item.label}</Text>
              </Pressable>
            ))}
          </View>

          <Text style={[styles.hint, { color: palette.muted }]}>Pengingat berulang dijadwalkan untuk 12 kejadian berikutnya. Kamu dapat membuat ulang pengingat setelah periode tersebut.</Text>
          <Pressable onPress={save} disabled={saving} style={[styles.save, { backgroundColor: palette.primary, opacity: saving ? 0.6 : 1 }]}>
            {saving ? <ActivityIndicator color="#FFFFFF" /> : <><Ionicons name="notifications-outline" size={18} color="#FFFFFF" /><Text style={styles.saveText}>Simpan Pengingat</Text></>}
          </Pressable>
        </View>

        <Text style={[styles.sectionTitle, { color: palette.text, marginBottom: 12 }]}>Pengingat tersimpan ({items.length})</Text>
        {items.length === 0 ? (
          <View style={[styles.empty, { backgroundColor: palette.card }]}>
            <Ionicons name="notifications-off-outline" size={32} color={palette.muted} />
            <Text style={{ color: palette.muted, marginTop: 8 }}>Belum ada pengingat mandiri.</Text>
          </View>
        ) : items.map((item) => (
          <View key={item.id} style={[styles.item, { backgroundColor: palette.card, borderColor: palette.border }]}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.itemTitle, { color: palette.text }]}>{item.title}</Text>
              <Text style={[styles.itemMeta, { color: palette.muted }]}>{item.petName} · {item.category}</Text>
              <Text style={[styles.itemMeta, { color: palette.muted }]}>{item.date} · {item.time} · {recurrences.find((r) => r.value === item.recurrence)?.label}</Text>
            </View>
            <Pressable onPress={() => remove(item)} hitSlop={10}>
              <Ionicons name="trash-outline" size={20} color="#D9534F" />
            </Pressable>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: "row", alignItems: "center", gap: 13, paddingHorizontal: 20, paddingTop: 18, paddingBottom: 12 },
  back: { width: 42, height: 42, borderRadius: 13, alignItems: "center", justifyContent: "center" },
  heading: { fontSize: 22, fontWeight: "800" },
  subheading: { fontSize: 11, marginTop: 3 },
  content: { padding: 18, paddingBottom: 40 },
  card: { borderRadius: 18, borderWidth: 1, padding: 17, marginBottom: 22 },
  sectionTitle: { fontSize: 17, fontWeight: "800" },
  label: { fontSize: 12, fontWeight: "700", marginTop: 15, marginBottom: 8 },
  input: { minHeight: 46, borderWidth: 1, borderRadius: 12, paddingHorizontal: 13, fontSize: 13 },
  wrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: { borderWidth: 1, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 9 },
  hint: { fontSize: 11, lineHeight: 17, marginTop: 13 },
  save: { marginTop: 18, padding: 14, borderRadius: 12, flexDirection: "row", justifyContent: "center", alignItems: "center", gap: 8 },
  saveText: { color: "#FFFFFF", fontWeight: "800", fontSize: 13 },
  empty: { padding: 25, borderRadius: 16, alignItems: "center" },
  item: { borderWidth: 1, borderRadius: 15, padding: 15, marginBottom: 10, flexDirection: "row", alignItems: "center", gap: 12 },
  itemTitle: { fontSize: 14, fontWeight: "800" },
  itemMeta: { fontSize: 11, marginTop: 5 },
});
