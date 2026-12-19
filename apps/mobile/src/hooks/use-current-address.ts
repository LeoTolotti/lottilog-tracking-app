import * as Location from "expo-location";
import { useCallback, useState } from "react";

/** "Rua X, 123 - Cidade", from the parts the OS geocoder returns. */
export function formatAddress(address: Location.LocationGeocodedAddress | undefined): string | null {
  if (!address) return null;
  const street = [address.street, address.streetNumber].filter(Boolean).join(", ");
  const city = address.city ?? address.subregion ?? address.region;
  return [street, city].filter(Boolean).join(" - ") || null;
}

/**
 * Reads the phone's position and turns it into a street address with the
 * OS geocoder, so no Google API key is needed.
 */
export function useCurrentAddress() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const locate = useCallback(async (): Promise<string | null> => {
    setLoading(true);
    setError(null);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        setError("Permissão de localização negada");
        return null;
      }
      const { coords } = await Location.getCurrentPositionAsync({});
      const [address] = await Location.reverseGeocodeAsync(coords);
      const text = formatAddress(address);
      if (!text) setError("Endereço não encontrado para esta posição");
      return text;
    } catch {
      setError("Não foi possível obter a localização");
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  return { locate, loading, error };
}
