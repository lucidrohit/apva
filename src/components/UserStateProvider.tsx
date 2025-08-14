"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";
import { useUser } from "@clerk/nextjs";
import { useRouter, usePathname } from "next/navigation";

interface UserProfile {
  domainAcquisitionMode: string[];
  riskAppetite: string;
  investmentStrategy: string[];
  monthlyBudget: string;
  profitTargetPercentage: number;
  annualRevenueTarget: string;
  preferredTLDs: string[];
  avoidCategories: string[];
}

interface UserState {
  isLoading: boolean;
  hasProfile: boolean;
  profile: UserProfile | null;
  error: string | null;
  needsOnboarding: boolean;
  isInitialized: boolean;
}

interface UserStateContextType extends UserState {
  refreshProfile: () => Promise<void>;
}

const UserStateContext = createContext<UserStateContextType | undefined>(
  undefined
);

export function UserStateProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<UserState>({
    isLoading: true,
    hasProfile: false,
    profile: null,
    error: null,
    needsOnboarding: false,
    isInitialized: false,
  });
  const [minLoadingTime, setMinLoadingTime] = useState(true);

  const { user, isLoaded, isSignedIn } = useUser();
  const router = useRouter();
  const pathname = usePathname();

  // Minimum loading time to prevent flickering
  useEffect(() => {
    const timer = setTimeout(() => {
      setMinLoadingTime(false);
      // Update state when minimum time expires if we were waiting
      setState((prev) => {
        if (prev.isLoading && !prev.isInitialized) {
          return { ...prev, isLoading: false, isInitialized: true };
        }
        return prev;
      });
    }, 800); // Show loading for at least 800ms

    return () => clearTimeout(timer);
  }, []);

  const checkUserState = useCallback(async () => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }));

    try {
      // First check if user has completed onboarding
      const onboardingResponse = await fetch("/api/onboarding", {
        cache: "no-store",
        headers: { "Cache-Control": "no-cache" },
      });

      if (!onboardingResponse.ok) {
        if (onboardingResponse.status === 401) {
          setState((prev) => ({ ...prev, isLoading: false }));
          return;
        }
        throw new Error("Failed to check onboarding status");
      }

      const onboardingData = await onboardingResponse.json();

      if (!onboardingData.onboardingCompleted) {
        setState({
          isLoading: minLoadingTime,
          hasProfile: false,
          profile: null,
          error: null,
          needsOnboarding: true,
          isInitialized: !minLoadingTime,
        });
        return;
      }

      // If onboarding is completed, fetch the profile
      const profileResponse = await fetch("/api/profile", {
        cache: "no-store",
        headers: { "Cache-Control": "no-cache" },
      });

      if (!profileResponse.ok) {
        if (profileResponse.status === 401) {
          setState((prev) => ({ ...prev, isLoading: false }));
          return;
        }
        if (profileResponse.status === 404) {
          // Profile not found but onboarding says complete - redirect to onboarding
          setState({
            isLoading: minLoadingTime,
            hasProfile: false,
            profile: null,
            error: null,
            needsOnboarding: true,
            isInitialized: !minLoadingTime,
          });
          return;
        }
        throw new Error("Failed to load profile");
      }

      const profileData = await profileResponse.json();
      setState({
        isLoading: minLoadingTime,
        hasProfile: true,
        profile: profileData.profile,
        error: null,
        needsOnboarding: false,
        isInitialized: !minLoadingTime,
      });
    } catch (error) {
      console.error("Error checking user state:", error);
      setState({
        isLoading: minLoadingTime,
        hasProfile: false,
        profile: null,
        error: "Failed to load user data. Please try again.",
        needsOnboarding: false,
        isInitialized: !minLoadingTime,
      });
    }
  }, [router, pathname, minLoadingTime]);

  const refreshProfile = async () => {
    await checkUserState();
  };

  useEffect(() => {
    // Skip auth/API routes during initial load
    const shouldSkip =
      !isLoaded ||
      pathname.startsWith("/api") ||
      pathname === "/sign-in" ||
      pathname === "/sign-up";

    if (shouldSkip) {
      setState((prev) => ({
        ...prev,
        isLoading: minLoadingTime,
        isInitialized: !minLoadingTime,
      }));
      return;
    }

    // If not signed in, set initial state and mark as initialized
    if (isLoaded && !isSignedIn) {
      setState((prev) => ({
        ...prev,
        isLoading: minLoadingTime,
        hasProfile: false,
        profile: null,
        error: null,
        needsOnboarding: false,
        isInitialized: !minLoadingTime,
      }));
      return;
    }

    // Only check user state for authenticated users on relevant pages
    if (user && isLoaded && isSignedIn) {
      checkUserState();
    }
  }, [isLoaded, isSignedIn, user, pathname, checkUserState, minLoadingTime]);

  const contextValue: UserStateContextType = {
    ...state,
    refreshProfile,
  };

  return (
    <UserStateContext.Provider value={contextValue}>
      {children}
    </UserStateContext.Provider>
  );
}

export function useUserState() {
  const context = useContext(UserStateContext);
  if (context === undefined) {
    throw new Error("useUserState must be used within a UserStateProvider");
  }
  return context;
}
