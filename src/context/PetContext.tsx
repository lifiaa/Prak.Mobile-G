import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { Pet } from "../types/pet";
import { supabase } from "../lib/supabase";
import { useAuth } from "./AuthContext";
import { uploadPetImage } from "../lib/petImage";
import { Alert } from "react-native";

interface PetContextType {
  pets: Pet[];
  addPet: (
    pet: Pet,
    imageOptions?: {
      base64?: string | null;
      mimeType?: string | null;
      fileName?: string | null;
    }
) => Promise<void>;
  updatePet: (id: string, pet: Partial<Pet>) => Promise<void>;
  deletePet: (id: string) => Promise<void>;
  isLoading: boolean;
}

const isDog = (type: string) => {
  const normalized = type.toLowerCase();
  return normalized.includes("dog") || normalized.includes("anjing");
};

const isCat = (type: string) => {
  const normalized = type.toLowerCase();
  return normalized.includes("cat") || normalized.includes("kucing");
};

const getDefaultImage = (type: string) => {
  if (isDog(type)) {
    return {
      uri: "https://images.dog.ceo/breeds/retriever-golden/n02099601_100.jpg",
    };
  }

  return require("../../assets/cats/aya.jpeg");
};

const getRandomDogImage = async (): Promise<string> => {
  const response = await fetch(
    "https://dog.ceo/api/breeds/image/random"
  );

  if (!response.ok) {
    throw new Error("Gagal mengambil foto anjing.");
  }

  const result = await response.json();

  if (!result.message) {
    throw new Error("Foto anjing tidak tersedia.");
  }

  return result.message;
};

const getRandomCatImage = async (): Promise<string> => {
  const response = await fetch(
    "https://api.thecatapi.com/v1/images/search"
  );

  if (!response.ok) {
    throw new Error("Gagal mengambil foto kucing.");
  }

  const result = await response.json();

  if (!Array.isArray(result) || !result[0]?.url) {
    throw new Error("Foto kucing tidak tersedia.");
  }

  return result[0].url;
};

const getRandomAnimalImage = async (
  type: string
): Promise<string | null> => {
  try {
    if (isDog(type)) {
      return await getRandomDogImage();
    }

    if (isCat(type)) {
      return await getRandomCatImage();
    }

    return null;
  } catch (error) {
    console.warn("Gagal mengambil foto random:", error);
    return null;
  }
};

const isLocalImage = (uri: string) =>
  uri.startsWith("file://") ||
  uri.startsWith("content://") ||
  uri.startsWith("blob:");

const getImageUri = (image: Pet["image"]): string | null => {
  if (
    image &&
    typeof image === "object" &&
    "uri" in image &&
    typeof image.uri === "string"
  ) {
    return image.uri;
  }

  return null;
};

const PetContext = createContext<PetContextType | undefined>(undefined);

