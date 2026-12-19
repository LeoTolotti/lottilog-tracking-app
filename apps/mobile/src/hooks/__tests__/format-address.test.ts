import type { LocationGeocodedAddress } from "expo-location";

import { formatAddress } from "../use-current-address";

const base: LocationGeocodedAddress = {
  city: null,
  district: null,
  streetNumber: null,
  street: null,
  region: null,
  subregion: null,
  country: null,
  postalCode: null,
  name: null,
  isoCountryCode: null,
  timezone: null,
  formattedAddress: null,
};

describe("formatAddress", () => {
  it("joins street, number and city", () => {
    expect(formatAddress({ ...base, street: "Rua Júlio", streetNumber: "120", city: "Farroupilha" })).toBe(
      "Rua Júlio, 120 - Farroupilha"
    );
  });

  it("falls back to the subregion when there is no city", () => {
    expect(formatAddress({ ...base, street: "RS-122", subregion: "Serra Gaúcha" })).toBe("RS-122 - Serra Gaúcha");
  });

  it("returns null when there is nothing to show", () => {
    expect(formatAddress(base)).toBeNull();
    expect(formatAddress(undefined)).toBeNull();
  });
});
