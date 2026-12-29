/**
 * Auth Context
 * Manages user authentication state with Supabase
 * Split into separate contexts to reduce unnecessary re-renders
 */

'use client';

import { createContext, useContext, useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { auth, db } from '@/services/supabase';
import { identify, clearUserId as analyticsReset, track, EVENTS } from '@/lib/analytics';

// Separate contexts for different concerns
const AuthStateContext = createContext(null);
const ProfileContext = createContext(null);
const AuthActionsContext = createContext(null);

export function AuthProvider({ children }) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  // 'pending' until the profile has been looked up, then 'ready' (found, or no
  // profile yet) or 'failed' (the lookup did not get through)
  const [profileStatus, setProfileStatus] = useState('pending');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const userIdRef = useRef(null);
  const initialisedRef = useRef(false);

  // Look up a profile. null = no profile yet, undefined = the lookup failed.
  const fetchProfile = useCallback(async (userId) => {
    const { data, error: profileError } = await db.select('users', '*', { id: userId });
    if (profileError) {
      console.error('Failed to fetch profile:', profileError);
      return undefined;
    }
    return data?.[0] || null;
  }, []);

  // Look up a profile and keep it. A failed lookup never clears a profile we already have.
  const loadProfile = useCallback(async (userId) => {
    const nextProfile = await fetchProfile(userId);
    if (userIdRef.current !== userId) return undefined;
    if (nextProfile !== undefined) setProfile(nextProfile);
    setProfileStatus(nextProfile === undefined ? 'failed' : 'ready');
    return nextProfile;
  }, [fetchProfile]);

  // Initialize auth state
  useEffect(() => {
    const initAuth = async () => {
      try {
        setLoading(true);
        const { session, error: sessionError } = await auth.getSession();

        if (sessionError) {
          setError(sessionError);
          return;
        }

        if (session?.user) {
          userIdRef.current = session.user.id;
          setUser(session.user);
          identify(session.user.id);
          await loadProfile(session.user.id);
        }
      } catch (err) {
        console.error('Auth init error:', err);
        setError(err.message);
      } finally {
        initialisedRef.current = true;
        setLoading(false);
      }
    };

    initAuth();

    // Listen for auth changes. Supabase holds a lock while this runs, so it must
    // stay synchronous: awaiting a query here blocks every other query until it
    // times out. SIGNED_IN also fires each time someone comes back to the app,
    // and once on load (initAuth above looks after that one).
    const { data: { subscription } } = auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_IN' && session?.user) {
        const { user: nextUser } = session;
        if (!initialisedRef.current || userIdRef.current === nextUser.id) return;
        userIdRef.current = nextUser.id;
        setProfile(null);
        setProfileStatus('pending');
        setUser(nextUser);
        identify(nextUser.id);
        track(EVENTS.LOGIN, { method: 'otp' });
        setTimeout(() => loadProfile(nextUser.id), 0);
      } else if (event === 'SIGNED_OUT') {
        track(EVENTS.LOGOUT);
        analyticsReset();
        userIdRef.current = null;
        setUser(null);
        setProfile(null);
        setProfileStatus('pending');
      }
    });

    return () => subscription?.unsubscribe();
  }, [loadProfile]);

  // Send OTP code
  const sendOtp = useCallback(async (email) => {
    setError(null);
    const result = await auth.sendOtp(email);
    if (result.error) {
      setError(result.error);
    }
    return result;
  }, []);

  // Verify OTP code
  const verifyOtp = useCallback(async (email, token) => {
    setError(null);
    const result = await auth.verifyOtp(email, token);
    if (result.error) {
      setError(result.error);
    }
    return result;
  }, []);

  // Sign out
  const signOut = useCallback(async () => {
    setError(null);
    const result = await auth.signOut();
    if (result.error) {
      setError(result.error);
    } else {
      userIdRef.current = null;
      setUser(null);
      setProfile(null);
      setProfileStatus('pending');
      queryClient.clear();
    }
    return result;
  }, [queryClient]);

  // Create or update user profile
  const upsertProfile = useCallback(async (data) => {
    if (!user) return { error: 'Not authenticated' };

    setError(null);

    // Check if profile exists
    const { data: existing, error: lookupError } = await db.select('users', 'id', { id: user.id });
    if (lookupError) {
      setError(lookupError);
      return { data: null, error: lookupError };
    }

    let result;
    if (existing?.length) {
      // Update existing
      result = await db.update('users', user.id, data);
    } else {
      // Create new
      result = await db.insert('users', {
        id: user.id,
        email: user.email,
        ...data,
        created_at: new Date().toISOString(),
      });
    }

    if (result.error) {
      setError(result.error);
    }

    // Always refresh from DB to get the latest profile state
    // Supabase upsert may not always return data reliably
    await loadProfile(user.id);

    return result;
  }, [user, loadProfile]);

  // Refresh profile from database. null = no profile yet, undefined = the lookup failed.
  const refreshProfile = useCallback(async () => {
    if (!user) return undefined;
    return loadProfile(user.id);
  }, [user, loadProfile]);

  // Clear error
  const clearError = useCallback(() => setError(null), []);

  // Memoize context values to prevent unnecessary re-renders
  const authStateValue = useMemo(() => ({
    user,
    loading,
    error,
    isAuthenticated: !!user,
  }), [user, loading, error]);

  const profileValue = useMemo(() => ({
    profile,
    profileStatus,
    hasCompletedOnboarding: profile?.onboarding_completed ?? false,
  }), [profile, profileStatus]);

  const actionsValue = useMemo(() => ({
    sendOtp,
    verifyOtp,
    signOut,
    upsertProfile,
    refreshProfile,
    clearError,
  }), [sendOtp, verifyOtp, signOut, upsertProfile, refreshProfile, clearError]);

  return (
    <AuthStateContext.Provider value={authStateValue}>
      <ProfileContext.Provider value={profileValue}>
        <AuthActionsContext.Provider value={actionsValue}>
          {children}
        </AuthActionsContext.Provider>
      </ProfileContext.Provider>
    </AuthStateContext.Provider>
  );
}

/**
 * Hook for auth state (user, loading, error)
 * Use when you need to check authentication status
 */
export function useAuthState() {
  const context = useContext(AuthStateContext);
  if (!context) {
    throw new Error('useAuthState must be used within an AuthProvider');
  }
  return context;
}

/**
 * Hook for profile data
 * Use when you need user profile information
 */
export function useProfile() {
  const context = useContext(ProfileContext);
  if (!context) {
    throw new Error('useProfile must be used within an AuthProvider');
  }
  return context;
}

/**
 * Hook for auth actions (signIn, signOut, etc.)
 * Use when you need to perform auth operations
 */
export function useAuthActions() {
  const context = useContext(AuthActionsContext);
  if (!context) {
    throw new Error('useAuthActions must be used within an AuthProvider');
  }
  return context;
}

/**
 * Combined hook for backwards compatibility
 * Use the specific hooks above for better performance
 */
export function useAuth() {
  const authState = useContext(AuthStateContext);
  const profile = useContext(ProfileContext);
  const actions = useContext(AuthActionsContext);

  if (!authState || !profile || !actions) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  return {
    ...authState,
    ...profile,
    ...actions,
  };
}
