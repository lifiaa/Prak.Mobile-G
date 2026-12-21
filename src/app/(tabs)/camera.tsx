import { useRef, useState } from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Image,
  ActivityIndicator,
  Alert,
  ScrollView,
} from "react-native";
import {
  CameraView,
  useCameraPermissions,
  type CameraType,
} from "expo-camera";
import { Ionicons } from "@expo/vector-icons";
import * as MediaLibrary from "expo-media-library/legacy";

export default function CameraScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [mediaPermission, requestMediaPermission] =
  MediaLibrary.usePermissions();
  const [facing, setFacing] = useState<CameraType>("back");
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [takingPhoto, setTakingPhoto] = useState(false);

  const cameraRef = useRef<CameraView>(null);

  const toggleCamera = () => {
    setFacing((current) =>
      current === "back" ? "front" : "back"
    );
  };

  const takePicture = async () => {
    if (!cameraRef.current || takingPhoto) return;

    try {
      setTakingPhoto(true);

      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.85,
        skipProcessing: false,
      });

      if (photo?.uri) {
        setPhotoUri(photo.uri);
      }
    } catch (error) {
      Alert.alert(
        "Gagal Mengambil Foto",
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan saat mengambil foto."
      );
    } finally {
      setTakingPhoto(false);
    }
  };

  const savePicture = async () => {
    if (!photoUri) {
      Alert.alert("Tidak ada foto", "Ambil foto terlebih dahulu.");
      return;
    }

    try {
      let permission = mediaPermission;

      if (!permission?.granted) {
        permission = await requestMediaPermission();
      }

      if (!permission.granted) {
        Alert.alert(
          "Izin diperlukan",
          "Izinkan PetCare+ mengakses galeri untuk menyimpan foto."
        );
        return;
      }

      const asset = await MediaLibrary.saveToLibraryAsync(photoUri);

      Alert.alert(
        "Berhasil!",
        "Foto berhasil disimpan ke galeri perangkat."
      );

      setPhotoUri(null);
    } catch (error) {
      console.error("Gagal menyimpan foto:", error);
      Alert.alert("Gagal", "Foto tidak berhasil disimpan.");
    }
  };

  const retakePicture = () => {
    setPhotoUri(null);
  };

  if (!permission) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#263F73" />
        <Text style={styles.loadingText}>
          Memeriksa izin kamera...
        </Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.center}>
        <View style={styles.permissionIcon}>
          <Ionicons
            name="camera-outline"
            size={42}
            color="#263F73"
          />
        </View>

        <Text style={styles.title}>
          Izin Kamera Dibutuhkan
        </Text>

        <Text style={styles.description}>
          PetCare+ membutuhkan akses kamera untuk
          mengabadikan momen hewan kesayanganmu.
        </Text>

        <Pressable
          style={styles.primaryButton}
          onPress={requestPermission}
        >
          <Ionicons
            name="camera"
            size={19}
            color="#FFFFFF"
          />
          <Text style={styles.primaryButtonText}>
            Berikan Izin Kamera
          </Text>
        </Pressable>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>
            PetCare+ Camera
          </Text>
          <Text style={styles.headerSubtitle}>
            Abadikan momen hewan kesayanganmu.
          </Text>
        </View>

        <View style={styles.headerIcon}>
          <Ionicons
            name="camera-outline"
            size={25}
            color="#263F73"
          />
        </View>
      </View>

      {/* Camera / Photo Preview */}
      <View style={styles.cameraCard}>
        <View style={styles.cameraHeader}>
          <View style={styles.liveIndicator}>
            <View style={styles.liveDot} />
            <Text style={styles.liveText}>
              {photoUri ? "PHOTO PREVIEW" : "CAMERA ACTIVE"}
            </Text>
          </View>

          {!photoUri && (
            <Pressable
              style={styles.flipButton}
              onPress={toggleCamera}
            >
              <Ionicons
                name="camera-reverse-outline"
                size={22}
                color="#263F73"
              />
            </Pressable>
          )}
        </View>

        <View style={styles.cameraContainer}>
          {photoUri ? (
            <Image
              source={{ uri: photoUri }}
              style={styles.camera}
              resizeMode="cover"
            />
          ) : (
            <CameraView
              ref={cameraRef}
              style={styles.camera}
              facing={facing}
            />
          )}

          {takingPhoto && (
            <View style={styles.captureLoading}>
              <ActivityIndicator
                size="large"
                color="#FFFFFF"
              />
              <Text style={styles.captureLoadingText}>
                Mengambil foto...
              </Text>
            </View>
          )}
        </View>

        {/* Camera Controls */}
        {photoUri ? (
          <View style={styles.previewActions}>
            <Pressable
              style={styles.retakeButton}
              onPress={retakePicture}
            >
              <Ionicons
                name="refresh-outline"
                size={19}
                color="#263F73"
              />
              <Text style={styles.retakeText}>
                Foto Ulang
              </Text>
            </Pressable>

            <Pressable
              style={styles.saveButton}
              onPress={savePicture}
            >
              <Ionicons
                name="checkmark-circle-outline"
                size={19}
                color="#FFFFFF"
              />
              <Text style={styles.saveText}>
                Selesai
              </Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.captureSection}>
            <Text style={styles.captureDescription}>
              Arahkan kamera ke hewan kesayanganmu.
            </Text>

            <Pressable
              style={[
                styles.captureButton,
                takingPhoto && styles.buttonDisabled,
              ]}
              onPress={takePicture}
              disabled={takingPhoto}
            >
              {takingPhoto ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Ionicons
                  name="camera"
                  size={27}
                  color="#FFFFFF"
                />
              )}
            </Pressable>

            <Text style={styles.captureLabel}>
              Ambil Foto
            </Text>
          </View>
        )}
      </View>

      {/* Information */}
      <View style={styles.infoCard}>
        <View style={styles.infoIcon}>
          <Ionicons
            name="paw-outline"
            size={24}
            color="#263F73"
          />
        </View>

        <View style={styles.infoContent}>
          <Text style={styles.infoTitle}>
            Pet Photo Journal
          </Text>

          <Text style={styles.infoDescription}>
            Dokumentasikan momen dan perkembangan
            hewan kesayanganmu melalui foto.
          </Text>
        </View>
      </View>

      <Text style={styles.footerText}>
        PetCare+ · Care for Every Paw
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F3F6FC",
  },
  content: {
    padding: 20,
    paddingBottom: 110,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 28,
    backgroundColor: "#F3F6FC",
  },
  loadingText: {
    color: "#64748B",
    marginTop: 14,
    fontSize: 13,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 22,
  },
  headerTitle: {
    fontSize: 23,
    fontWeight: "800",
    color: "#263F73",
  },
  headerSubtitle: {
    fontSize: 12,
    color: "#7B8798",
    marginTop: 5,
  },
  headerIcon: {
    width: 46,
    height: 46,
    borderRadius: 15,
    backgroundColor: "#E7EDF8",
    justifyContent: "center",
    alignItems: "center",
  },
  cameraCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    elevation: 2,
    shadowColor: "#263F73",
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: {
      width: 0,
      height: 3,
    },
  },
  cameraHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  liveIndicator: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#16A34A",
  },
  liveText: {
    fontSize: 11,
    fontWeight: "800",
    color: "#64748B",
    letterSpacing: 1,
  },
  flipButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "#EAF0FA",
    justifyContent: "center",
    alignItems: "center",
  },
  cameraContainer: {
    height: 390,
    overflow: "hidden",
    borderRadius: 16,
    backgroundColor: "#E2E8F0",
  },
  camera: {
    width: "100%",
    height: "100%",
  },
  captureLoading: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
  },
  captureLoadingText: {
    color: "#FFFFFF",
    fontSize: 13,
    marginTop: 10,
  },
  captureSection: {
    alignItems: "center",
    paddingTop: 22,
    paddingBottom: 8,
  },
  captureDescription: {
    color: "#7B8798",
    fontSize: 12,
    marginBottom: 18,
  },
  captureButton: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: "#263F73",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 5,
    borderColor: "#E7EDF8",
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  captureLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: "#263F73",
    marginTop: 10,
  },
  previewActions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 18,
  },
  retakeButton: {
    flex: 1,
    backgroundColor: "#EAF0FA",
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 7,
  },
  retakeText: {
    color: "#263F73",
    fontSize: 13,
    fontWeight: "700",
  },
  saveButton: {
    flex: 1,
    backgroundColor: "#263F73",
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 7,
  },
  saveText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },
  infoCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 17,
    marginTop: 20,
    borderWidth: 1,
    borderColor: "#E2E8F0",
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
    marginLeft: 13,
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: "#263F73",
  },
  infoDescription: {
    fontSize: 12,
    color: "#8994A5",
    lineHeight: 18,
    marginTop: 5,
  },
  permissionIcon: {
    width: 85,
    height: 85,
    borderRadius: 26,
    backgroundColor: "#EAF0FA",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },
  title: {
    fontSize: 21,
    fontWeight: "800",
    color: "#263F73",
    marginBottom: 10,
  },
  description: {
    fontSize: 13,
    color: "#64748B",
    textAlign: "center",
    lineHeight: 20,
    marginBottom: 22,
  },
  primaryButton: {
    backgroundColor: "#263F73",
    paddingVertical: 15,
    paddingHorizontal: 22,
    borderRadius: 13,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 13,
  },
  footerText: {
    textAlign: "center",
    color: "#94A3B8",
    fontSize: 11,
    fontWeight: "600",
    marginTop: 22,
  },
});
