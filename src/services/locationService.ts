import * as Location from "expo-location";

export type LocationErrorCode =
  | "PERMISSION_DENIED"
  | "PERMISSION_BLOCKED"
  | "SERVICES_DISABLED"
  | "LOCATION_UNAVAILABLE";

export class LocationServiceError extends Error {
  code: LocationErrorCode;

  constructor(code: LocationErrorCode, message: string) {
    super(message);
    this.name = "LocationServiceError";
    this.code = code;
  }
}

export interface LocationResult {
  latitude: number;
  longitude: number;
  accuracy: number | null;
}

export const getCurrentLocation = async (): Promise<LocationResult> => {
  const existingPermission = await Location.getForegroundPermissionsAsync();

  if (existingPermission.status !== "granted") {
    if (!existingPermission.canAskAgain) {
      throw new LocationServiceError(
        "PERMISSION_BLOCKED",
        "Izin lokasi diblokir. Aktifkan izin lokasi PetCare+ melalui Pengaturan perangkat."
      );
    }

    const requestedPermission = await Location.requestForegroundPermissionsAsync();

    if (requestedPermission.status !== "granted") {
      if (!requestedPermission.canAskAgain) {
        throw new LocationServiceError(
          "PERMISSION_BLOCKED",
          "Izin lokasi diblokir. Aktifkan izin lokasi PetCare+ melalui Pengaturan perangkat."
        );
      }

      throw new LocationServiceError(
        "PERMISSION_DENIED",
        "Izin lokasi belum diberikan. Izinkan akses lokasi agar PetCare+ dapat mengambil koordinat perangkat."
      );
    }
  }

  const servicesEnabled = await Location.hasServicesEnabledAsync();
  if (!servicesEnabled) {
    throw new LocationServiceError(
      "SERVICES_DISABLED",
      "Layanan lokasi (GPS) perangkat sedang nonaktif. Aktifkan GPS melalui Pengaturan perangkat."
    );
  }

  try {
    const location = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });

    return {
      latitude: location.coords.latitude,
      longitude: location.coords.longitude,
      accuracy: location.coords.accuracy ?? null,
    };
  } catch {
    throw new LocationServiceError(
      "LOCATION_UNAVAILABLE",
      "Lokasi perangkat belum dapat diperoleh. Pastikan sinyal GPS stabil lalu coba lagi."
    );
  }
};
