import React, { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";

type User = {
  id: string;
  email: string;
  name?: string;
  isAdmin?: boolean;
};

type UserContextType = {
  user: User | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  logout: () => Promise<void>;
};

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      if (!supabase) return;
      const { data: { session } } = await supabase.auth.getSession();
      if (!mounted) return;
      if (session?.user) {
        const u = session.user;
        const meta: any = u.user_metadata || {};
        setUser({ id: u.id, email: u.email ?? "", name: meta?.name, isAdmin: !!meta?.is_admin });
      } else {
        setUser(null);
      }
    })();
    if (!supabase) return;
    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        const u = session.user;
        const meta: any = u.user_metadata || {};
        setUser({ id: u.id, email: u.email ?? "", name: meta?.name, isAdmin: !!meta?.is_admin });
      } else {
        setUser(null);
      }
    });
    return () => {
      mounted = false;
      authListener?.subscription.unsubscribe();
    };
  }, []);

  const logout = async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setUser(null);
  };

  return (
    <UserContext.Provider value={{ user, isAuthenticated: !!user, isAdmin: !!user?.isAdmin, logout }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error("useUser must be used within a UserProvider");
  return ctx;
}
