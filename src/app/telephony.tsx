
import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  Linking,
  StyleSheet,
  StatusBar,
  ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useTheme } from "../context/ThemeContext";
import { themeColors } from "../styles";

export default function TelephonyScreen() {
  const router = useRouter();
  const [phone, setPhone] = useState("");
  const { darkMode } = useTheme();
  const theme = darkMode ? themeColors.dark : themeColors.light;

  const handleCall = async () => {
    const cleanPhone = phone.trim().replace(/[^0-9+]/g, "");

    if (!cleanPhone) {
      Alert.alert("Perhatian", "Masukkan nomor telepon terlebih dahulu.");
      return;
    }

    const url = `tel:${cleanPhone}`;

    try {
      const supported = await Linking.canOpenURL(url);

      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert("Error", "Fitur panggilan tidak tersedia.");
      }
    } catch {
      Alert.alert("Error", "Tidak dapat membuka aplikasi telepon.");
    }
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.background }]}
      edges={["top"]}
    >
      <StatusBar
        barStyle={darkMode ? "light-content" : "dark-content"}
        backgroundColor={theme.background}
      />

      <View style={[styles.navigation, { borderBottomColor: theme.border }]}>
        <TouchableOpacity
          style={[
            styles.backButton,
            { backgroundColor: theme.card, borderColor: theme.border },
          ]}
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={21} color={theme.text} />
        </TouchableOpacity>

        <View style={styles.brand}>
          <Text style={[styles.brandTitle, { color: theme.text }]}>
            PetCare+
          </Text>
          <Text style={[styles.brandSubtitle, { color: theme.secondary }]}>
            TELEPHONY
          </Text>
        </View>

        <View style={styles.navigationSpacer} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <View style={styles.header}>
          <View>
            <Text style={[styles.eyebrow, { color: theme.secondary }]}>
              PETCARE+ SERVICES
            </Text>
            <Text style={[styles.title, { color: theme.text }]}>
              Telephony
            </Text>
          </View>

          <View style={[styles.headerIcon, { backgroundColor: theme.field }]}>
            <Ionicons name="call-outline" size={23} color={theme.accent} />
          </View>
        </View>

        <View
          style={[
            styles.heroCard,
            { backgroundColor: theme.card, borderColor: theme.border },
          ]}
        >
          <View
            style={[
              styles.heroIcon,
              { backgroundColor: theme.field },
            ]}
          >
            <Ionicons name="medkit" size={43} color={theme.accent} />
          </View>

          <Text style={[styles.heroTitle, { color: theme.text }]}>
            Butuh bantuan dokter?
          </Text>

          <Text style={[styles.heroDescription, { color: theme.subtitle }]}>
            Jangan ragu menghubungi dokter hewan ketika anabul membutuhkan
            pemeriksaan atau penanganan lebih lanjut.
          </Text>

          <View style={[styles.heroFeatures, { borderTopColor: theme.border }]}>
            <View style={styles.featureItem}>
              <Ionicons name="heart-outline" size={18} color={theme.accent} />
              <Text style={[styles.featureText, { color: theme.subtitle }]}>
                Prioritaskan kesehatan
              </Text>
            </View>

            <View style={styles.featureItem}>
              <Ionicons name="call-outline" size={18} color={theme.accent} />
              <Text style={[styles.featureText, { color: theme.subtitle }]}>
                Panggilan langsung
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.formSection}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            Hubungi Dokter Hewan
          </Text>

          <Text style={[styles.sectionDescription, { color: theme.subtitle }]}>
            Masukkan nomor telepon dokter hewan yang ingin dihubungi.
          </Text>

          <View
            style={[
              styles.inputContainer,
              { backgroundColor: theme.card, borderColor: theme.border },
            ]}
          >
            <Ionicons name="call-outline" size={21} color={theme.secondary} />

            <TextInput
              style={[styles.input, { color: theme.fieldText }]}
              placeholder="Contoh: 081234567890"
              placeholderTextColor={theme.placeholder}
              keyboardType="phone-pad"
              value={phone}
              onChangeText={setPhone}
            />

            {phone.length > 0 && (
              <TouchableOpacity onPress={() => setPhone("")}>
                <Ionicons
                  name="close-circle"
                  size={20}
                  color={theme.secondary}
                />
              </TouchableOpacity>
            )}
          </View>

          <TouchableOpacity
            style={[styles.button, { backgroundColor: theme.button }]}
            onPress={handleCall}
            activeOpacity={0.8}
          >
            <Ionicons name="call" size={19} color={theme.buttonText} />
            <Text style={[styles.buttonText, { color: theme.buttonText }]}>
              Hubungi Sekarang
            </Text>
            <Ionicons
              name="arrow-forward"
              size={18}
              color={theme.buttonText}
            />
          </TouchableOpacity>
        </View>

        <View
          style={[
            styles.tipCard,
            { backgroundColor: theme.field, borderColor: theme.border },
          ]}
        >
          <Ionicons
            name="information-circle-outline"
            size={21}
            color={theme.accent}
          />
          <Text style={[styles.tipText, { color: theme.subtitle }]}>
            Pastikan nomor telepon yang dimasukkan benar sebelum melakukan
            panggilan.
          </Text>
        </View>

        <Text style={[styles.footer, { color: theme.secondary }]}>
          PETCARE+ • CARE WITH LOVE
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  navigation: {
    height: 64,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 18,
    borderBottomWidth: 1,
  },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  brand: {
    alignItems: "center",
    justifyContent: "center",
  },
  brandTitle: {
    fontSize: 14,
    fontWeight: "900",
  },
  brandSubtitle: {
    fontSize: 8,
    letterSpacing: 1.5,
    marginTop: 3,
  },
  navigationSpacer: {
    width: 42,
  },
  content: {
    padding: 22,
    paddingBottom: 35,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 28,
  },
  eyebrow: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.5,
  },
  title: {
    fontSize: 27,
    fontWeight: "800",
    marginTop: 5,
  },
  headerIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  heroCard: {
    borderWidth: 1,
    borderRadius: 24,
    padding: 23,
    alignItems: "center",
    marginBottom: 30,
  },
  heroIcon: {
    width: 88,
    height: 88,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 19,
  },
  heroTitle: {
    fontSize: 21,
    fontWeight: "800",
    textAlign: "center",
  },
  heroDescription: {
    fontSize: 13,
    lineHeight: 21,
    textAlign: "center",
    marginTop: 10,
  },
  heroFeatures: {
    width: "100%",
    borderTopWidth: 1,
    marginTop: 22,
    paddingTop: 17,
    gap: 13,
  },
  featureItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  featureText: {
    fontSize: 12,
    fontWeight: "600",
  },
  formSection: {
    marginBottom: 23,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
  },
  sectionDescription: {
    fontSize: 13,
    lineHeight: 20,
    marginTop: 7,
    marginBottom: 17,
  },
  inputContainer: {
    height: 57,
    borderRadius: 15,
    borderWidth: 1,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  input: {
    flex: 1,
    fontSize: 15,
  },
  button: {
    height: 56,
    borderRadius: 15,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    marginTop: 15,
  },
  buttonText: {
    fontSize: 14,
    fontWeight: "800",
  },
  tipCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    padding: 15,
    borderRadius: 15,
    borderWidth: 1,
    gap: 10,
  },
  tipText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 19,
  },
  footer: {
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.5,
    textAlign: "center",
    marginTop: 35,
  },
});
