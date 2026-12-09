
import { supabase } from "./supabase";

interface UploadPetImageOptions {
  uri: string;
  base64?: string | null;
  mimeType?: string | null;
  fileName?: string | null;
}

export const uploadPetImage = async ({
  uri,
  base64,
  mimeType,
  fileName,
}: UploadPetImageOptions): Promise<string> => {
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) throw userError;
  if (!user) throw new Error("Pengguna belum login.");

  let fileData: ArrayBuffer;

  if (base64) {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);

    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }

    fileData = bytes.buffer;
  } else {
    const response = await fetch(uri);

    if (!response.ok) {
      throw new Error("Gagal membaca foto yang dipilih.");
    }

    fileData = await response.arrayBuffer();
  }

  const extension =
    fileName?.split(".").pop()?.toLowerCase() ||
    (mimeType === "image/png"
      ? "png"
      : mimeType === "image/webp"
        ? "webp"
        : "jpg");

  const safeExtension = ["jpg", "jpeg", "png", "webp"].includes(extension)
    ? extension
    : "jpg";

  const contentType =
    mimeType ||
    (safeExtension === "png"
      ? "image/png"
      : safeExtension === "webp"
        ? "image/webp"
        : "image/jpeg");

  const path = `${user.id}/${Date.now()}-${Math.random()
    .toString(36)
    .slice(2)}.${safeExtension}`;

  const { error: uploadError } = await supabase.storage
    .from("pet-images")
    .upload(path, fileData, {
      contentType,
      upsert: false,
    });

  if (uploadError) throw uploadError;

  const { data } = supabase.storage
    .from("pet-images")
    .getPublicUrl(path);

  return data.publicUrl;
};
