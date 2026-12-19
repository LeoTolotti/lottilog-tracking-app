import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { FormScreen } from "@/components/screen";
import { StaffHeader } from "@/components/staff-header";
import { Button, Message, TextField } from "@/components/ui";
import { Colors } from "@/constants/theme";
import { api } from "@/lib/api";
import { useSession } from "@/lib/session";

export default function Profile() {
  const { session } = useSession();
  const [senhaAntiga, setSenhaAntiga] = useState("");
  const [novaSenha, setNovaSenha] = useState("");
  const [confNovaSenha, setConfNovaSenha] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ text: string; ok: boolean } | null>(null);

  async function changePassword() {
    if (!session) return;
    setLoading(true);
    // The user comes from the token on the server, never from the body
    const result = await api.verifyPass(session.token, { senhaAntiga, novaSenha, confNovaSenha });
    setLoading(false);
    setMessage(result.ok ? { text: result.data, ok: true } : { text: result.error, ok: false });
    setSenhaAntiga("");
    setNovaSenha("");
    setConfNovaSenha("");
  }

  return (
    <View style={styles.flex}>
      <StaffHeader title="Perfil" />
      <FormScreen>
        <Text style={styles.greeting}>Olá, {session?.user.name}</Text>
        <TextField label="Senha antiga" value={senhaAntiga} onChangeText={setSenhaAntiga} secureTextEntry />
        <TextField label="Nova senha" value={novaSenha} onChangeText={setNovaSenha} secureTextEntry />
        <TextField
          label="Confirmação da nova senha"
          value={confNovaSenha}
          onChangeText={setConfNovaSenha}
          secureTextEntry
        />
        <Button
          label="Trocar senha"
          onPress={changePassword}
          loading={loading}
          disabled={!senhaAntiga || !novaSenha || !confNovaSenha}
        />
        <Message text={message?.text ?? null} tone={message?.ok ? "success" : "error"} />
      </FormScreen>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  greeting: { fontSize: 20, fontWeight: "700", color: Colors.ink, textAlign: "center" },
});
