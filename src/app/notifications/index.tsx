import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useRouter, useFocusEffect } from "expo-router";
import { supabase } from "../../lib/supabase";

interface NotificationItem {
  id: number;
  title: string;
  body: string | null;
  received_at: string;
}

export default function NotificationsScreen() {
  const router = useRouter();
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
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()}>
          <Text style={styles.back}>‹ Kembali</Text>
        </Pressable>
        <Text style={styles.heading}>Notifikasi</Text>
        <Text style={styles.subtitle}>
          Informasi dan pengingat aktivitas hewan peliharaanmu.
        </Text>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#304B3D" />
      ) : (
        <FlatList
          data={notifications}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyIcon}>🔔</Text>
              <Text style={styles.emptyTitle}>Belum ada notifikasi</Text>
              <Text style={styles.emptyText}>
                Notifikasi yang kamu terima akan muncul di sini.
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.cardTop}>
                <Text style={styles.icon}>🔔</Text>
                <View style={styles.cardContent}>
                  <Text style={styles.title}>{item.title}</Text>
                  <Text style={styles.body}>{item.body}</Text>
                  <Text style={styles.date}>
                    {formatDate(item.received_at)}
                  </Text>
                </View>
              </View>

              <Pressable onPress={() => deleteNotification(item.id)}>
                <Text style={styles.delete}>Hapus</Text>
              </Pressable>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F0E7",
  },
  header: {
    paddingHorizontal: 22,
    paddingTop: 55,
    paddingBottom: 22,
  },
  back: {
    color: "#304B3D",
    fontSize: 15,
    marginBottom: 20,
  },
  heading: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#20231F",
  },
  subtitle: {
    color: "#82917B",
    fontSize: 14,
    marginTop: 7,
  },
  list: {
    paddingHorizontal: 18,
    paddingBottom: 30,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  cardTop: {
    flexDirection: "row",
    gap: 12,
  },
  icon: {
    fontSize: 24,
  },
  cardContent: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#20231F",
  },
  body: {
    fontSize: 14,
    color: "#555B54",
    marginTop: 5,
  },
  date: {
    fontSize: 11,
    color: "#82917B",
    marginTop: 9,
  },
  delete: {
    color: "#C45B50",
    fontSize: 13,
    fontWeight: "600",
    textAlign: "right",
    marginTop: 12,
  },
  empty: {
    alignItems: "center",
    marginTop: 100,
    paddingHorizontal: 30,
  },
  emptyIcon: {
    fontSize: 42,
    marginBottom: 12,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#304B3D",
  },
  emptyText: {
    color: "#82917B",
    textAlign: "center",
    marginTop: 8,
  },
});
