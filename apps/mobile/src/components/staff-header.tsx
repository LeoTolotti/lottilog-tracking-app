import FontAwesome from "@expo/vector-icons/FontAwesome";
import { router } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Colors, Spacing } from "@/constants/theme";
import { useSession } from "@/lib/session";

/** Top bar of the staff area: home, screen title and logout. */
export function StaffHeader({ title }: { title: string }) {
  const { top } = useSafeAreaInsets();
  const { signOut } = useSession();

  async function logout() {
    await signOut();
    router.replace("/login");
  }

  return (
    <View style={[styles.bar, { paddingTop: top + Spacing.two }]}>
      <Pressable accessibilityRole="button" accessibilityLabel="Início" hitSlop={12} onPress={() => router.replace("/")}>
        <FontAwesome name="home" size={22} color={Colors.muted} />
      </Pressable>
      <Text accessibilityRole="header" style={styles.title}>
        {title}
      </Text>
      <Pressable accessibilityRole="button" accessibilityLabel="Sair" hitSlop={12} onPress={logout}>
        <FontAwesome name="sign-out" size={22} color={Colors.muted} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: Colors.inkDeep,
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.three,
  },
  title: { fontSize: 20, fontWeight: "700", color: Colors.surface },
});
