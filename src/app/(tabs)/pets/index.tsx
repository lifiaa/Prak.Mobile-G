import {
  View,
  Text,
  ScrollView,
  Pressable,
  Image,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { styles, themeColors } from "../../../styles";
import { useTheme } from "../../../context/ThemeContext";
import { usePets } from "../../../context/PetContext";
import { SafeAreaView } from "react-native-safe-area-context";

export default function PetList() {
  const router = useRouter();
  const { darkMode } = useTheme();
  const { pets } = usePets();
  const theme = darkMode ? themeColors.dark : themeColors.light;

  return (
  <SafeAreaView
  edges={["top"]}
    style={{
      flex: 1,
      backgroundColor: theme.background,
    }}
  >
    <View
      style={{
        flex: 1,
        backgroundColor: theme.background,
      }}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          height: 72,
          paddingHorizontal: 20,
          backgroundColor: theme.background,
          zIndex: 10,
        }}
      >
        <View style={styles.brand}>
          <View
            style={[
              styles.logo,
              {
                backgroundColor: darkMode ? "#C0CAD6" : "#263B55",
              },
            ]}
          >
            <Ionicons
              name="paw"
              size={25}
              color={darkMode ? "#101827" : "#FFFFFF"}
            />
          </View>
        </View>
        <View style={{ alignItems: "center" }}>
          <Text
            style={{
              color: theme.text,
              fontSize: 15,
              fontWeight: "800",
              letterSpacing: -0.3,
            }}
          >
            PetCare+
          </Text>
          <Text
            style={{
              color: theme.subtitle,
              fontSize: 10,
              fontWeight: "700",
              letterSpacing: 1.5,
              marginTop: 3,
            }}
          >
            KOLEKSI HEWAN
          </Text>
        </View>

        <Pressable
          onPress={() => router.push("/add-pet")}
          style={({ pressed }) => ({
            width: 44,
            height: 44,
            borderRadius: 15,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: darkMode ? "#6F9BCB" : "#263B55",
            opacity: pressed ? 0.7 : 1,
          })}
        >
          <Ionicons
            name="add"
            size={25}
            color={theme.buttonText}
          />
        </Pressable>
      </View>
      
    <ScrollView
      style={[
        styles.container,
        { backgroundColor: theme.background },
      ]}
      contentContainerStyle={{
        paddingHorizontal: 20,
        paddingTop: 24,
        paddingBottom: 36,
      }}
      showsVerticalScrollIndicator={false}
    >

      {/* JUDUL HALAMAN */}
      <View style={{ marginBottom: 24 }}>
        <Text
          style={{
            color: theme.accent,
            fontSize: 11,
            fontWeight: "800",
            letterSpacing: 2,
            marginBottom: 9,
          }}
        >
          TEMAN BERBULU KAMU
        </Text>

        <Text
          style={{
            color: theme.text,
            fontSize: 30,
            fontWeight: "900",
            letterSpacing: -0.8,
            // marginBottom: 8,
          }}
        >
          Hewan Peliharaan
        </Text>
      </View>

      {/* RINGKASAN JUMLAH HEWAN */}
      {/* <View
        style={{
          backgroundColor: theme.button,
          borderRadius: 24,
          padding: 22,
          marginBottom: 28,
          overflow: "hidden",
        }}
      >
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <View style={{ flex: 1 }}>
            <Text
              style={{
                color: darkMode ? "#262929" : "#CBD5E1",
                fontSize: 11,
                fontWeight: "700",
                letterSpacing: 1.3,
              }}
            >
              TOTAL HEWAN TERDAFTAR
            </Text>

            <View
              style={{
                flexDirection: "row",
                alignItems: "baseline",
                marginTop: 8,
              }}
            >
              <Text
                style={{
                  color: theme.buttonText,
                  fontSize: 38,
                  fontWeight: "900",
                }}
              >
                {pets.length.toString().padStart(2, "0")}
              </Text>
            </View>
          </View>

          <View
            style={{
              width: 62,
              height: 62,
              borderRadius: 21,
              backgroundColor: darkMode
                ? "#34465B"
                : "#40546F",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Ionicons
              name="paw"
              size={31}
              color={theme.buttonText}
            />
          </View>
        </View>
      </View> */}

      {/* DAFTAR HEWAN */}
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 16,
        }}
      >
        <View>
          <Text
            style={{
              color: theme.text,
              fontSize: 19,
              fontWeight: "800",
            }}
          >
            Profil Hewan
          </Text>
          <Text
            style={{
              color: theme.subtitle,
              fontSize: 12,
              marginTop: 4,
            }}
          >
            Pilih kartu untuk melihat detail
          </Text>
        </View>

        <View
          style={{
            backgroundColor: theme.card,
            borderColor: theme.border,
            paddingHorizontal: 11,
            paddingVertical: 7,
            borderRadius: 11,
          }}
        >
          <Text
            style={{
              color: theme.accent,
              fontSize: 12,
              fontWeight: "700",
            }}
          >
            {pets.length} Hewan
          </Text>
        </View>
      </View>

      {pets.length === 0 ? (
        <View
          style={{
            backgroundColor: theme.card,
            // borderWidth: 1,
            borderColor: theme.border,
            borderRadius: 22,
            padding: 28,
            alignItems: "center",
          }}
        >
          <Ionicons
            name="paw-outline"
            size={42}
            color={theme.secondary}
          />
          <Text
            style={{
              color: theme.text,
              fontSize: 16,
              fontWeight: "800",
              marginTop: 14,
            }}
          >
            Belum Ada Hewan
          </Text>
          <Text
            style={{
              color: theme.subtitle,
              fontSize: 13,
              textAlign: "center",
              lineHeight: 20,
              marginTop: 6,
            }}
          >
            Tambahkan hewan peliharaan untuk mulai membuat profil.
          </Text>
        </View>
      ) : (
        <View
          style={{
            flexDirection: "row",
            flexWrap: "wrap",
            justifyContent: "space-between",
            rowGap: 16,
          }}
        >

        {pets.map((pet) => (
          <Pressable
            key={pet.id}
            onPress={() =>
              router.push({
                pathname: "/pets/[id]",
                params: { id: pet.id },
              })
            }
            style={({ pressed }) => ({
              width: "48%",
              backgroundColor: darkMode ? "#1E293B" : "#FFFFFF",
              borderRadius: 22,
              overflow: "hidden",
              opacity: pressed ? 0.88 : 1,
              transform: [{ scale: pressed ? 0.97 : 1 }],
              shadowColor: "grey",
              shadowOffset: { width: 0, height: 5 },
              shadowOpacity: darkMode ? 0.25 : 0.09,
              shadowRadius: 10,
              elevation: 4,
            })}
          >
            <View
              style={{
                flexDirection: "row",
                flexWrap: "wrap",
                justifyContent: "space-between",
                alignItems: "flex-start",
                rowGap: 18,
              }}
            >
              <Image
                source={
                  typeof pet.image === "number"
                    ? pet.image
                    : Array.isArray(pet.image)
                      ? pet.image[0]
                      : pet.image
                }
                
                resizeMode="cover"
                style={{
                  width: "100%",
                  height: 145,
                  backgroundColor: darkMode ? "#334155" : "#E8EDF3",
                }}
              />

              <View
                style={{
                  position: "absolute",
                  top: 10,
                  right: 10,
                  width: 34,
                  height: 34,
                  borderRadius: 17,
                  backgroundColor: "rgba(15, 23, 42, 0.55)",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Ionicons name="paw" size={17} color="#FFFFFF" />
              </View>
            </View>

            <View style={{ paddingHorizontal: 13, paddingVertical: 14 }}>
              <Text
                style={{
                  color: darkMode ? "#F8FAFC" : "#263B55",
                  fontSize: 16,
                  fontWeight: "800",
                  letterSpacing: -0.3,
                }}
                numberOfLines={1}
              >
                {pet.name}
              </Text>

              <Text
                style={{
                  color: darkMode ? "#B0BDCC" : "#718096",
                  fontSize: 12,
                  marginTop: 5,
                }}
                numberOfLines={1}
              >
                {pet.breed || pet.type}
              </Text>

              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginTop: 14,
                }}
              >
                <View style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
                  <Ionicons
                    name="calendar-outline"
                    size={13}
                    color={darkMode ? "#A9C5E3" : "#647F9F"}
                  />
                  <Text
                    style={{
                      color: darkMode ? "#B0BDCC" : "#718096",
                      fontSize: 11,
                      fontWeight: "600",
                    }}
                  >
                    {pet.age} tahun
                  </Text>
                </View>

                <Ionicons
                  name="arrow-forward-circle"
                  size={25}
                  color={darkMode ? "#8BB7E0" : "#263B55"}
                />
              </View>
            </View>
          </Pressable>
        ))}
        </View>
      )}

      {/* TOMBOL TAMBAH HEWAN */}
      {/* <Pressable
        onPress={() => router.push("/add-pet")}
        style={({ pressed }) => ({
          backgroundColor: theme.button,
          minHeight: 57,
          borderRadius: 17,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          marginTop: 26,
          gap: 10,
          opacity: pressed ? 0.75 : 1,
        })}
      >
        <Ionicons
          name="add-circle-outline"
          size={22}
          color={theme.buttonText}
        />
        <Text
          style={{
            color: theme.buttonText,
            fontSize: 15,
            fontWeight: "800",
          }}
        >
          Tambah Hewan
        </Text>
      </Pressable> */}

      {/* FOOTER */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          marginTop: 25,
          gap: 7,
        }}
      >
        <Ionicons
          name="heart"
          size={13}
          color={theme.secondary}
        />
        <Text
          style={{
            color: theme.subtitle,
            fontSize: 11,
          }}
        >
          Dibuat dengan kasih sayang untuk hewan kesayanganmu
        </Text>
      </View>
    </ScrollView>
    </View>
  </SafeAreaView>
  );
}