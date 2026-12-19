import { Image } from "expo-image";
import { router } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Colors, Spacing } from "@/constants/theme";
import { useSession } from "@/lib/session";

function HomeButton({ label, image, onPress }: { label: string; image: number; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [styles.tile, pressed && styles.pressed]}>
      <Image source={image} style={styles.image} contentFit="contain" />
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}

export default function Home() {
  const { session } = useSession();
  return (
    <View style={styles.container}>
      <HomeButton
        label={session ? "Área da equipe" : "Login"}
        image={require("@/assets/images/legacy/buttonLogin.png")}
        onPress={() => router.push("/login")}
      />
      <HomeButton
        label="Rastreio"
        image={require("@/assets/images/legacy/buttonRastreio.png")}
        onPress={() => router.push("/rastreio")}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.five,
    backgroundColor: Colors.surface,
  },
  tile: { alignItems: "center", gap: Spacing.two },
  pressed: { opacity: 0.6 },
  image: { width: 120, height: 120 },
  label: { fontSize: 17, fontWeight: "600", color: Colors.ink },
});
