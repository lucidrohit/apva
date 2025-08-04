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
  });

  const { user, isLoaded, isSignedIn } = useUser();
  const router = useRouter();
  const pathname = usePathname();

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
          isLoading: false,
          hasProfile: false,
          profile: null,
          error: null,
          needsOnboarding: true,
        });

        // Only redirect if not already on onboarding page
        if (pathname !== "/onboarding") {
          router.push("/onboarding");
        }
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
            isLoading: false,
            hasProfile: false,
            profile: null,
            error: null,
            needsOnboarding: true,
          });
          if (pathname !== "/onboarding") {
            router.push("/onboarding");
          }
          return;
        }
        throw new Error("Failed to load profile");
      }

      const profileData = await profileResponse.json();
      setState({
        isLoading: false,
        hasProfile: true,
        profile: profileData.profile,
        error: null,
        needsOnboarding: false,
      });
    } catch (error) {
      console.error("Error checking user state:", error);
      setState({
        isLoading: false,
        hasProfile: false,
        profile: null,
        error: "Failed to load user data. Please try again.",
        needsOnboarding: false,
      });
    }
  }, [router, pathname]);

  const refreshProfile = async () => {
    await checkUserState();
  };

  useEffect(() => {
    // Skip auth/API routes and onboarding page during initial load
    const shouldSkip =
      !isLoaded ||
      !isSignedIn ||
      pathname.startsWith("/api") ||
      pathname === "/sign-in" ||
      pathname === "/sign-up";

    if (shouldSkip) {
      setState((prev) => ({ ...prev, isLoading: false }));
      return;
    }

    // Only check user state for authenticated users on relevant pages
    if (user) {
      checkUserState();
    }
  }, [isLoaded, isSignedIn, user, pathname, checkUserState]);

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
