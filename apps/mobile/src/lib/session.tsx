import type { PublicUser } from "@lottilog/shared";
import * as SecureStore from "expo-secure-store";
import { createContext, use, useEffect, useState, type ReactNode } from "react";

export interface Session {
  token: string;
  user: PublicUser;
}

// The token lives in the Keychain / Keystore, not in plain AsyncStorage
const KEY = "lottilog.session";

async function loadSession(): Promise<Session | null> {
  const raw = await SecureStore.getItemAsync(KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as Session;
  } catch {
    await SecureStore.deleteItemAsync(KEY);
    return null;
  }
}

interface SessionContextValue {
  session: Session | null;
  /** False until the saved session has been read from secure storage. */
  ready: boolean;
  signIn: (session: Session) => Promise<void>;
  signOut: () => Promise<void>;
}

const SessionContext = createContext<SessionContextValue | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    loadSession()
      .then(setSession)
      .finally(() => setReady(true));
  }, []);

  async function signIn(next: Session) {
    await SecureStore.setItemAsync(KEY, JSON.stringify(next));
    setSession(next);
  }

  async function signOut() {
    await SecureStore.deleteItemAsync(KEY);
    setSession(null);
  }

  return <SessionContext value={{ session, ready, signIn, signOut }}>{children}</SessionContext>;
}

export function useSession(): SessionContextValue {
  const value = use(SessionContext);
  if (!value) throw new Error("useSession() must be used inside <SessionProvider>");
  return value;
}
