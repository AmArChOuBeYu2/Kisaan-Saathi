'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client';
import { FarmerProfile } from '@/types';

interface AuthContextType {
  user: any | null;
  profile: FarmerProfile | null;
  loading: boolean;
  isConfigured: boolean;
  signIn: (email: string, pass: string) => Promise<{ error: string | null }>;
  signUp: (email: string, pass: string, name: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  updateProfile: (data: Partial<FarmerProfile>) => Promise<{ success: boolean; error?: string }>;
}

const DEFAULT_PROFILE: FarmerProfile = {
  id: 'guest-farmer',
  user_id: 'guest-farmer',
  full_name: 'Guest Farmer / अतिथि किसान',
  preferred_language: 'en',
  state: 'Haryana',
  district: 'Karnal',
  village: 'Nilokheri',
  farm_size: 4,
  farm_size_unit: 'acres',
  crops: [
    { name: 'Wheat', stage: 'vegetative' },
    { name: 'Rice', stage: 'harvesting' },
  ],
  irrigation_method: 'drip',
  soil_type: 'alluvial',
  equipment_budget: 50000,
};

const AuthContext = createContext<AuthContextType>({
  user: null,
  profile: null,
  loading: true,
  isConfigured: false,
  signIn: async () => ({ error: null }),
  signUp: async () => ({ error: null }),
  signOut: async () => {},
  updateProfile: async () => ({ success: true }),
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<any | null>(null);
  const [profile, setProfile] = useState<FarmerProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [isConfigured, setIsConfigured] = useState<boolean>(false);

  useEffect(() => {
    const configured = isSupabaseConfigured();
    setIsConfigured(configured);

    if (configured) {
      const supabase = createClient();
      if (supabase) {
        // Get initial session
        supabase.auth.getSession().then(({ data: { session } }) => {
          if (session?.user) {
            setUser(session.user);
            fetchProfile(session.user.id, supabase);
          } else {
            loadLocalProfile();
            setLoading(false);
          }
        }).catch(() => {
          loadLocalProfile();
          setLoading(false);
        });

        // Listen for auth state changes
        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
          if (session?.user) {
            setUser(session.user);
            fetchProfile(session.user.id, supabase);
          } else {
            setUser(null);
            loadLocalProfile();
          }
          setLoading(false);
        });

        return () => {
          subscription.unsubscribe();
        };
      }
    } else {
      loadLocalProfile();
      setLoading(false);
    }
  }, []);

  const loadLocalProfile = () => {
    try {
      const local = localStorage.getItem('kisan_farmer_profile');
      if (local) {
        setProfile(JSON.parse(local));
      } else {
        setProfile(DEFAULT_PROFILE);
      }
    } catch {
      setProfile(DEFAULT_PROFILE);
    }
  };

  const fetchProfile = async (userId: string, supabase: any) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (!error && data) {
        setProfile(data);
      } else {
        loadLocalProfile();
      }
    } catch {
      loadLocalProfile();
    } finally {
      setLoading(false);
    }
  };

  const signIn = async (email: string, pass: string): Promise<{ error: string | null }> => {
    if (!isConfigured) {
      // Local demo mock login
      setUser({ id: 'demo-user-123', email });
      return { error: null };
    }
    const supabase = createClient();
    if (!supabase) return { error: "Supabase client not initialized" };
    const { error } = await supabase.auth.signInWithPassword({ email, password: pass });
    return { error: error ? error.message : null };
  };

  const signUp = async (email: string, pass: string, name: string): Promise<{ error: string | null }> => {
    if (!isConfigured) {
      setUser({ id: 'demo-user-123', email });
      const newProf: FarmerProfile = {
        ...DEFAULT_PROFILE,
        full_name: name,
      };
      setProfile(newProf);
      try {
        localStorage.setItem('kisan_farmer_profile', JSON.stringify(newProf));
      } catch {}
      return { error: null };
    }
    const supabase = createClient();
    if (!supabase) return { error: "Supabase client not initialized" };
    const { data, error } = await supabase.auth.signUp({
      email,
      password: pass,
      options: { data: { full_name: name } },
    });

    if (error) return { error: error.message };

    if (data.user) {
      // Create initial profile in database
      await supabase.from('profiles').upsert({
        id: data.user.id,
        full_name: name,
        preferred_language: 'en',
      });
    }

    return { error: null };
  };

  const signOut = async () => {
    if (isConfigured) {
      const supabase = createClient();
      if (supabase) await supabase.auth.signOut();
    }
    setUser(null);
    loadLocalProfile();
  };

  const updateProfile = async (data: Partial<FarmerProfile>): Promise<{ success: boolean; error?: string }> => {
    const updated = { ...(profile || DEFAULT_PROFILE), ...data, updated_at: new Date().toISOString() };
    setProfile(updated);
    try {
      localStorage.setItem('kisan_farmer_profile', JSON.stringify(updated));
    } catch {}

    if (isConfigured && user) {
      const supabase = createClient();
      if (supabase) {
        const { error } = await supabase
          .from('profiles')
          .upsert({ ...updated, id: user.id });

        if (error) return { success: false, error: error.message };
      }
    }

    return { success: true };
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        isConfigured,
        signIn,
        signUp,
        signOut,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