export function PetProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [pets, setPets] = useState<Pet[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    const loadPets = async () => {
      setIsLoading(true);

      if (!user) {
        setPets([]);
        setIsLoading(false);
        return;
      }

      try {
        const { data, error } = await supabase
          .from("pets")
          .select("*")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false });

        if (error) throw error;

        const userPets: Pet[] = await Promise.all(
          (data ?? []).map(async (pet) => {
            let imageUrl: string | null = pet.image_url ?? null;

            if (!imageUrl) {
              imageUrl = await getRandomAnimalImage(pet.type);

              if (imageUrl) {
                const { error: updateError } = await supabase
                  .from("pets")
                  .update({ image_url: imageUrl })
                  .eq("id", pet.id)
                  .eq("user_id", user.id);

                if (updateError) {
                  console.warn(
                    "Gagal menyimpan foto default:",
                    updateError
                  );
                }
              }
            }

            return {
              id: pet.id,
              user_id: pet.user_id,
              name: pet.name,
              type: pet.type,
              breed: pet.breed ?? "",
              age: pet.age ?? 0,
              ageCategories: pet.age_categories ?? "",
              image: imageUrl
                ? { uri: imageUrl }
                : getDefaultImage(pet.type),
              image_url: imageUrl,
              description: pet.description ?? "",
              isDefault: false,
            };
          })
        );

        if (mounted) {
          setPets(userPets);
        }
      } catch (error) {
        console.error("Gagal memuat data hewan:", error);

        if (mounted) {
          setPets([]);
        }
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    };

    loadPets();

    return () => {
      mounted = false;
    };
  }, [user?.id]);

    const addPet = async (
      pet: Pet,
      imageOptions?: {
        base64?: string | null;
        mimeType?: string | null;
        fileName?: string | null;
      }
    ) => {
    if (!user) {
      throw new Error("Pengguna belum login.");
    }

    let imageUrl = pet.image_url ?? null;
    const imageUri = getImageUri(pet.image);

    if (imageUri && isLocalImage(imageUri)) {
      imageUrl = await uploadPetImage({
        uri: imageUri,
        ...imageOptions
      });
    }

    if (!imageUrl) {
      imageUrl = await getRandomAnimalImage(pet.type);
    }

    const { data, error } = await supabase
      .from("pets")
      .insert({
        user_id: user.id,
        name: pet.name,
        type: pet.type,
        breed: pet.breed,
        age: pet.age,
        age_categories: pet.ageCategories,
        image_url: imageUrl,
        description: pet.description,
      })
      .select()
      .single();

    if (error) throw error;

    const newPet: Pet = {
      id: data.id,
      user_id: data.user_id,
      name: data.name,
      type: data.type,
      breed: data.breed ?? "",
      age: data.age ?? 0,
      ageCategories: data.age_categories ?? "",
      image: data.image_url
        ? { uri: data.image_url }
        : getDefaultImage(data.type),
      image_url: data.image_url,
      description: data.description ?? "",
      isDefault: false,
    };

    setPets((currentPets) => [...currentPets, newPet]);
    showPetNotification("add", newPet.name);
  };

  const showPetNotification = (
    action: "add" | "update" | "delete",
    petName: string
  ) => {
    const messages = {
      add: `🐾 ${petName} berhasil ditambahkan!`,
      update: `🐾 Data ${petName} berhasil diperbarui!`,
      delete: `🐾 ${petName} berhasil dihapus!`,
    };

    Alert.alert("PETCARE+", messages[action]);
  };

  const updatePet = async (id: string, pet: Partial<Pet>) => {
    if (!user) {
      throw new Error("Pengguna belum login.");
    }

    const currentPet = pets.find((item) => item.id === id);

    if (!currentPet) {
      throw new Error("Data hewan tidak ditemukan.");
    }

    let imageUrl = currentPet.image_url ?? null;

    if (pet.image_url !== undefined) {
      imageUrl = pet.image_url;
    }

    const imageUri = pet.image ? getImageUri(pet.image) : null;

    if (imageUri && isLocalImage(imageUri)) {
      imageUrl = await uploadPetImage({
        uri: imageUri,
      });
    }

    const updatedType = pet.type ?? currentPet.type;

    const updateData = {
      name: pet.name ?? currentPet.name,
      type: updatedType,
      breed: pet.breed ?? currentPet.breed,
      age: pet.age ?? currentPet.age,
      age_categories:
        pet.ageCategories ?? currentPet.ageCategories,
      image_url: imageUrl,
      description: pet.description ?? currentPet.description,
      updated_at: new Date().toISOString(),
    };

    const { error } = await supabase
      .from("pets")
      .update(updateData)
      .eq("id", id)
      .eq("user_id", user.id);

    if (error) throw error;

    setPets((currentPets) =>
      currentPets.map((item) =>
        item.id === id
          ? {
              ...item,
              ...pet,
              image: imageUrl
                ? { uri: imageUrl }
                : getDefaultImage(updatedType),
              image_url: imageUrl,
              type: updatedType,
            }
          : item
      )
    );
    showPetNotification("update", updateData.name);
  };

  const deletePet = async (id: string) => {
    if (!user) {
      throw new Error("Pengguna belum login.");
    }

    const { error } = await supabase
      .from("pets")
      .delete()
      .eq("id", id)
      .eq("user_id", user.id);

    if (error) throw error;

    setPets((currentPets) =>
      currentPets.filter((item) => item.id !== id)
    );
    showPetNotification("delete", deletePet?.name ?? "Hewan");
  };

  return (
    <PetContext.Provider
      value={{ pets, addPet, updatePet, deletePet, isLoading }}
    >
      {children}
    </PetContext.Provider>
  );
}

export function usePets() {
  const context = useContext(PetContext);

  if (!context) {
    throw new Error("usePets harus digunakan di dalam PetProvider");
  }

  return context;
}
