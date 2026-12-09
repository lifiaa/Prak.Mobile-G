
import { useState, useEffect } from "react";
import { View, Text, StyleSheet } from "react-native";
import { Accelerometer } from "expo-sensors";

export default function SensorScreen() {
  const [data, setData] = useState({
    x: 0,
    y: 0,
    z: 0,
  });

  const [available, setAvailable] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let subscription: ReturnType<
      typeof Accelerometer.addListener
    > | null = null;

    let isActive = true;

    const startSensor = async () => {
      try {
        const result = await Accelerometer.isAvailableAsync();

        // Pastikan komponen masih aktif
        if (!isActive) return;

        setAvailable(result);

        if (!result) return;

        Accelerometer.setUpdateInterval(500);

        subscription = Accelerometer.addListener((measurement) => {
          if (isActive) {
            setData(measurement);
          }
        });
      } catch (err) {
        console.error("Gagal mengakses sensor:", err);

        if (isActive) {
          setAvailable(false);
          setError("Terjadi kesalahan saat mengakses accelerometer.");
        }
      }
    };

    startSensor();

    return () => {
      isActive = false;
      subscription?.remove();
    };
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>PetCare Sensor</Text>
      <Text style={styles.subtitle}>Accelerometer</Text>

      {available === null ? (
        <Text>Memeriksa sensor...</Text>
      ) : error ? (
        <Text>{error}</Text>
      ) : available ? (
        <>
          <Text style={styles.status}>
            Sensor berhasil diaktifkan
          </Text>

          <View style={styles.dataContainer}>
            <Text style={styles.dataText}>
              X: {data.x.toFixed(3)}
            </Text>
            <Text style={styles.dataText}>
              Y: {data.y.toFixed(3)}
            </Text>
            <Text style={styles.dataText}>
              Z: {data.z.toFixed(3)}
            </Text>
          </View>
        </>
      ) : (
        <Text>Accelerometer tidak tersedia</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 15,
    padding: 20,
  },
  title: {
    fontSize: 26,
    fontWeight: "bold",
  },
  subtitle: {
    fontSize: 18,
  },
  status: {
    color: "green",
    fontWeight: "600",
  },
  dataContainer: {
    gap: 10,
    padding: 20,
    borderRadius: 12,
    backgroundColor: "#F1F5F9",
  },
  dataText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#263B55",
  },
});
