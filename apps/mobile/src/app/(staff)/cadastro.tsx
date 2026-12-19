import { Image } from "expo-image";
import { File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";
import { useState } from "react";
import { Alert, StyleSheet, Text, View } from "react-native";

import { FormScreen } from "@/components/screen";
import { StaffHeader } from "@/components/staff-header";
import { Button, Message, TextField } from "@/components/ui";
import { Colors } from "@/constants/theme";
import { useCurrentAddress } from "@/hooks/use-current-address";
import { api } from "@/lib/api";
import { useSession } from "@/lib/session";
import { newTrackingCode } from "@/lib/tracking-code";

interface Created {
  code: string;
  product: string;
  qr: string; // PNG data URL from the API
}

/** Saves the QR data URL as a PNG in the cache and opens the share sheet. */
async function shareQr({ code, qr }: Created) {
  const file = new File(Paths.cache, `${code}.png`);
  if (file.exists) file.delete();
  await file.write(qr.replace(/^data:image\/png;base64,/, ""), { encoding: "base64" });
  await Sharing.shareAsync(file.uri, { mimeType: "image/png", dialogTitle: `Etiqueta ${code}` });
}

export default function Cadastro() {
  const { session } = useSession();
  const { locate, loading: locating, error: locationError } = useCurrentAddress();
  const [product, setProduct] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [created, setCreated] = useState<Created | null>(null);

  async function save(code: string, local: string | undefined) {
    if (!session) return;
    setSaving(true);
    const result = await api.create(session.token, { code, product, local });
    setSaving(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setCreated({ code, product, qr: result.data });
    setProduct("");
  }

  async function confirm() {
    setError(null);
    const code = newTrackingCode();
    const local = (await locate()) ?? undefined;
    Alert.alert(
      "Confirmar cadastro",
      `Código: ${code}\nProduto: ${product}\nLocal: ${local ?? "não informado"}`,
      [
        { text: "Cancelar", style: "cancel" },
        { text: "Cadastrar", onPress: () => save(code, local) },
      ]
    );
  }

  return (
    <View style={styles.flex}>
      <StaffHeader title="Cadastro" />
      <FormScreen>
        {created && (
          <View style={styles.label}>
            <Image source={{ uri: created.qr }} style={styles.qr} accessibilityLabel={`QR code ${created.code}`} />
            <Text style={styles.code}>{created.code}</Text>
            <Text style={styles.product}>{created.product}</Text>
            <Button label="Compartilhar etiqueta" variant="secondary" onPress={() => shareQr(created)} />
          </View>
        )}
        <TextField label="Nome do produto" value={product} onChangeText={setProduct} autoCapitalize="sentences" />
        <Button
          label="Cadastrar"
          onPress={confirm}
          loading={saving || locating}
          disabled={!product.trim()}
        />
        <Message text={error ?? locationError} tone="error" />
      </FormScreen>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  label: { alignItems: "center", gap: 8 },
  qr: { width: 180, height: 180 },
  code: { fontSize: 18, fontWeight: "700", letterSpacing: 1, color: Colors.ink },
  product: { fontSize: 16, color: Colors.muted },
});
