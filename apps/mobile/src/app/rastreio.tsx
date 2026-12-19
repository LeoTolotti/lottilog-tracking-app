import { Image } from "expo-image";
import { useState } from "react";
import { StyleSheet } from "react-native";

import { FormScreen } from "@/components/screen";
import { Button, Message, TextField } from "@/components/ui";
import { api } from "@/lib/api";

export default function Rastreio() {
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ text: string; error: boolean } | null>(null);

  async function track() {
    setLoading(true);
    const response = await api.rastreio({ code });
    setLoading(false);
    setResult(response.ok ? { text: response.data, error: false } : { text: response.error, error: true });
  }

  return (
    <FormScreen>
      <Image
        source={require("@/assets/images/legacy/rastreio-icon.png")}
        style={styles.icon}
        contentFit="contain"
      />
      <TextField
        label="Código de rastreio"
        value={code}
        onChangeText={setCode}
        autoCapitalize="characters"
        onSubmitEditing={track}
      />
      <Button label="Rastrear" onPress={track} loading={loading} disabled={!code.trim()} />
      <Message text={result?.text ?? null} tone={result?.error ? "error" : "info"} />
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  icon: { width: 120, height: 120, alignSelf: "center" },
});
