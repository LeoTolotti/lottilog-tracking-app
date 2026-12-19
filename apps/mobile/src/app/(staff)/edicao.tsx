import { CameraView, useCameraPermissions, type BarcodeScanningResult } from "expo-camera";
import { useIsFocused } from "expo-router";
import { useRef, useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { FormScreen } from "@/components/screen";
import { StaffHeader } from "@/components/staff-header";
import { Button, Message, TextField } from "@/components/ui";
import { Colors, Spacing } from "@/constants/theme";
import { useCurrentAddress } from "@/hooks/use-current-address";
import { api } from "@/lib/api";
import { useSession } from "@/lib/session";

export default function Edicao() {
  const { session } = useSession();
  const focused = useIsFocused();
  const [permission, requestPermission] = useCameraPermissions();
  const { locate, loading: locating, error: locationError } = useCurrentAddress();
  const [code, setCode] = useState<string | null>(null);
  const [product, setProduct] = useState("");
  const [local, setLocal] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ text: string; ok: boolean } | null>(null);
  // The camera fires many events per second; handle only the first one
  const handling = useRef(false);

  async function onScanned({ data }: BarcodeScanningResult) {
    if (handling.current || !session) return;
    handling.current = true;
    setCode(data);
    setMessage(null);
    const [found, address] = await Promise.all([
      api.searchProduct(session.token, { code: data }),
      locate(),
    ]);
    if (found.ok) {
      setProduct(found.data.Products[0]?.name ?? "");
      setLocal(address ?? found.data.local ?? "");
    } else {
      setMessage({ text: found.status === 404 ? "Produto não encontrado" : found.error, ok: false });
    }
  }

  function scanAgain() {
    handling.current = false;
    setCode(null);
    setProduct("");
    setLocal("");
    setMessage(null);
  }

  async function save() {
    if (!session || !code) return;
    setSaving(true);
    const result = await api.update(session.token, { code, product, local });
    setSaving(false);
    setMessage(result.ok ? { text: result.data, ok: true } : { text: result.error, ok: false });
  }

  let body;
  if (!permission) {
    body = null;
  } else if (!permission.granted) {
    body = (
      <FormScreen>
        <Text style={styles.text}>A câmera é usada para ler o QR code da etiqueta.</Text>
        <Button label="Permitir câmera" onPress={requestPermission} />
      </FormScreen>
    );
  } else if (!code) {
    body = (
      <View style={styles.flex}>
        {focused && (
          <CameraView
            style={styles.flex}
            facing="back"
            barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
            onBarcodeScanned={onScanned}
          />
        )}
        <Text style={styles.hint}>Aponte para o QR code da etiqueta</Text>
      </View>
    );
  } else {
    body = (
      <FormScreen>
        <Text style={styles.code}>{code}</Text>
        <TextField label="Nome do produto" value={product} onChangeText={setProduct} autoCapitalize="sentences" />
        <TextField label="Localização" value={local} onChangeText={setLocal} autoCapitalize="sentences" />
        <Message text={locationError} tone="error" />
        <Button label="Atualizar" onPress={save} loading={saving || locating} />
        <Button label="Escanear novamente" variant="secondary" onPress={scanAgain} />
        <Message text={message?.text ?? null} tone={message?.ok ? "success" : "error"} />
      </FormScreen>
    );
  }

  return (
    <View style={styles.flex}>
      <StaffHeader title="Edição" />
      {body}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: Colors.inkDeep },
  text: { fontSize: 17, textAlign: "center", color: Colors.ink },
  hint: {
    position: "absolute",
    bottom: Spacing.five * 3,
    alignSelf: "center",
    color: Colors.surface,
    fontSize: 16,
    fontWeight: "600",
  },
  code: { fontSize: 18, fontWeight: "700", letterSpacing: 1, textAlign: "center", color: Colors.ink },
});
