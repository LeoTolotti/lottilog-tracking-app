import FontAwesome from "@expo/vector-icons/FontAwesome";
import { Redirect, router } from "expo-router";
import { NativeTabs } from "expo-router/native-tabs";
import { useEffect } from "react";
import { Alert, BackHandler } from "react-native";

import { Colors } from "@/constants/theme";
import { useSession } from "@/lib/session";

export default function StaffLayout() {
  const { session } = useSession();

  // Android back button: confirm before leaving the staff area
  useEffect(() => {
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
      Alert.alert("Sair da área da equipe?", undefined, [
        { text: "Não", style: "cancel" },
        { text: "Sim", onPress: () => router.replace("/") },
      ]);
      return true;
    });
    return () => subscription.remove();
  }, []);

  if (!session) return <Redirect href="/login" />;

  return (
    <NativeTabs tintColor={Colors.brand}>
      <NativeTabs.Trigger name="profile">
        <NativeTabs.Trigger.Label>Perfil</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf="person.fill"
          src={<NativeTabs.Trigger.VectorIcon family={FontAwesome} name="user" />}
        />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="cadastro">
        <NativeTabs.Trigger.Label>Cadastro</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf="shippingbox.fill"
          src={<NativeTabs.Trigger.VectorIcon family={FontAwesome} name="archive" />}
        />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="edicao">
        <NativeTabs.Trigger.Label>Edição</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf="qrcode.viewfinder"
          src={<NativeTabs.Trigger.VectorIcon family={FontAwesome} name="qrcode" />}
        />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
