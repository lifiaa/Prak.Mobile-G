import { View, Text, Pressable, StyleSheet } from "react-native";

interface Props {
  title: string;
  message: string;
  onClose: () => void;
}

export default function InAppNotification({
  title,
  message,
  onClose,
}: Props) {
  return (
    <View style={styles.container}>
      <View style={styles.icon}>
        <Text style={{ fontSize: 22 }}>🐾</Text>
      </View>

      <View style={styles.content}>
        <Text style={styles.appName}>PETCARE+</Text>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.message}>{message}</Text>
      </View>

      <Pressable onPress={onClose}>
        <Text style={styles.close}>✕</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderRadius: 16,
    marginHorizontal: 16,
    elevation: 5,
    gap: 12,
  },
  icon: {
    backgroundColor: "#E8F0E7",
    width: 45,
    height: 45,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    flex: 1,
  },
  appName: {
    color: "#82917B",
    fontSize: 10,
    fontWeight: "bold",
    letterSpacing: 1,
  },
  title: {
    color: "#304B3D",
    fontSize: 14,
    fontWeight: "bold",
    marginTop: 4,
  },
  message: {
    color: "#777777",
    fontSize: 12,
    marginTop: 3,
  },
  close: {
    color: "#999999",
    fontSize: 16,
  },
});