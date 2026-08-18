import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import * as api from "../lib/api";
import { isOk, type Profile } from "../lib/types";

interface AuthApi {
  profile: Profile | null;
  initializing: boolean;
  isAdmin: boolean;
  signIn: (email: string, password: string) => Promise<{ error?: string; profile?: Profile }>;
  register: (input: api.RegisterInput) => Promise<{ error?: string; profile?: Profile }>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthApi | null>(null);

export const useAuth = (): AuthApi => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    let alive = true;
    api.getSessionProfile().then((p) => {
      if (!alive) return;
      setProfile(p);
      setInitializing(false);
    });
    return () => {
      alive = false;
    };
  }, []);

  const signIn = useCallback(
    async (email: string, password: string): Promise<{ error?: string; profile?: Profile }> => {
      const r = await api.signIn(email, password);
      if (!isOk(r)) return { error: r.error };
      setProfile(r.data);
      return { profile: r.data };
    },
    []
  );

  const register = useCallback(
    async (input: api.RegisterInput): Promise<{ error?: string; profile?: Profile }> => {
      const r = await api.register(input);
      if (!isOk(r)) return { error: r.error };
      setProfile(r.data);
      return { profile: r.data };
    },
    []
  );

  const signOut = useCallback(async () => {
    await api.signOut();
    setProfile(null);
  }, []);

  const refreshProfile = useCallback(async () => {
    const p = await api.getSessionProfile();
    setProfile(p);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        profile,
        initializing,
        isAdmin: profile?.role === "ADMIN",
        signIn,
        register,
        signOut,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
