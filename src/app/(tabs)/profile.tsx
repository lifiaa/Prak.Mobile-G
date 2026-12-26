import { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  ActivityIndicator,
  ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import { themeColors } from "../../styles";
import { showMessage } from "../../lib/notification";


export default function Profile() {
  const router = useRouter();
  const { user, signOut } = useAuth();
  const { darkMode } = useTheme();
  const theme = darkMode ? themeColors.dark : themeColors.light;
  const [loading, setLoading] = useState(false);

  const fullName = user?.user_metadata?.full_name || "PetCare User";
  const email = user?.email || "Email tidak tersedia";

  const handleLogout = async () => {
    try {
      setLoading(true);
      await signOut();
      router.replace("/login");
    } catch {
      showMessage("Logout Gagal", "Tidak dapat keluar dari akun.");
    } finally {
      setLoading(false);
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

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <View style={styles.header}>
          <View>
            <Text style={[styles.eyebrow, { color: theme.secondary }]}>
              ACCOUNT CENTER
            </Text>
            <Text style={[styles.headerTitle, { color: theme.text }]}>
              My Profile
            </Text>
          </View>

          <View style={[styles.headerIcon, { backgroundColor: theme.field }]}>
            <Ionicons
              name="person-outline"
              size={23}
              color={theme.accent}
            />
          </View>
        </View>

        <View
          style={[
            styles.profileCard,
            { backgroundColor: theme.card, borderColor: theme.border },
          ]}
        >
          <View
            style={[
              styles.avatar,
              { backgroundColor: darkMode ? "#30445D" : "#263B55" },
            ]}
          >
            <Ionicons name="person" size={45} color="#FFFFFF" />

            <View
              style={[
                styles.onlineBadge,
                { borderColor: theme.card },
              ]}
            >
              <Ionicons name="checkmark" size={12} color="#FFFFFF" />
            </View>
          </View>

          <Text style={[styles.name, { color: theme.text }]}>
            {fullName}
          </Text>

          <Text style={[styles.email, { color: theme.subtitle }]}>
            {email}
          </Text>

          <View
            style={[
              styles.memberBadge,
              { backgroundColor: theme.field },
            ]}
          >
            <Ionicons
              name="shield-checkmark-outline"
              size={14}
              color={theme.accent}
            />
            <Text style={[styles.memberText, { color: theme.accent }]}>
              PetCare+ Member
            </Text>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            Account Information
          </Text>

          <Ionicons
            name="information-circle-outline"
            size={20}
            color={theme.secondary}
          />
        </View>

        <View
          style={[
            styles.infoCard,
            { backgroundColor: theme.card, borderColor: theme.border },
          ]}
        >
          <View style={styles.infoRow}>
            <View style={[styles.infoIcon, { backgroundColor: theme.field }]}>
              <Ionicons
                name="person-outline"
                size={21}
                color={theme.accent}
              />
            </View>

            <View style={styles.infoContent}>
              <Text style={[styles.label, { color: theme.subtitle }]}>
                Full Name
              </Text>
              <Text style={[styles.value, { color: theme.text }]}>
                {fullName}
              </Text>
            </View>
          </View>

          <View style={[styles.divider, { backgroundColor: theme.border }]} />

          <View style={styles.infoRow}>
            <View style={[styles.infoIcon, { backgroundColor: theme.field }]}>
              <Ionicons
                name="mail-outline"
                size={21}
                color={theme.accent}
              />
            </View>

            <View style={styles.infoContent}>
              <Text style={[styles.label, { color: theme.subtitle }]}>
                Email Address
              </Text>
              <Text style={[styles.value, { color: theme.text }]}>
                {email}
              </Text>
            </View>
          </View>

          <View style={[styles.divider, { backgroundColor: theme.border }]} />

          <View style={styles.infoRow}>
            <View style={[styles.infoIcon, { backgroundColor: theme.field }]}>
              <Ionicons
                name="lock-closed-outline"
                size={21}
                color={theme.accent}
              />
            </View>

            <View style={styles.infoContent}>
              <Text style={[styles.label, { color: theme.subtitle }]}>
                Account Status
              </Text>
              <Text style={[styles.value, { color: "#22A06B" }]}>
                Active
              </Text>
            </View>

            <Ionicons
              name="checkmark-circle"
              size={20}
              color="#22A06B"
            />
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            Notifications
          </Text>

          <Ionicons
            name="notifications-outline"
            size={20}
            color={theme.secondary}
          />
        </View>

        <View
          style={[
            styles.infoCard,
            { backgroundColor: theme.card, borderColor: theme.border },
          ]}
        >
          <TouchableOpacity
            style={styles.infoRow}
            onPress={() => router.push("/notifications/push")}
            activeOpacity={0.75}
          >
            <View style={[styles.infoIcon, { backgroundColor: theme.field }]}>
              <Ionicons
                name="paper-plane-outline"
                size={21}
                color={theme.accent}
              />
            </View>

            <View style={styles.infoContent}>
              <Text style={[styles.value, { color: theme.text }]}>
                Push Notification & Diagnostics
              </Text>
              <Text style={[styles.label, { color: theme.subtitle }]}>
                Registrasi token dan uji notifikasi jarak jauh
              </Text>
            </View>

            <Ionicons
              name="chevron-forward"
              size={20}
              color={theme.secondary}
            />
          </TouchableOpacity>
        </View>

        <View
          style={[
            styles.noteCard,
            { backgroundColor: theme.field, borderColor: theme.border },
          ]}
        >
          <Ionicons
            name="paw-outline"
            size={22}
            color={theme.accent}
          />

          <View style={styles.noteContent}>
            <Text style={[styles.noteTitle, { color: theme.text }]}>
              Made for your beloved pets
            </Text>

            <Text style={[styles.noteDescription, { color: theme.subtitle }]}>
              Kelola kebutuhan dan kesehatan hewan kesayanganmu bersama
              PetCare+.
            </Text>
          </View>
        </View>

        <TouchableOpacity
          style={[styles.logoutButton, { backgroundColor: theme.button }]}
          onPress={handleLogout}
          disabled={loading}
          activeOpacity={0.8}
        >
          {loading ? (
            <ActivityIndicator color={theme.buttonText} />
          ) : (
            <>
              <Ionicons
                name="log-out-outline"
                size={20}
                color={theme.buttonText}
              />
              <Text style={[styles.logoutText, { color: theme.buttonText }]}>
                Logout
              </Text>
              <Ionicons
                name="arrow-forward"
                size={18}
                color={theme.buttonText}
              />
            </>
          )}
        </TouchableOpacity>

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
  content: {
    padding: 22,
    paddingBottom: 35,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 25,
  },
  eyebrow: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.5,
  },
  headerTitle: {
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
  profileCard: {
    borderWidth: 1,
    borderRadius: 23,
    padding: 25,
    alignItems: "center",
    marginBottom: 30,
  },
  avatar: {
    width: 95,
    height: 95,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  onlineBadge: {
    position: "absolute",
    right: -3,
    bottom: -3,
    width: 25,
    height: 25,
    borderRadius: 13,
    backgroundColor: "#22A06B",
    borderWidth: 3,
    alignItems: "center",
    justifyContent: "center",
  },
  name: {
    fontSize: 22,
    fontWeight: "800",
    marginTop: 18,
  },
  email: {
    fontSize: 13,
    marginTop: 6,
  },
  memberBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 20,
    marginTop: 17,
  },
  memberText: {
    fontSize: 11,
    fontWeight: "700",
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 13,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "800",
  },
  infoCard: {
    borderWidth: 1,
    borderRadius: 20,
    padding: 17,
    marginBottom: 20,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
    paddingVertical: 9,
  },
  infoIcon: {
    width: 43,
    height: 43,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  infoContent: {
    flex: 1,
  },
  label: {
    fontSize: 11,
    fontWeight: "500",
  },
  value: {
    fontSize: 14,
    fontWeight: "700",
    marginTop: 5,
  },
  divider: {
    height: 1,
    marginVertical: 10,
  },
  noteCard: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 17,
    padding: 16,
    gap: 13,
    marginBottom: 25,
  },
  noteContent: {
    flex: 1,
  },
  noteTitle: {
    fontSize: 13,
    fontWeight: "800",
  },
  noteDescription: {
    fontSize: 11,
    lineHeight: 17,
    marginTop: 5,
  },
  logoutButton: {
    height: 55,
    borderRadius: 15,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  logoutText: {
    fontSize: 14,
    fontWeight: "800",
  },
  footer: {
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.5,
    textAlign: "center",
    marginTop: 30,
  },
});
