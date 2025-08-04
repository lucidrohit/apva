"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { useUserState } from "@/components/UserStateProvider";
import OnboardingForm from "@/components/onboarding/OnboardingForm";
import { LoadingSpinner } from "@/components/ui/loading-spinner";

export default function OnboardingPage() {
  const { isLoaded, isSignedIn } = useUser();
  const { isLoading, hasProfile, needsOnboarding, isInitialized } = useUserState();
  const router = useRouter();

  // Handle redirects only after everything is initialized
  useEffect(() => {
    if (!isLoaded || !isInitialized) return;
    
    if (!isSignedIn) {
      router.push("/sign-in");
      return;
    }
    
    if (hasProfile && !needsOnboarding) {
      router.push("/dashboard");
      return;
    }
  }, [isLoaded, isInitialized, isSignedIn, hasProfile, needsOnboarding, router]);

  // Show loading state while initializing or checking user status
  if (!isLoaded || !isInitialized || isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex flex-col items-center justify-center p-4">
        <div className="text-center space-y-6 max-w-md mx-auto">
          <div className="relative">
            <div className="w-16 h-16 mx-auto mb-4">
              <LoadingSpinner size="lg" className="w-full h-full" />
            </div>
            <div className="absolute inset-0 w-16 h-16 mx-auto rounded-full bg-blue-100 animate-ping opacity-20"></div>
          </div>
          <div className="space-y-3">
            <h2 className="text-2xl font-bold text-gray-800">
              Preparing Your Setup
            </h2>
            <p className="text-gray-600 leading-relaxed">
              Setting up your personalized experience...
            </p>
          </div>
          <div className="flex justify-center space-x-1">
            <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"></div>
            <div
              className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"
              style={{ animationDelay: "0.1s" }}
            ></div>
            <div
              className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"
              style={{ animationDelay: "0.2s" }}
            ></div>
          </div>
        </div>
      </div>
    );
  }

  // Don't render form if user is not signed in
  if (!isSignedIn) {
    return null;
  }

  return <OnboardingForm />;
}
