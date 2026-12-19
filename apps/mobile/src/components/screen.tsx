import type { ReactNode } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet } from "react-native";

import { Colors, Spacing } from "@/constants/theme";

/** Scrollable form page that keeps fields above the keyboard. */
export function FormScreen({ children, dark = false }: { children: ReactNode; dark?: boolean }) {
  return (
    <KeyboardAvoidingView
      style={[styles.flex, { backgroundColor: dark ? Colors.ink : Colors.surface }]}
      behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: {
    flexGrow: 1,
    justifyContent: "center",
    padding: Spacing.four,
    gap: Spacing.three,
  },
});
