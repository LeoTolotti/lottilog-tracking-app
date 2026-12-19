import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";

import { Colors } from "@/constants/theme";
import { usePushRegistration } from "@/hooks/use-push-registration";
import { SessionProvider, useSession } from "@/lib/session";

SplashScreen.preventAutoHideAsync();

function RootStack() {
  const { ready } = useSession();
  usePushRegistration();

  // Keep the splash until we know whether a session was saved
  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);
  if (!ready) return null;

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: Colors.brand },
        headerTintColor: Colors.ink,
        headerTitleStyle: { fontWeight: "700" },
        headerTitleAlign: "center",
        headerBackButtonDisplayMode: "minimal",
        // Info.plist has view-controller-based status bars, so each screen sets its own
        statusBarStyle: "dark",
      }}>
      <Stack.Screen name="index" options={{ title: "LottiLog" }} />
      <Stack.Screen name="login" options={{ headerShown: false, statusBarStyle: "light" }} />
      <Stack.Screen name="rastreio" options={{ title: "Rastreio" }} />
      <Stack.Screen name="(staff)" options={{ headerShown: false, gestureEnabled: false, statusBarStyle: "light" }} />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <SessionProvider>
      <RootStack />
    </SessionProvider>
  );
}
