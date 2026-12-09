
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
  FlatList,
  Modal,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useTheme } from "../context/ThemeContext";
import { themeColors } from "../styles";
import * as Contacts from "expo-contacts/legacy";

type DeviceContact = Awaited<
  ReturnType<typeof Contacts.getContactsAsync>
>["data"][number];

export default function TelephonyScreen() {
  const router = useRouter();

  const [phone, setPhone] = useState("");
  const [contacts, setContacts] = useState<DeviceContact[]>([]);
  const [showContacts, setShowContacts] = useState(false);
  const [loadingContacts, setLoadingContacts] = useState(false);
  const [selectedContact, setSelectedContact] =
    useState<DeviceContact | null>(null);

  const { darkMode } = useTheme();
  const theme = darkMode ? themeColors.dark : themeColors.light;

  // Melakukan panggilan telepon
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

  // Mengambil daftar kontak dari perangkat
  const handlePickContact = async () => {
    try {
      setLoadingContacts(true);

      const { status } = await Contacts.requestPermissionsAsync();

      if (status !== "granted") {
        Alert.alert(
          "Izin Diperlukan",
          "Izinkan PetCare+ mengakses kontak untuk memilih nomor dokter hewan."
        );
        return;
      }

      const result = await Contacts.getContactsAsync({
        fields: [
          Contacts.Fields.Name,
          Contacts.Fields.PhoneNumbers,
        ],
        sort: Contacts.SortTypes.FirstName,
      });

      const contactsWithPhone = result.data.filter(
        (contact) =>
          contact.phoneNumbers?.some((item) => item.number)
      );

      setContacts(contactsWithPhone);
      setShowContacts(true);
    } catch (error) {
      console.error("Contact error:", error);
      Alert.alert("Error", "Gagal mengambil daftar kontak.");
    } finally {
      setLoadingContacts(false);
    }
  };

  // Memilih kontak dan mengisi nomor telepon
  const handleSelectContact = (contact: DeviceContact) => {
    const phoneNumber = contact.phoneNumbers?.find(
      (item) => item.number
    )?.number;

    if (!phoneNumber) {
      Alert.alert(
        "Nomor Tidak Ditemukan",
        "Kontak ini tidak memiliki nomor telepon."
      );
      return;
    }

    setSelectedContact(contact);
    setPhone(phoneNumber);
    setShowContacts(false);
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
          <View style={[styles.heroIcon, { backgroundColor: theme.field }]}>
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
            Masukkan nomor telepon atau pilih kontak dokter hewan yang ingin
            dihubungi.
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
              onChangeText={(value) => {
                setPhone(value);
                setSelectedContact(null);
              }}
            />

            {phone.length > 0 && (
              <TouchableOpacity
                onPress={() => {
                  setPhone("");
                  setSelectedContact(null);
                }}
              >
                <Ionicons
                  name="close-circle"
                  size={20}
                  color={theme.secondary}
                />
              </TouchableOpacity>
            )}
          </View>

          {selectedContact && (
            <Text style={[styles.selectedLabel, { color: theme.accent }]}>
              Kontak dipilih: {selectedContact.name}
            </Text>
          )}

          <TouchableOpacity
            style={[
              styles.contactButton,
              { borderColor: theme.border, backgroundColor: theme.card },
            ]}
            onPress={handlePickContact}
            disabled={loadingContacts}
            activeOpacity={0.8}
          >
            {loadingContacts ? (
              <ActivityIndicator size="small" color={theme.accent} />
            ) : (
              <Ionicons name="people-outline" size={20} color={theme.accent} />
            )}

            <Text style={[styles.contactButtonText, { color: theme.text }]}>
              {loadingContacts ? "Memuat Kontak..." : "Pilih dari Kontak"}
            </Text>
          </TouchableOpacity>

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

      {/* Modal Daftar Kontak */}
      <Modal
        visible={showContacts}
        transparent
        animationType="slide"
        onRequestClose={() => setShowContacts(false)}
      >
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.modalContainer,
              { backgroundColor: theme.card },
            ]}
          >
            <View style={styles.modalHeader}>
              <View>
                <Text style={[styles.modalTitle, { color: theme.text }]}>
                  Pilih Kontak
                </Text>
                <Text style={[styles.modalSubtitle, { color: theme.subtitle }]}>
                  Pilih nomor yang ingin dihubungi.
                </Text>
              </View>

              <TouchableOpacity
                onPress={() => setShowContacts(false)}
                style={styles.closeButton}
              >
                <Ionicons name="close" size={23} color={theme.text} />
              </TouchableOpacity>
            </View>

            <FlatList
              data={contacts}
              keyExtractor={(item, index) => item.id ?? String(index)}
              showsVerticalScrollIndicator={false}
              renderItem={({ item }) => {
                const phoneNumber = item.phoneNumbers?.find(
                  (entry) => entry.number
                )?.number;

                return (
                  <TouchableOpacity
                    style={[
                      styles.contactItem,
                      { borderBottomColor: theme.border },
                    ]}
                    onPress={() => handleSelectContact(item)}
                    activeOpacity={0.7}
                  >
                    <View
                      style={[
                        styles.contactIcon,
                        { backgroundColor: theme.field },
                      ]}
                    >
                      <Ionicons
                        name="person"
                        size={20}
                        color={theme.accent}
                      />
                    </View>

                    <View style={{ flex: 1 }}>
                      <Text
                        style={[styles.contactName, { color: theme.text }]}
                      >
                        {item.name || "Tanpa Nama"}
                      </Text>
                      <Text
                        style={[
                          styles.contactNumber,
                          { color: theme.subtitle },
                        ]}
                      >
                        {phoneNumber || "Tidak ada nomor"}
                      </Text>
                    </View>

                    <Ionicons
                      name="chevron-forward"
                      size={19}
                      color={theme.secondary}
                    />
                  </TouchableOpacity>
                );
              }}
              ListEmptyComponent={
                <View style={styles.emptyContainer}>
                  <Ionicons
                    name="person-remove-outline"
                    size={38}
                    color={theme.secondary}
                  />
                  <Text style={[styles.emptyText, { color: theme.subtitle }]}>
                    Tidak ada kontak dengan nomor telepon.
                  </Text>
                </View>
              }
            />
          </View>
        </View>
      </Modal>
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
  selectedLabel: {
    fontSize: 12,
    fontWeight: "600",
    marginTop: 9,
  },
  contactButton: {
    height: 52,
    borderRadius: 15,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    marginTop: 13,
  },
  contactButtonText: {
    fontSize: 14,
    fontWeight: "700",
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

  // Modal kontak
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modalContainer: {
    height: "70%",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 19,
    fontWeight: "800",
  },
  modalSubtitle: {
    fontSize: 12,
    marginTop: 5,
  },
  closeButton: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  contactItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    borderBottomWidth: 1,
    gap: 12,
  },
  contactIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    justifyContent: "center",
    alignItems: "center",
  },
  contactName: {
    fontSize: 14,
    fontWeight: "700",
  },
  contactNumber: {
    fontSize: 12,
    marginTop: 4,
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 45,
    gap: 12,
  },
  emptyText: {
    textAlign: "center",
    fontSize: 13,
  },
});
