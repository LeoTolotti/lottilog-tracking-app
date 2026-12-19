const ALPHABET = "0123456789ABCDEFGHJKLMNPQRSTUVWXYZ"; // no I or O: easy to read aloud

/** A new tracking code such as "LL-7K2Q-9XMA-4TBC". */
export function newTrackingCode(random: () => number = Math.random): string {
  const group = () =>
    Array.from({ length: 4 }, () => ALPHABET[Math.floor(random() * ALPHABET.length)]).join("");
  return `LL-${group()}-${group()}-${group()}`;
}
