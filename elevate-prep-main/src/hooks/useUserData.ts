import { useState, useEffect, useCallback } from 'react';
import { profileService, statsService } from '@/services/api';

export const useUserData = () => {
  // We still rely on localStorage just for the session identity (user ID)
  // In a full production app, this would be a secure HTTP-only cookie or Supabase session.
  const [user, setUser] = useState(() => 
    JSON.parse(localStorage.getItem("user") || '{"username":"User","email":"user@example.com"}')
  );
  
  const [profile, setProfile] = useState<any>({});
  const [userStats, setUserStats] = useState({
    testsTaken: 0,
    currentStreak: 0,
    creditsAvailable: 0,
    questionsSolved: 0,
    bestAptitudeTime: null
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchUserData = useCallback(async () => {
    console.log('[useUserData] fetchUserData called, user:', user);
    if (!user || !user.id) {
      console.warn('[useUserData] No user.id found – stats will not be fetched. user object:', user);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      console.log('[useUserData] Fetching profile & stats for user id:', user.id);
      const [profileData, statsData] = await Promise.all([
        profileService.getProfile(user.id),
        statsService.getUserStats(user.id)
      ]);

      console.log('[useUserData] profileData:', profileData);
      console.log('[useUserData] statsData:', statsData);

      if (profileData && !profileData.error) {
        setProfile(profileData);
      }
      
      if (statsData && !statsData.error) {
        setUserStats({
          testsTaken: statsData.testsTaken || 0,
          currentStreak: statsData.currentStreak || 0,
          creditsAvailable: statsData.creditsAvailable || 0,
          questionsSolved: statsData.questionsSolved || 0,
          bestAptitudeTime: statsData.bestAptitudeTime || null
        });
      }
    } catch (err) {
      console.error("Failed to fetch user data:", err);
      setError("Failed to load user data from server. Please check your connection.");
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    fetchUserData();

    const handleStorageChange = () => {
      // Re-read user session from storage
      const updatedUser = JSON.parse(localStorage.getItem("user") || '{"username":"User","email":"user@example.com"}');
      setUser(updatedUser);
      // Let the dependency array trigger the fetch if the ID changed, 
      // otherwise manually force a refetch if it's just a data update
      fetchUserData(); 
    };

    // Listen for storage changes from other tabs (logout, etc)
    window.addEventListener('storage', handleStorageChange);
    
    // Listen for custom trigger from app (like saving a quiz result or updating profile)
    window.addEventListener('userDataUpdated', handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('userDataUpdated', handleStorageChange);
    };
  }, [fetchUserData]);

  return { user, profile, userStats, loading, error, setUser, setProfile, refetch: fetchUserData };
};
