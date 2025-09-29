import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  userRole: 'admin' | 'user' | null;
  isLoading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: any }>;
  signUp: (email: string, password: string, metadata?: any) => Promise<{ error: any }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [userRole, setUserRole] = useState<'admin' | 'user' | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchUserRole = async (userId: string) => {
    try {
      console.log('Fetching role for user:', userId);
      
      // التحقق من المستخدم الافتراضي
      const { data: userData, error: userError } = await supabase.auth.getUser(userId);
      if (!userError && userData.user?.email === 'admin@gmail.com') {
        console.log('Default admin user detected');
        return 'admin';
      }

      // التحقق من جدول الأدوار
      const { data: roleData, error: roleError } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', userId)
        .single();
      
      if (roleError) {
        console.error('Error fetching user role:', roleError);
        return null;
      }
      
      console.log('Retrieved role data:', roleData);
      return roleData?.role || 'user';
    } catch (error) {
      console.error('Error in fetchUserRole:', error);
      return null;
    }
  };

  useEffect(() => {
    console.log('Setting up auth state listener...');
    // Set up auth state listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('Auth state changed:', event, 'Session:', session ? 'exists' : 'null');
        setSession(session);
        setUser(session?.user ?? null);
        
        if (session?.user) {
          console.log('User authenticated:', session.user.email);
          // Fetch user role with setTimeout to avoid deadlock
          setTimeout(async () => {
            console.log('Fetching user role...');
            const role = await fetchUserRole(session.user.id);
            console.log('User role:', role);
            setUserRole(role);
          }, 0);
        } else {
          console.log('No user session');
          setUserRole(null);
        }
        
        setIsLoading(false);
      }
    );

    // Check for existing session
    console.log('Checking for existing session...');
    supabase.auth.getSession().then(({ data: { session } }) => {
      console.log('Initial session check:', session ? 'Session exists' : 'No session');
      setSession(session);
      setUser(session?.user ?? null);
      
      if (session?.user) {
        console.log('Found existing user:', session.user.email);
        setTimeout(async () => {
          console.log('Fetching initial user role...');
          const role = await fetchUserRole(session.user.id);
          console.log('Initial user role:', role);
          setUserRole(role);
          setIsLoading(false);
        }, 0);
      } else {
        console.log('No existing session found');
        setIsLoading(false);
      }
    }).catch(error => {
      console.error('Error checking initial session:', error);
      setIsLoading(false);
    });

    return () => {
      console.log('Cleaning up auth listener...');
      subscription.unsubscribe();
    };
  }, []);

  const getUserEmail = async (userId: string) => {
    try {
      const { data: { user }, error } = await supabase.auth.admin.getUserById(userId);
      if (error) {
        console.error('Error fetching user email:', error);
        return null;
      }
      return user?.email;
    } catch (error) {
      console.error('Error in getUserEmail:', error);
      return null;
    }
  };

  const signIn = async (email: string, password: string) => {
    console.log('Attempting to sign in with email:', email);
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (!error && data.user) {
      console.log('Sign in successful, fetching user role...');
      const role = await fetchUserRole(data.user.id);
      setUserRole(role);
    }

    return { error };
  };

  const signUp = async (email: string, password: string, metadata = {}) => {
    const redirectUrl = `${window.location.origin}/`;
    
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: redirectUrl,
        data: metadata
      }
    });
    return { error };
  };

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  const value = {
    user,
    session,
    userRole,
    isLoading,
    signIn,
    signUp,
    signOut,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};