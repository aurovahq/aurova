import React, { createContext, useContext, useState, useEffect } from "react";
import { supabase } from "@/lib/supabaseClient";
import { toast } from "sonner";

type User = {
  id?: string;
  name: string;
  email?: string;
  isAdmin?: boolean;
  isSuperAdmin?: boolean;
  sessionId?: string;
};

type UserContextType = {
  user: User | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isSuperAdmin: boolean;
  login: (userData: User) => void;
  logout: () => void;
  loginAdmin: (name: string, code: string) => Promise<boolean>;
};

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: React.ReactNode }) {
  const STORAGE_KEY = "aurova.user";
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : null;
  });

  // Keep track of active session
  useEffect(() => {
    if (!user?.sessionId || !supabase) return;

    const interval = setInterval(async () => {
      const { error } = await supabase
        .from("admin_sessions")
        .update({ 
          last_active: new Date().toISOString(),
          duration_seconds: Math.floor((Date.now() - new Date(user.id!).getTime()) / 1000) 
        })
        .eq("id", user.sessionId);
      
      if (error) console.error("Failed to update session heart-beat", error);
    }, 30000); // Heartbeat every 30s

    return () => clearInterval(interval);
  }, [user?.sessionId]);

  const loginAdmin = async (name: string, code: string) => {
    if (!supabase) {
      console.error("Supabase client not initialized");
      return false;
    }

    console.log("Attempting login for:", name);

    // Verify code
    const { data: codeData, error: codeError } = await supabase
      .from("admin_codes")
      .select("*")
      .ilike("name", name.trim()) // ilike for case-insensitive
      .eq("code", code.trim())
      .maybeSingle();

    if (codeError) {
      console.error("Database error during code verification:", codeError);
      toast.error(`Database Error: ${codeError.message}`);
      return false;
    }

    if (!codeData) {
      console.warn("No matching admin code found for:", name);
      // DEBUG: Fetch all codes to see what's actually in the database
      const { data: allCodes } = await supabase.from("admin_codes").select("name, code");
      console.log("DEBUG - All available admin codes in DB:", allCodes);
      
      const { count } = await supabase.from("admin_codes").select("*", { count: 'exact', head: true });
      console.log("Total rows in admin_codes table:", count);
      return false;
    }

    console.log("Code verified. Starting session...");

    // Start session
    const { data: sessionData, error: sessionError } = await supabase
      .from("admin_sessions")
      .insert({ admin_name: name.trim(), login_at: new Date().toISOString() })
      .select()
      .maybeSingle();

    if (sessionError) {
      console.error("Failed to start admin session:", sessionError);
      // Even if session fails, we might want to let them in, but for now strict
      return false;
    }

    const userData: User = {
      id: new Date().toISOString(),
      name: name.trim(),
      isAdmin: true,
      isSuperAdmin: !!codeData.is_super,
      sessionId: sessionData?.id
    };

    setUser(userData);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(userData));
    return true;
  };

  const login = (userData: User) => {
    setUser(userData);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(userData));
  };

  const logout = async () => {
    if (user?.sessionId && supabase) {
      // Record logout
      const loginTime = new Date(user.id!).getTime();
      const durationSeconds = Math.floor((Date.now() - loginTime) / 1000);

      await supabase
        .from("admin_sessions")
        .update({ 
          logout_at: new Date().toISOString(),
          duration_seconds: durationSeconds
        })
        .eq("id", user.sessionId);
    }

    if (supabase) {
      await supabase.auth.signOut();
    }
    setUser(null);
    localStorage.removeItem(STORAGE_KEY);
  };

  return (
    <UserContext.Provider value={{ 
      user, 
      isAuthenticated: !!user, 
      isAdmin: !!user?.isAdmin, 
      isSuperAdmin: !!user?.isSuperAdmin,
      login, 
      logout,
      loginAdmin 
    }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error("useUser must be used within a UserProvider");
  return ctx;
}
