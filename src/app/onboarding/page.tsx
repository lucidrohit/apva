"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { useUserState } from "@/components/UserStateProvider";
import OnboardingForm from "@/components/onboarding/OnboardingForm";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { Target } from "lucide-react";

export default function OnboardingPage() {
  const { isLoaded, isSignedIn } = useUser();
  const { isLoading, hasProfile, needsOnboarding, isInitialized } =
    useUserState();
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
  }, [
    isLoaded,
    isInitialized,
    isSignedIn,
    hasProfile,
    needsOnboarding,
    router,
  ]);

  // Show loading state while initializing or checking user status
  if (!isLoaded || !isInitialized || isLoading) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center">
        <div className="text-center space-y-8 max-w-md mx-auto">
          <div className="w-12 h-12 mx-auto">
            <LoadingSpinner size="lg" className="w-full h-full text-gray-400" />
          </div>
          <div className="space-y-4">
            <h2 className="text-2xl font-light text-gray-900">
              Preparing Setup
            </h2>
            <p className="text-gray-600 leading-relaxed">
              Getting everything ready for you...
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Don't render form if user is not signed in
  if (!isSignedIn) {
    return null;
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Clean Header */}
      <div className="border-b border-gray-100">
        <div className="max-w-4xl mx-auto px-8 py-12">
          <div className="text-center space-y-4">
            <h1 className="text-4xl font-light text-gray-900">
              Investment Profile Setup
            </h1>
            <p className="text-gray-600 text-xl max-w-2xl mx-auto">
              Let&rsquo;s personalize your domain investment experience.
            </p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-8 py-12">
        <OnboardingForm />
      </div>
    </div>
  );
}
