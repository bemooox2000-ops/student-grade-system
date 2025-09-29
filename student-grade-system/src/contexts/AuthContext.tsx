import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { User } from '@supabase/supabase-js';

type AuthContextType = {
  user: User | null;
  userRole: string | null;
  signIn: (email: string, password: string) => Promise<{
    error: Error | null;
    data: any;
  }>;
  signOut: () => Promise<{ error: Error | null }>;
  isLoading: boolean;
};

const AuthContext = createContext<AuthContextType>({
  user: null,
  userRole: null,
  signIn: async () => ({ error: null, data: null }),
  signOut: async () => ({ error: null }),
  isLoading: true,
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const initializeAuth = async () => {
      // Check active sessions and sets the user
      const { data: { session } } = await supabase.auth.getSession();
      
      // If no session, try to create initial admin user
      if (!session) {
        const { data, error } = await supabase.auth.signUp({
          email: 'admin@grades.com',
          password: 'Admin123!',
          options: {
            data: {
              full_name: 'System Administrator',
            }
          }
        });
        
        if (!error && data.user) {
          // Add admin role
          await supabase.from('user_roles').insert({
            user_id: data.user.id,
            role: 'admin'
          });
          
          // Create profile
          await supabase.from('profiles').insert({
            user_id: data.user.id,
            username: 'admin',
            full_name: 'System Administrator'
          });
        }
      }
      
      setUser(session?.user ?? null);
      setIsLoading(false);
    };
    
    initializeAuth();

    // Listen for changes on auth state (sign in, sign out, etc.)
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      setUser(session?.user ?? null);
      setIsLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    const fetchUserRole = async () => {
      if (user) {
        const { data, error } = await supabase
          .from('user_roles')
          .select('role')
          .eq('user_id', user.id)
          .single();

        if (!error && data) {
          setUserRole(data.role);
        }
      } else {
        setUserRole(null);
      }
    };

    fetchUserRole();
  }, [user]);

  const value = {
    user,
    userRole,
    signIn: (email: string, password: string) =>
      supabase.auth.signInWithPassword({ email, password }),
    signOut: () => supabase.auth.signOut(),
    isLoading,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  return useContext(AuthContext);
};