import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter, useFocusEffect } from "expo-router";
import { supabase } from "../../lib/supabase";
import { useTheme } from "../../context/ThemeContext";
import { themeColors } from "../../styles";

interface NotificationItem {
  id: number;
  title: string;
  body: string | null;
  received_at: string;
}

export default function NotificationsScreen() {
  const router = useRouter();
  const { darkMode } = useTheme();
  const theme = darkMode ? themeColors.dark : themeColors.light;
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);

  const loadNotifications = async () => {
    setLoading(true);

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setNotifications([]);
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from("notifications")
      .select("id, title, body, received_at")
      .eq("user_id", user.id)
      .order("received_at", { ascending: false });

    if (error) {
      console.warn("Gagal mengambil notifikasi:", error.message);
    } else {
      setNotifications(data || []);
    }

    setLoading(false);
  };

  useFocusEffect(
    useCallback(() => {
      loadNotifications();
    }, [])
  );

  const deleteNotification = async (id: number) => {
    const { error } = await supabase
      .from("notifications")
      .delete()
      .eq("id", id);

    if (!error) {
      setNotifications((current) =>
        current.filter((item) => item.id !== id)
      );
    }
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <SafeAreaView
      edges={["top"]}
      style={[styles.container, { backgroundColor: theme.background }]}
    >
      <StatusBar
        barStyle={darkMode ? "light-content" : "dark-content"}
        backgroundColor={theme.background}
      />

      <View
        style={[
          styles.navbar,
          { borderBottomColor: theme.border },
        ]}
      >
        <Pressable
          onPress={() => router.back()}
          style={({ pressed }) => [
            styles.backButton,
            {
              backgroundColor: theme.card,
              borderColor: theme.border,
              opacity: pressed ? 0.75 : 1,
            },
          ]}
        >
          <Ionicons name="arrow-back" size={21} color={theme.text} />
        </Pressable>

        <View style={styles.brand}>
          <Text style={[styles.brandTitle, { color: theme.text }]}>
            PetCare+
          </Text>
          <Text style={[styles.brandSubtitle, { color: theme.secondary }]}>
            NOTIFICATIONS
          </Text>
        </View>

        <View style={styles.navbarSpacer} />
      </View>

      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={[styles.eyebrow, { color: theme.secondary }]}>
            INBOX
          </Text>
          <Text style={[styles.heading, { color: theme.text }]}>
            Notifikasi
          </Text>
          <Text style={[styles.subtitle, { color: theme.subtitle }]}>
            Informasi dan pengingat aktivitas hewan peliharaanmu.
          </Text>
        </View>

        <View style={[styles.headerIcon, { backgroundColor: theme.field }]}>
          <Ionicons
            name="notifications-outline"
            size={23}
            color={theme.accent}
          />
        </View>
      </View>

      {loading ? (
        <View style={styles.loadingWrap}>
          <ActivityIndicator size="large" color={theme.accent} />
        </View>
      ) : (
        <FlatList
          data={notifications}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View
              style={[
                styles.empty,
                {
                  backgroundColor: theme.card,
                  borderColor: theme.border,
                },
              ]}
            >
              <View
                style={[
                  styles.emptyIconBox,
                  { backgroundColor: theme.field },
                ]}
              >
                <Ionicons
                  name="notifications-off-outline"
                  size={30}
                  color={theme.accent}
                />
              </View>
              <Text style={[styles.emptyTitle, { color: theme.text }]}>
                Belum ada notifikasi
              </Text>
              <Text style={[styles.emptyText, { color: theme.subtitle }]}>
                Notifikasi yang kamu terima akan muncul di sini.
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <View
              style={[
                styles.card,
                {
                  backgroundColor: theme.card,
                  borderColor: theme.border,
                },
              ]}
            >
              <View style={styles.cardTop}>
                <View
                  style={[
                    styles.iconBox,
                    { backgroundColor: theme.field },
                  ]}
                >
                  <Ionicons
                    name="notifications-outline"
                    size={21}
                    color={theme.accent}
                  />
                </View>

                <View style={styles.cardContent}>
                  <Text style={[styles.title, { color: theme.text }]}>
                    {item.title}
                  </Text>
                  <Text style={[styles.body, { color: theme.subtitle }]}>
                    {item.body}
                  </Text>
                  <Text style={[styles.date, { color: theme.secondary }]}>
                    {formatDate(item.received_at)}
                  </Text>
                </View>
              </View>

              <View
                style={[
                  styles.cardFooter,
                  { borderTopColor: theme.border },
                ]}
              >
                <Pressable
                  onPress={() => deleteNotification(item.id)}
                  style={({ pressed }) => [
                    styles.deleteButton,
                    { opacity: pressed ? 0.7 : 1 },
                  ]}
                  hitSlop={8}
                >
                  <Ionicons name="trash-outline" size={15} color="#D9534F" />
                  <Text style={styles.delete}>Hapus</Text>
                </Pressable>
              </View>
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  navbar: {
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
  navbarSpacer: {
    width: 42,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 22,
    paddingBottom: 18,
    gap: 12,
  },
  headerText: {
    flex: 1,
  },
  eyebrow: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.5,
  },
  heading: {
    fontSize: 27,
    fontWeight: "800",
    marginTop: 5,
  },
  subtitle: {
    fontSize: 13,
    lineHeight: 20,
    marginTop: 6,
  },
  headerIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  loadingWrap: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  list: {
    paddingHorizontal: 20,
    paddingBottom: 30,
  },
  card: {
    borderWidth: 1,
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
  },
  cardTop: {
    flexDirection: "row",
    gap: 12,
  },
  iconBox: {
    width: 43,
    height: 43,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  cardContent: {
    flex: 1,
  },
  title: {
    fontSize: 15,
    fontWeight: "800",
  },
  body: {
    fontSize: 13,
    lineHeight: 20,
    marginTop: 5,
  },
  date: {
    fontSize: 11,
    marginTop: 8,
  },
  cardFooter: {
    borderTopWidth: 1,
    marginTop: 13,
    paddingTop: 10,
    alignItems: "flex-end",
  },
  deleteButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingVertical: 2,
  },
  delete: {
    color: "#D9534F",
    fontSize: 12,
    fontWeight: "700",
  },
  empty: {
    borderWidth: 1,
    borderRadius: 20,
    alignItems: "center",
    marginTop: 40,
    paddingHorizontal: 28,
    paddingVertical: 32,
  },
  emptyIconBox: {
    width: 58,
    height: 58,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "800",
  },
  emptyText: {
    fontSize: 13,
    lineHeight: 20,
    textAlign: "center",
    marginTop: 7,
  },
});
