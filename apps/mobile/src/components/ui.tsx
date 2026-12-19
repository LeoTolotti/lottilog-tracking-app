import {
  ActivityIndicator,
  Keyboard,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  type TextInputProps,
} from "react-native";

import { Colors, Radius, Spacing } from "@/constants/theme";

interface ButtonProps {
  label: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  variant?: "primary" | "secondary";
}

export function Button({ label, onPress, loading, disabled, variant = "primary" }: ButtonProps) {
  const inactive = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: inactive, busy: loading }}
      onPress={() => {
        // Close the keyboard so results and the tab bar stay visible
        Keyboard.dismiss();
        onPress();
      }}
      disabled={inactive}
      style={({ pressed }) => [
        styles.button,
        variant === "secondary" && styles.buttonSecondary,
        (pressed || inactive) && styles.buttonDimmed,
      ]}>
      {loading ? (
        <ActivityIndicator color={Colors.ink} />
      ) : (
        <Text style={styles.buttonLabel}>{label}</Text>
      )}
    </Pressable>
  );
}

export function TextField({ label, ...props }: TextInputProps & { label: string }) {
  return (
    <TextInput
      accessibilityLabel={label}
      placeholder={label}
      placeholderTextColor={Colors.muted}
      autoCapitalize="none"
      autoCorrect={false}
      style={styles.input}
      {...props}
    />
  );
}

/** A result or error line under a form. */
export function Message({ text, tone = "info" }: { text: string | null; tone?: "info" | "error" | "success" }) {
  if (!text) return null;
  return (
    <Text
      accessibilityLiveRegion="polite"
      style={[styles.message, tone === "error" && styles.error, tone === "success" && styles.success]}>
      {text}
    </Text>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: Colors.brand,
    borderRadius: Radius,
    paddingVertical: Spacing.three,
    paddingHorizontal: Spacing.four,
    alignItems: "center",
    minHeight: 52,
    justifyContent: "center",
  },
  buttonSecondary: {
    backgroundColor: Colors.surface,
    borderWidth: 2,
    borderColor: Colors.brand,
  },
  buttonDimmed: { opacity: 0.6 },
  buttonLabel: { fontSize: 18, fontWeight: "700", color: Colors.ink },
  input: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: "#DDDDDD",
    borderRadius: Radius,
    fontSize: 17,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
    color: Colors.ink,
  },
  message: { fontSize: 16, textAlign: "center", color: Colors.ink },
  error: { color: Colors.danger, fontWeight: "600" },
  success: { color: Colors.success, fontWeight: "600" },
});
