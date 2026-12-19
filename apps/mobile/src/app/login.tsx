import { Image } from "expo-image";
import * as LocalAuthentication from "expo-local-authentication";
import { router } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { StyleSheet } from "react-native";

import { FormScreen } from "@/components/screen";
import { Button, Message, TextField } from "@/components/ui";
import { api } from "@/lib/api";
import { useSession } from "@/lib/session";

export default function Login() {
  const { session, signIn } = useSession();
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const enterStaffArea = () => router.replace("/profile");

  // A saved session (token only, never the password) is unlocked with biometrics
  const unlockWithBiometrics = useCallback(async () => {
    const [hasHardware, enrolled] = await Promise.all([
      LocalAuthentication.hasHardwareAsync(),
      LocalAuthentication.isEnrolledAsync(),
    ]);
    if (!hasHardware || !enrolled) return;
    const result = await LocalAuthentication.authenticateAsync({ promptMessage: "Entrar no LottiLog" });
    if (result.success) enterStaffArea();
  }, []);

  useEffect(() => {
    if (session) unlockWithBiometrics();
  }, [session, unlockWithBiometrics]);

  async function submit() {
    setLoading(true);
    setError(null);
    const result = await api.login({ name, password });
    setLoading(false);
    setPassword("");
    if (!result.ok) {
      setError(result.status === 401 ? "Usuário ou senha inválidos!" : result.error);
      return;
    }
    await signIn({ token: result.data.token, user: result.data.user });
    enterStaffArea();
  }

  return (
    <FormScreen dark>
      <Image
        source={require("@/assets/images/legacy/logomarca.png")}
        style={styles.logo}
        contentFit="contain"
        accessibilityLabel="LottiLog"
      />
      <Message text={error} tone="error" />
      <TextField label="Usuário" value={name} onChangeText={setName} textContentType="username" />
      <TextField
        label="Senha"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        textContentType="password"
        onSubmitEditing={submit}
      />
      <Button label="Entrar" onPress={submit} loading={loading} disabled={!name || !password} />
      {session && <Button label="Usar biometria" variant="secondary" onPress={unlockWithBiometrics} />}
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  logo: { width: 120, height: 120, alignSelf: "center" },
});
