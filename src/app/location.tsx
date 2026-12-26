
import { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  StatusBar,
  ScrollView,
  StyleSheet,
  Linking,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useTheme } from "../context/ThemeContext";
import { themeColors } from "../styles";
import {
  getCurrentLocation,
  LocationServiceError,
  type LocationErrorCode,
} from "../services/locationService";

type LocationCoordinates = {
  latitude: number;
  longitude: number;
  accuracy?: number | null;
};

export default function LocationScreen() {
  const router = useRouter();
  const { darkMode } = useTheme();
  const theme = darkMode ? themeColors.dark : themeColors.light;

  const [location, setLocation] = useState<LocationCoordinates | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [errorCode, setErrorCode] = useState<LocationErrorCode | null>(null);

  const handleOpenSettings = async () => {
    try {
      await Linking.openSettings();
    } catch {
      setError("Tidak dapat membuka Pengaturan perangkat secara otomatis.");
      setErrorCode(null);
    }
  };

  const handleGetLocation = async () => {
    setLoading(true);
    setError("");
    setErrorCode(null);

    try {
      const result = await getCurrentLocation();
      setLocation(result);
    } catch (err) {
      setLocation(null);
      if (err instanceof LocationServiceError) {
        setErrorCode(err.code);
        setError(err.message);
      } else {
        setErrorCode("LOCATION_UNAVAILABLE");
        setError(
          err instanceof Error ? err.message : "Gagal mengambil lokasi"
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const formatCoordinate = (value: number) => value.toFixed(6);

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: theme.background }]}
      edges={["top", "left", "right"]}
    >
      <StatusBar barStyle={darkMode ? "light-content" : "dark-content"} />

      <View
        style={[
          styles.navbar,
          {
            backgroundColor: theme.background,
            borderBottomColor: theme.border,
          },
        ]}
      >
        <TouchableOpacity
          onPress={() => router.back()}
          activeOpacity={0.75}
          style={[
            styles.backButton,
            {
              backgroundColor: theme.card,
              borderColor: theme.border,
            },
          ]}
        >
          <Ionicons name="arrow-back" size={21} color={theme.text} />
        </TouchableOpacity>

        <View style={styles.brand}>
          <Text style={[styles.brandName, { color: theme.text }]}>
            PetCare+
          </Text>
          <Text style={[styles.brandSubtitle, { color: theme.subtitle }]}>
            LOCATION
          </Text>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <View
          style={[
            styles.heroCard,
            {
              backgroundColor: darkMode ? "#1B3552" : "#263B55",
            },
          ]}
        >
          <View style={styles.heroTopRow}>
            <View style={styles.heroIcon}>
              <Ionicons name="navigate" size={27} color="#FFFFFF" />
            </View>

            <View style={styles.liveBadge}>
              <View style={styles.liveDot} />
              <Text style={styles.liveText}>LOCATION SERVICE</Text>
            </View>
          </View>

          <Text style={styles.heroTitle}>Pet Location</Text>
          <Text style={styles.heroDescription}>
            Temukan posisi perangkatmu untuk mendukung layanan berbasis lokasi
            di PetCare+.
          </Text>

          <View style={styles.heroDecorationOne} />
          <View style={styles.heroDecorationTwo} />
        </View>

        <View style={styles.sectionHeading}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            Lokasi Perangkat
          </Text>
          <Text style={[styles.sectionSubtitle, { color: theme.subtitle }]}>
            Gunakan GPS untuk mendapatkan koordinat terkini.
          </Text>
        </View>

        <View
          style={[
            styles.actionCard,
            {
              backgroundColor: theme.card,
              borderColor: theme.border,
            },
          ]}
        >
          <View
            style={[
              styles.locationIconBox,
              {
                backgroundColor: darkMode ? "#263B55" : "#E5EDF6",
              },
            ]}
          >
            <Ionicons
              name="location"
              size={27}
              color={darkMode ? "#BBD5F2" : "#263B55"}
            />
          </View>

          <View style={styles.actionTextContainer}>
            <Text style={[styles.actionTitle, { color: theme.text }]}>
              Ambil lokasi saat ini
            </Text>
            <Text style={[styles.actionDescription, { color: theme.subtitle }]}>
              Pastikan izin akses lokasi perangkat telah diaktifkan.
            </Text>
          </View>

          <TouchableOpacity
            onPress={handleGetLocation}
            disabled={loading}
            activeOpacity={0.8}
            style={[
              styles.locationButton,
              {
                backgroundColor: darkMode ? "#6F9BCB" : "#263B55",
                opacity: loading ? 0.75 : 1,
              },
            ]}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <>
                <Ionicons name="locate" size={18} color="#FFFFFF" />
                <Text style={styles.locationButtonText}>
                  Ambil Lokasi Saya
                </Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        {error !== "" && (
          <View
            style={[
              styles.errorCard,
              {
                backgroundColor: darkMode ? "#3A252B" : "#FFF1F0",
                borderColor: darkMode ? "#75434B" : "#F2C7C3",
              },
            ]}
          >
            <Ionicons
              name="alert-circle-outline"
              size={21}
              color="#D9534F"
            />
            <View style={{ flex: 1 }}>
              <Text style={styles.errorText}>{error}</Text>
              {Platform.OS !== "web" &&
                (errorCode === "PERMISSION_BLOCKED" ||
                  errorCode === "SERVICES_DISABLED") && (
                  <TouchableOpacity
                    onPress={handleOpenSettings}
                    activeOpacity={0.75}
                    style={{ marginTop: 8, alignSelf: "flex-start" }}
                  >
                    <Text
                      style={[
                        styles.errorText,
                        { fontWeight: "800", textDecorationLine: "underline" },
                      ]}
                    >
                      Buka Pengaturan
                    </Text>
                  </TouchableOpacity>
                )}
            </View>
          </View>
        )}

        {location ? (
          <View
            style={[
              styles.resultCard,
              {
                backgroundColor: theme.card,
                borderColor: theme.border,
              },
            ]}
          >
            <View style={styles.resultHeader}>
              <View
                style={[
                  styles.successIcon,
                  {
                    backgroundColor: darkMode ? "#203B56" : "#E5EDF6",
                  },
                ]}
              >
                <Ionicons
                  name="checkmark"
                  size={20}
                  color={darkMode ? "#A9C9EC" : "#263B55"}
                />
              </View>
                
              <View style={styles.resultHeaderText}>
                <Text style={[styles.resultTitle, { color: theme.text }]}>
                  Lokasi Berhasil Ditemukan
                </Text>
                <Text
                  style={[styles.resultSubtitle, { color: theme.subtitle }]}
                >
                  Koordinat GPS perangkatmu
                </Text>
              </View>

              <View style={styles.accuracyBadge}>
                <Text style={styles.accuracyText}>GPS</Text>
              </View>
              <View style={styles.accuracyBadge}>
                <Text style={styles.accuracyText}>
                  {location.accuracy != null
                    ? `${location.accuracy.toFixed(1)} m`
                    : "N/A"}
                </Text>
              </View>
            </View>

            <View
              style={[
                styles.coordinateRow,
                { borderTopColor: theme.border },
              ]}
            >
              <View style={styles.coordinateLabel}>
                <Ionicons
                  name="arrow-up-outline"
                  size={17}
                  color={theme.subtitle}
                />
                <Text
                  style={[styles.coordinateName, { color: theme.subtitle }]}
                >
                  Latitude
                </Text>
              </View>

              <Text style={[styles.coordinateValue, { color: theme.text }]}>
                {formatCoordinate(location.latitude)}
              </Text>
            </View>

            <View
              style={[
                styles.coordinateRow,
                { borderTopColor: theme.border },
              ]}
            >
              <View style={styles.coordinateLabel}>
                <Ionicons
                  name="arrow-forward-outline"
                  size={17}
                  color={theme.subtitle}
                />
                <Text
                  style={[styles.coordinateName, { color: theme.subtitle }]}
                >
                  Longitude
                </Text>
              </View>

              <Text style={[styles.coordinateValue, { color: theme.text }]}>
                {formatCoordinate(location.longitude)}
              </Text>
            </View>

            <View
              style={[
                styles.coordinateRow,
                { borderTopColor: theme.border },
              ]}
            >
              <View style={styles.coordinateLabel}>
                <Ionicons
                  name="arrow-forward-outline"
                  size={17}
                  color={theme.subtitle}
                />
                <Text
                  style={[styles.coordinateName, { color: theme.subtitle }]}
                >
                  Accuracy
                </Text>
              </View>

              <Text style={[styles.coordinateValue, { color: theme.text }]}>
                {location.accuracy != null
                  ? `± ${location.accuracy.toFixed(1)} meter`
                  : "Tidak tersedia"}
              </Text>
            </View>
          </View>
        ) : (
          <View
            style={[
              styles.emptyCard,
              {
                backgroundColor: theme.card,
                borderColor: theme.border,
              },
            ]}
          >
            <View
              style={[
                styles.emptyIcon,
                {
                  backgroundColor: darkMode ? "#263B55" : "#E5EDF6",
                },
              ]}
            >
              <Ionicons
                name="map-outline"
                size={29}
                color={darkMode ? "#BBD5F2" : "#263B55"}
              />
            </View>

            <Text style={[styles.emptyTitle, { color: theme.text }]}>
              Belum ada data lokasi
            </Text>
            <Text style={[styles.emptyDescription, { color: theme.subtitle }]}>
              Tekan tombol Ambil Lokasi Saya untuk menampilkan koordinat
              perangkat di sini.
            </Text>
          </View>
        )}

        <View style={styles.privacyNote}>
          <Ionicons
            name="shield-checkmark-outline"
            size={17}
            color={theme.subtitle}
          />
          <Text style={[styles.privacyText, { color: theme.subtitle }]}>
            Lokasi hanya diambil ketika kamu menekan tombol di atas.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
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
  content: {
    padding: 20,
    paddingBottom: 36,
  },
  heroCard: {
    borderRadius: 24,
    padding: 22,
    minHeight: 205,
    overflow: "hidden",
    marginBottom: 28,
  },
  heroTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  heroIcon: {
    width: 52,
    height: 52,
    borderRadius: 17,
    backgroundColor: "rgba(255,255,255,0.16)",
    alignItems: "center",
    justifyContent: "center",
  },
  liveBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.13)",
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#9BC7F2",
  },
  liveText: {
    color: "#EAF3FC",
    fontSize: 8,
    fontWeight: "800",
    letterSpacing: 1,
  },
  heroTitle: {
    color: "#FFFFFF",
    fontSize: 27,
    fontWeight: "900",
    marginTop: 20,
    letterSpacing: -0.6,
  },
  heroDescription: {
    color: "#D5E1EF",
    fontSize: 12,
    lineHeight: 19,
    marginTop: 7,
    maxWidth: "90%",
  },
  heroDecorationOne: {
    position: "absolute",
    width: 145,
    height: 145,
    borderRadius: 73,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.10)",
    right: -45,
    top: 75,
  },
  heroDecorationTwo: {
    position: "absolute",
    width: 95,
    height: 95,
    borderRadius: 48,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    right: -18,
    top: 100,
  },
  sectionHeading: {
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "900",
  },
  sectionSubtitle: {
    fontSize: 12,
    lineHeight: 18,
    marginTop: 5,
  },
  actionCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 17,
    marginBottom: 18,
  },
  locationIconBox: {
    width: 49,
    height: 49,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 13,
  },
  actionTextContainer: {
    marginBottom: 16,
  },
  actionTitle: {
    fontSize: 15,
    fontWeight: "800",
  },
  actionDescription: {
    fontSize: 11,
    lineHeight: 17,
    marginTop: 5,
  },
  locationButton: {
    minHeight: 49,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 9,
    paddingHorizontal: 15,
  },
  locationButtonText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "800",
  },
  errorCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    marginBottom: 18,
  },
  errorText: {
    color: "#D9534F",
    flex: 1,
    fontSize: 12,
    lineHeight: 18,
  },
  resultCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 17,
    marginBottom: 18,
  },
  resultHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 15,
  },
  successIcon: {
    width: 40,
    height: 40,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 11,
  },
  resultHeaderText: {
    flex: 1,
  },
  resultTitle: {
    fontSize: 13,
    fontWeight: "800",
  },
  resultSubtitle: {
    fontSize: 10,
    marginTop: 4,
  },
  accuracyBadge: {
    backgroundColor: "#E5EDF6",
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 8,
  },
  accuracyText: {
    color: "#263B55",
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 0.7,
  },
  coordinateRow: {
    borderTopWidth: 1,
    paddingTop: 13,
    paddingBottom: 3,
    marginTop: 5,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
  },
  coordinateLabel: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  coordinateName: {
    fontSize: 12,
    fontWeight: "600",
  },
  coordinateValue: {
    fontSize: 12,
    fontWeight: "800",
    fontVariant: ["tabular-nums"],
  },
  emptyCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 23,
    alignItems: "center",
    marginBottom: 18,
  },
  emptyIcon: {
    width: 58,
    height: 58,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 13,
  },
  emptyTitle: {
    fontSize: 14,
    fontWeight: "800",
  },
  emptyDescription: {
    fontSize: 11,
    lineHeight: 18,
    textAlign: "center",
    marginTop: 7,
  },
  privacyNote: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    paddingHorizontal: 8,
    marginTop: 2,
  },
  privacyText: {
    fontSize: 10,
    lineHeight: 16,
    flex: 1,
  },
});
