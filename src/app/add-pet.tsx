import { useRef, useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
  Pressable,
  StatusBar,
  TextInput,
  Image,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import CustomButton from "../components/CustomButton";
import CustomInput from "../components/CustomInput";
import { useTheme } from "../context/ThemeContext";
import { themeColors } from "../styles";
import { usePets } from "../context/PetContext";
import type { Pet } from "../types/pet";
import { showMessage } from "../lib/notification";

export default function AddPet() {
  const router = useRouter();
  const { addPet } = usePets();
  const { darkMode } = useTheme();
  const theme = darkMode ? themeColors.dark : themeColors.light;
  const nameInputRef = useRef<TextInput>(null);

  const [name, setName] = useState("");
  const [type, setType] = useState("");
  const [breed, setBreed] = useState("");
  const [age, setAge] = useState("");
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [selectedImageBase64, setSelectedImageBase64] = useState<string | null>(null);
const [selectedImageMimeType, setSelectedImageMimeType] = useState<string | null>(null);
const [selectedImageFileName, setSelectedImageFileName] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/");
    }
  };


  const handlePickImage = async () => {
    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          "Izin Galeri",
          "Izinkan PetCare+ mengakses galeri untuk memilih foto hewan."
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
        base64: true,
      });

      if (!result.canceled && result.assets.length > 0) {
        const asset = result.assets[0];

        setSelectedImage(asset.uri);
        setSelectedImageBase64(asset.base64 ?? null);
        setSelectedImageMimeType(asset.mimeType ?? null);
        setSelectedImageFileName(asset.fileName ?? null);
      }
    } catch (error) {
      console.error("Gagal memilih foto:", error);
      showMessage("Gagal", "Tidak dapat membuka galeri foto.");
    }
  };


  const handleSubmit = async () => {
    if (isSaving) return;

    const cleanName = name.trim();
    const cleanType = type.trim();
    const cleanBreed = breed.trim();
    const cleanAge = age.trim();

    if (!cleanName) {
      showMessage("Validasi", "Nama hewan wajib diisi.");
      nameInputRef.current?.focus();
      return;
    }

    if (cleanName.length < 2 || cleanName.length > 30) {
      showMessage(
        "Validasi",
        "Nama hewan harus terdiri dari 2–30 karakter."
      );
      return;
    }

    if (!/^[a-zA-ZÀ-ÿ\s]+$/.test(cleanName)) {
      showMessage(
        "Validasi",
        "Nama hewan hanya boleh berisi huruf dan spasi."
      );
      return;
    }

    if (cleanType.length < 3) {
      showMessage(
        "Validasi",
        "Jenis hewan wajib diisi, minimal 3 karakter."
      );
      return;
    }

    if (cleanBreed.length < 2) {
      showMessage(
        "Validasi",
        "Ras wajib diisi, minimal 2 karakter."
      );
      return;
    }

    if (!/^\d+$/.test(cleanAge)) {
      showMessage("Validasi", "Umur wajib diisi dengan angka.");
      return;
    }

    const ageNumber = Number(cleanAge);

    if (ageNumber > 100) {
      showMessage("Validasi", "Umur tidak boleh lebih dari 100 tahun.");
      return;
    }

    const ageCategories =
      ageNumber <= 1 ? "Child" : ageNumber < 7 ? "Adult" : "Senior";

    const newPet: Pet = {
      id: "",
      name: cleanName,
      type: cleanType,
      breed: cleanBreed,
      age: ageNumber,
      ageCategories,
      image: selectedImage
        ? { uri: selectedImage }
        : require("../../assets/cats/aya.jpeg"),
      image_url: null,
      description: `${cleanName} adalah ${cleanType.toLowerCase()} yang menjadi bagian dari keluarga PetCare+.`,
    };

    try {
      setIsSaving(true);

      await addPet(newPet, {  base64: selectedImageBase64,
  mimeType: selectedImageMimeType,
  fileName: selectedImageFileName,}

      );

      showMessage("Berhasil", "Hewan berhasil ditambahkan!");
      router.replace("/pets");
    } catch (error) {
      console.error("Gagal menambahkan hewan:", error);

      showMessage(
        "Gagal",
        error instanceof Error
          ? error.message
          : "Data hewan tidak berhasil disimpan. Periksa koneksi dan izin Storage."
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <SafeAreaView
      edges={["top"]}
      style={[
        localStyles.safeArea,
        { backgroundColor: theme.background },
      ]}
    >
      <StatusBar
        barStyle={darkMode ? "light-content" : "dark-content"}
        backgroundColor={theme.background}
      />

      <View
        style={[
          localStyles.header,
          {
            backgroundColor: theme.background,
            borderBottomColor: theme.border,
          },
        ]}
      >
        <Pressable
          onPress={handleBack}
          hitSlop={8}
          style={({ pressed }) => [
            localStyles.headerButton,
            {
              backgroundColor: theme.card,
              borderColor: theme.border,
              opacity: pressed ? 0.7 : 1,
            },
          ]}
        >
          <Ionicons name="arrow-back" size={22} color={theme.text} />
        </Pressable>

        <View style={localStyles.headerTitleContainer}>
          <Text style={[localStyles.headerTitle, { color: theme.text }]}>
            PetCare+
          </Text>
          <Text style={[localStyles.headerSubtitle, { color: theme.subtitle }]}>
            TAMBAH HEWAN
          </Text>
        </View>

        <View style={localStyles.headerButtonPlaceholder} />
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={localStyles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={localStyles.heading}>
          <View
            style={[
              localStyles.headingIcon,
              { backgroundColor: darkMode ? "#26382C" : "#E7F5E8" },
            ]}
          >
            <Ionicons
              name="paw"
              size={34}
              color={darkMode ? "#A8E0BC" : "#287A5B"}
            />
          </View>

          <Text style={[localStyles.title, { color: theme.text }]}>
            Tambah Hewan
          </Text>

          <Text style={[localStyles.subtitle, { color: theme.subtitle }]}>
            Kenalkan teman berbulu baru kamu. Lengkapi informasi
            hewan peliharaanmu di bawah ini.
          </Text>
        </View>

        <View
          style={[
            localStyles.form,
            {
              backgroundColor: theme.card,
              borderColor: theme.border,
            },
          ]}
        >
          <Text style={[localStyles.label, { color: theme.text }]}>
            Foto Hewan
          </Text>

          <View
            style={[
              localStyles.imagePreview,
              {
                backgroundColor: theme.field,
                borderColor: theme.border,
              },
            ]}
          >
            {selectedImage ? (
              <Image
                source={{ uri: selectedImage }}
                style={localStyles.previewImage}
              />
            ) : (
              <View style={localStyles.emptyImage}>
                <Ionicons name="paw" size={42} color={theme.secondary} />
                <Text
                  style={[
                    localStyles.emptyImageText,
                    { color: theme.subtitle },
                  ]}
                >
                  Belum memilih foto
                </Text>
              </View>
            )}
          </View>

          <Pressable
            onPress={handlePickImage}
            style={[
              localStyles.imageButton,
              { backgroundColor: theme.button },
            ]}
          >
            <Ionicons
              name="images-outline"
              size={19}
              color={theme.buttonText}
            />
            <Text
              style={[
                localStyles.imageButtonText,
                { color: theme.buttonText },
              ]}
            >
              {selectedImage ? "Ganti Foto" : "Pilih dari Galeri"}
            </Text>
          </Pressable>

          {selectedImage && (
            <Pressable
              onPress={() => setSelectedImage(null)}
              style={localStyles.removeImageButton}
            >
              <Ionicons name="trash-outline" size={16} color="#D9534F" />
              <Text style={localStyles.removeImageText}>
                Hapus foto pilihan
              </Text>
            </Pressable>
          )}

          <View style={localStyles.field}>
            <Text style={[localStyles.label, { color: theme.text }]}>
              Nama Hewan
            </Text>
            <CustomInput
              ref={nameInputRef}
              style={[
                localStyles.input,
                {
                  backgroundColor: theme.field,
                  color: theme.fieldText,
                  borderColor: theme.border,
                },
              ]}
              placeholder="Masukkan nama hewan"
              placeholderTextColor={theme.placeholder}
              value={name}
              onChangeText={setName}
            />
          </View>

          <View style={localStyles.field}>
            <Text style={[localStyles.label, { color: theme.text }]}>
              Jenis Hewan
            </Text>
            <CustomInput
              style={[
                localStyles.input,
                {
                  backgroundColor: theme.field,
                  color: theme.fieldText,
                  borderColor: theme.border,
                },
              ]}
              placeholder="Contoh: Kucing, Anjing"
              placeholderTextColor={theme.placeholder}
              value={type}
              onChangeText={setType}
            />
          </View>

          <View style={localStyles.field}>
            <Text style={[localStyles.label, { color: theme.text }]}>
              Ras
            </Text>
            <CustomInput
              style={[
                localStyles.input,
                {
                  backgroundColor: theme.field,
                  color: theme.fieldText,
                  borderColor: theme.border,
                },
              ]}
              placeholder="Masukkan ras hewan"
              placeholderTextColor={theme.placeholder}
              value={breed}
              onChangeText={setBreed}
            />
          </View>

          <View style={localStyles.field}>
            <Text style={[localStyles.label, { color: theme.text }]}>
              Umur (tahun)
            </Text>
            <CustomInput
              style={[
                localStyles.input,
                {
                  backgroundColor: theme.field,
                  color: theme.fieldText,
                  borderColor: theme.border,
                },
              ]}
              placeholder="Masukkan umur"
              placeholderTextColor={theme.placeholder}
              value={age}
              onChangeText={setAge}
              keyboardType="numeric"
            />
          </View>

          <CustomButton
            title={isSaving ? "Menyimpan..." : "Tambah Hewan"}
            onPress={handleSubmit}
            style={{ marginTop: 8 }}
          />
        </View>

        <View style={localStyles.footer}>
          <Ionicons
            name="shield-checkmark-outline"
            size={16}
            color={theme.secondary}
          />
          <Text
            style={[
              localStyles.footerText,
              { color: theme.subtitle },
            ]}
          >
            Foto yang kamu unggah akan disimpan secara aman di PetCare+.
            Jika tidak memilih foto, aplikasi akan menggunakan foto
            default sesuai jenis hewan yang didukung.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const localStyles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  header: {
    minHeight: 68,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  headerButton: {
    width: 44,
    height: 44,
    borderRadius: 15,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitleContainer: {
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 15,
    fontWeight: "800",
  },
  headerSubtitle: {
    fontSize: 10,
    letterSpacing: 1.5,
    marginTop: 3,
  },
  headerButtonPlaceholder: {
    width: 44,
    height: 44,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 36,
  },
  heading: {
    alignItems: "center",
    marginBottom: 24,
  },
  headingIcon: {
    width: 68,
    height: 68,
    borderRadius: 23,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 15,
  },
  title: {
    fontSize: 29,
    fontWeight: "900",
    letterSpacing: -0.6,
    textAlign: "center",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 13,
    lineHeight: 21,
    textAlign: "center",
    paddingHorizontal: 8,
  },
  form: {
    borderWidth: 1,
    borderRadius: 22,
    padding: 18,
  },
  field: {
    marginBottom: 17,
  },
  label: {
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 9,
  },
  input: {
    minHeight: 50,
    borderRadius: 14,
    paddingHorizontal: 15,
    fontSize: 15,
    borderWidth: 1,
  },
  imagePreview: {
    width: "100%",
    height: 210,
    borderRadius: 17,
    borderWidth: 1,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  previewImage: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  emptyImage: {
    alignItems: "center",
    gap: 10,
  },
  emptyImageText: {
    fontSize: 12,
    fontWeight: "600",
  },
  imageButton: {
    minHeight: 48,
    borderRadius: 13,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
    marginTop: 12,
    marginBottom: 12,
  },
  imageButtonText: {
    fontSize: 13,
    fontWeight: "800",
  },
  removeImageButton: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 7,
    marginBottom: 20,
  },
  removeImageText: {
    color: "#D9534F",
    fontSize: 12,
    fontWeight: "700",
  },
  footer: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "center",
    gap: 7,
    marginTop: 20,
    paddingHorizontal: 8,
  },
  footerText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 19,
  },
});