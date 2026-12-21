import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "../lib/supabase";
import { registerForPushNotifications } from "../lib/pushNotifications";

interface AuthContextType {
  session: Session | null;
  user: User | null;
  isLoading: boolean;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    let authEventReceived = false;
    let registeredUserId: string | null = null;

    const registerToken = async (userId: string) => {
      if (registeredUserId === userId) return;

      registeredUserId = userId;

      try {
        await registerForPushNotifications();
      } catch (error) {
        registeredUserId = null;
        console.warn("Pendaftaran push token gagal:", error);
      }
    };

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      if (!mounted) return;

      authEventReceived = true;
      setSession(newSession);
      setIsLoading(false);

      if (newSession?.user) {
        const userId = newSession.user.id;

        setTimeout(() => {
          if (mounted) {
            registerToken(userId);
          }
        }, 0);
      } else {
        registeredUserId = null;
      }
    });

    const initializeAuth = async () => {
      try {
        const { data, error } = await supabase.auth.getSession();

        if (!mounted) return;

        if (error) {
          console.error("Gagal memuat session:", error.message);
        } else if (!authEventReceived) {
          setSession(data.session);

          if (data.session?.user) {
            registerToken(data.session.user.id);
          }
        }
      } catch (error) {
        console.error("Gagal menginisialisasi autentikasi:", error);
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    };

    initializeAuth();

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      throw error;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        session,
        user: session?.user ?? null,
        isLoading,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth harus digunakan di dalam AuthProvider");
  }

  return context;
}
