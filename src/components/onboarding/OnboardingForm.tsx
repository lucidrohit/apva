"use client";

import { useState, useCallback } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useUser } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { useUserState } from "@/components/UserStateProvider";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import {
  ChevronLeft,
  ChevronRight,
  Check,
  Sparkles,
  Target,
  TrendingUp,
  Zap,
} from "lucide-react";
import {
  onboardingSchema,
  type OnboardingData,
} from "@/lib/validations/onboarding";

const STEPS = [
  {
    id: 1,
    title: "Acquisition",
    subtitle: "How do you get domains?",
    icon: Target,
    color: "from-blue-500 to-cyan-500",
  },
  {
    id: 2,
    title: "Strategy",
    subtitle: "Your investment approach",
    icon: TrendingUp,
    color: "from-purple-500 to-pink-500",
  },
  {
    id: 3,
    title: "Goals",
    subtitle: "Budget & targets",
    icon: Zap,
    color: "from-green-500 to-emerald-500",
  },
  {
    id: 4,
    title: "Preferences",
    subtitle: "What you like to invest in",
    icon: Sparkles,
    color: "from-orange-500 to-red-500",
  },
];

const DOMAIN_MODES = [
  "Hand Registration",
  "Deleting Auctions",
  "Expired Auctions",
  "Closeouts",
] as const;

const RISK_LEVELS = ["Conservative", "Moderate", "Aggressive"] as const;

const STRATEGIES = [
  "Long-Term Hold",
  "Medium-Term Growth",
  "Quick Flip",
  "Development",
] as const;

const REVENUE_TARGETS = [
  "Under $10K",
  "$10K to $100K",
  "$100K to $1 Million",
  "Over $1 Million",
] as const;

const TLDS = [
  "Mostly .coms",
  "Mostly .ai",
  "Mostly ccTLDs",
  "Mostly ngTLDs",
] as const;

const CATEGORIES = [
  "Generic",
  "Brandable",
  "Keyword",
  "Exact Match",
  "Acronym",
  "Geo-specific",
] as const;

interface OptionButtonProps {
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
  className?: string;
}

const OptionButton = ({
  selected,
  onClick,
  children,
  className = "",
}: OptionButtonProps) => (
  <motion.button
    type="button"
    onClick={onClick}
    className={`
      relative p-4 rounded-2xl border-2 transition-all duration-300 text-left
      ${
        selected
          ? "border-blue-500 bg-blue-50/80 shadow-lg shadow-blue-500/20"
          : "border-gray-200 bg-white hover:border-gray-300 hover:shadow-md"
      }
      ${className}
    `}
    whileHover={{ scale: 1.02 }}
    whileTap={{ scale: 0.98 }}
  >
    <div className="flex items-center justify-between">
      <span
        className={`font-medium ${
          selected ? "text-blue-700" : "text-gray-700"
        }`}
      >
        {children}
      </span>
      <div
        className={`
        w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all
        ${selected ? "border-blue-500 bg-blue-500" : "border-gray-300"}
      `}
      >
        {selected && <Check className="w-3 h-3 text-white" />}
      </div>
    </div>
  </motion.button>
);

interface MultiSelectButtonProps {
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
}

const MultiSelectButton = ({
  selected,
  onClick,
  children,
}: MultiSelectButtonProps) => (
  <motion.button
    type="button"
    onClick={onClick}
    className={`
      relative p-3 rounded-xl border-2 transition-all duration-300 text-left
      ${
        selected
          ? "border-blue-500 bg-blue-50/80"
          : "border-gray-200 bg-white hover:border-gray-300"
      }
    `}
    whileHover={{ scale: 1.01 }}
    whileTap={{ scale: 0.99 }}
  >
    <div className="flex items-center gap-3">
      <div
        className={`
        w-4 h-4 rounded border-2 flex items-center justify-center transition-all
        ${selected ? "border-blue-500 bg-blue-500" : "border-gray-300"}
      `}
      >
        {selected && <Check className="w-3 h-3 text-white" />}
      </div>
      <span
        className={`text-sm font-medium ${
          selected ? "text-blue-700" : "text-gray-700"
        }`}
      >
        {children}
      </span>
    </div>
  </motion.button>
);

export default function OnboardingForm() {
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { user } = useUser();
  const router = useRouter();
  const { refreshProfile } = useUserState();

  const form = useForm({
    resolver: zodResolver(onboardingSchema),
    defaultValues: {
      domainAcquisitionMode: [] as const,
      investmentStrategy: [] as const,
      profitTargetPercentage: 50,
      preferredTLDs: [] as const,
      avoidCategories: [] as const,
    },
  });

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    trigger,
    formState: { errors },
  } = form;
  const watchedValues = watch();
  const progress = (currentStep / STEPS.length) * 100;

  const toggleArrayValue = useCallback(
    (field: string, value: string) => {
      const currentValues =
        (watchedValues[field as keyof typeof watchedValues] as string[]) || [];
      const newValues = currentValues.includes(value)
        ? currentValues.filter((item) => item !== value)
        : [...currentValues, value];
      // @ts-expect-error - setValue with dynamic field names
      setValue(field, newValues);
    },
    [watchedValues, setValue]
  );

  const validateStep = useCallback(
    async (step: number): Promise<boolean> => {
      switch (step) {
        case 1:
          return await trigger("domainAcquisitionMode");
        case 2:
          return (
            (await trigger("riskAppetite")) &&
            (await trigger("investmentStrategy"))
          );
        case 3:
          return (
            (await trigger("monthlyBudget")) &&
            (await trigger("annualRevenueTarget"))
          );
        case 4:
          return await trigger("preferredTLDs");
        default:
          return true;
      }
    },
    [trigger]
  );

  const nextStep = useCallback(async () => {
    if (currentStep < STEPS.length) {
      const isValid = await validateStep(currentStep);
      if (isValid) {
        setCurrentStep((prev) => prev + 1);
      }
    }
  }, [currentStep, validateStep]);

  const prevStep = useCallback(() => {
    if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1);
    }
  }, [currentStep]);

  const onSubmit = async (data: OnboardingData) => {
    setIsSubmitting(true);
    try {
      const response = await fetch("/api/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...data,
          email: user?.emailAddresses[0]?.emailAddress,
          name: user?.fullName || user?.firstName || "User",
        }),
      });

      if (response.ok) {
        // Refresh the user state to reflect completed onboarding
        await refreshProfile();

        // Navigate to dashboard
        router.push("/dashboard");
      } else {
        console.error("Failed to submit onboarding data");
        alert("Failed to save your preferences. Please try again.");
      }
    } catch (error) {
      console.error("Error submitting onboarding:", error);
      alert("Network error. Please check your connection and try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const currentStepData = STEPS[currentStep - 1];
  const Icon = currentStepData.icon;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center p-4">
      <motion.div
        className="w-full max-w-2xl"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <Card className="backdrop-blur-sm bg-white/80 shadow-xl border-0 overflow-hidden">
          {/* Header */}
          <div className="p-8 pb-6">
            <motion.div
              className="text-center mb-8"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
            >
              <div
                className={`inline-flex p-4 rounded-2xl bg-gradient-to-r ${currentStepData.color} mb-4`}
              >
                <Icon className="w-8 h-8 text-white" />
              </div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Welcome to APVA
              </h1>
              <p className="text-gray-600 text-lg">
                Let&rsquo;s personalize your domain investment journey
              </p>
            </motion.div>

            {/* Progress */}
            <div className="space-y-4">
              <div className="flex justify-between text-sm text-gray-600">
                <span>
                  Step {currentStep} of {STEPS.length}
                </span>
                <span>{Math.round(progress)}% Complete</span>
              </div>

              <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-blue-500 to-cyan-500"
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.5 }}
                />
              </div>

              <div className="flex justify-center space-x-2">
                {STEPS.map((step) => (
                  <motion.div
                    key={step.id}
                    className={`w-2 h-2 rounded-full transition-colors ${
                      step.id <= currentStep ? "bg-blue-500" : "bg-gray-300"
                    }`}
                    animate={{ scale: step.id === currentStep ? 1.5 : 1 }}
                  />
                ))}
              </div>
            </div>

            <motion.div
              className="text-center mt-6"
              key={currentStep}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <h2 className="text-xl font-semibold text-gray-900">
                {currentStepData.title}
              </h2>
              <p className="text-gray-600 mt-1">{currentStepData.subtitle}</p>
            </motion.div>
          </div>

          {/* Content */}
          <div className="px-8 pb-8">
            <form onSubmit={handleSubmit(onSubmit)}>
              <div className="min-h-[400px]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentStep}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.3 }}
                  >
                    {/* Step 1: Domain Acquisition */}
                    {currentStep === 1 && (
                      <div className="space-y-6">
                        <div className="text-center mb-8">
                          <h3 className="text-lg font-medium text-gray-900 mb-2">
                            How do you typically acquire domains?
                          </h3>
                          <p className="text-gray-600 text-sm">
                            Select all that apply
                          </p>
                        </div>

                        <div className="grid gap-3 max-w-md mx-auto">
                          {DOMAIN_MODES.map((mode) => (
                            <MultiSelectButton
                              key={mode}
                              selected={
                                watchedValues.domainAcquisitionMode?.includes(
                                  mode
                                ) || false
                              }
                              onClick={() =>
                                toggleArrayValue("domainAcquisitionMode", mode)
                              }
                            >
                              {mode}
                            </MultiSelectButton>
                          ))}
                        </div>

                        {errors.domainAcquisitionMode && (
                          <motion.p
                            className="text-red-500 text-sm text-center mt-4"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                          >
                            {errors.domainAcquisitionMode.message}
                          </motion.p>
                        )}
                      </div>
                    )}

                    {/* Step 2: Risk & Strategy */}
                    {currentStep === 2 && (
                      <div className="space-y-8">
                        <div className="space-y-6">
                          <div className="text-center">
                            <h3 className="text-lg font-medium text-gray-900 mb-2">
                              What&rsquo;s your risk appetite?
                            </h3>
                          </div>

                          <div className="grid gap-3 max-w-md mx-auto">
                            {RISK_LEVELS.map((risk) => (
                              <OptionButton
                                key={risk}
                                selected={watchedValues.riskAppetite === risk}
                                onClick={() => setValue("riskAppetite", risk)}
                              >
                                {risk}
                              </OptionButton>
                            ))}
                          </div>
                        </div>

                        <div className="border-t pt-6 space-y-6">
                          <div className="text-center">
                            <h3 className="text-lg font-medium text-gray-900 mb-2">
                              Investment strategy?
                            </h3>
                            <p className="text-gray-600 text-sm">
                              Select all that apply
                            </p>
                          </div>

                          <div className="grid gap-3 max-w-md mx-auto">
                            {STRATEGIES.map((strategy) => (
                              <MultiSelectButton
                                key={strategy}
                                selected={
                                  watchedValues.investmentStrategy?.includes(
                                    strategy
                                  ) || false
                                }
                                onClick={() =>
                                  toggleArrayValue(
                                    "investmentStrategy",
                                    strategy
                                  )
                                }
                              >
                                {strategy}
                              </MultiSelectButton>
                            ))}
                          </div>
                        </div>

                        {(errors.riskAppetite || errors.investmentStrategy) && (
                          <motion.div
                            className="text-center space-y-1"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                          >
                            {errors.riskAppetite && (
                              <p className="text-red-500 text-sm">
                                {errors.riskAppetite.message}
                              </p>
                            )}
                            {errors.investmentStrategy && (
                              <p className="text-red-500 text-sm">
                                {errors.investmentStrategy.message}
                              </p>
                            )}
                          </motion.div>
                        )}
                      </div>
                    )}

                    {/* Step 3: Budget & Targets */}
                    {currentStep === 3 && (
                      <div className="space-y-8 max-w-md mx-auto">
                        <div className="space-y-6">
                          <div className="text-center">
                            <h3 className="text-lg font-medium text-gray-900 mb-2">
                              Monthly acquisition budget
                            </h3>
                          </div>

                          <Input
                            placeholder="e.g., $0-$5,000"
                            {...register("monthlyBudget")}
                            className="text-center text-lg py-3 border-gray-300 focus:border-blue-400 rounded-xl"
                          />

                          {errors.monthlyBudget && (
                            <p className="text-red-500 text-sm text-center">
                              {errors.monthlyBudget.message}
                            </p>
                          )}
                        </div>

                        <div className="space-y-6">
                          <div className="text-center">
                            <h3 className="text-lg font-medium text-gray-900 mb-2">
                              Minimum profit target per sale
                            </h3>
                          </div>

                          <div className="px-4">
                            <input
                              type="range"
                              min="0"
                              max="500"
                              step="5"
                              value={watchedValues.profitTargetPercentage || 50}
                              onChange={(e) =>
                                setValue(
                                  "profitTargetPercentage",
                                  parseInt(e.target.value)
                                )
                              }
                              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                            />
                            <div className="flex justify-between text-sm text-gray-500 mt-2">
                              <span>0%</span>
                              <span className="font-bold text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
                                {watchedValues.profitTargetPercentage}%
                              </span>
                              <span>500%</span>
                            </div>
                          </div>
                        </div>

                        <div className="space-y-6">
                          <div className="text-center">
                            <h3 className="text-lg font-medium text-gray-900 mb-2">
                              Annual revenue target
                            </h3>
                          </div>

                          <div className="grid gap-3">
                            {REVENUE_TARGETS.map((target) => (
                              <OptionButton
                                key={target}
                                selected={
                                  watchedValues.annualRevenueTarget === target
                                }
                                onClick={() =>
                                  setValue("annualRevenueTarget", target)
                                }
                              >
                                {target}
                              </OptionButton>
                            ))}
                          </div>
                        </div>

                        {errors.annualRevenueTarget && (
                          <motion.p
                            className="text-red-500 text-sm text-center"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                          >
                            {errors.annualRevenueTarget.message}
                          </motion.p>
                        )}
                      </div>
                    )}

                    {/* Step 4: Preferences */}
                    {currentStep === 4 && (
                      <div className="space-y-8 max-w-md mx-auto">
                        <div className="space-y-6">
                          <div className="text-center">
                            <h3 className="text-lg font-medium text-gray-900 mb-2">
                              Preferred TLDs to invest in
                            </h3>
                            <p className="text-gray-600 text-sm">
                              Select all that apply
                            </p>
                          </div>

                          <div className="grid gap-3">
                            {TLDS.map((tld) => (
                              <MultiSelectButton
                                key={tld}
                                selected={
                                  watchedValues.preferredTLDs?.includes(tld) ||
                                  false
                                }
                                onClick={() =>
                                  toggleArrayValue("preferredTLDs", tld)
                                }
                              >
                                {tld}
                              </MultiSelectButton>
                            ))}
                          </div>
                        </div>

                        <div className="border-t pt-6 space-y-6">
                          <div className="text-center">
                            <h3 className="text-lg font-medium text-gray-900 mb-2">
                              Categories to avoid
                            </h3>
                            <p className="text-gray-600 text-sm">
                              Optional - select any you want to avoid
                            </p>
                          </div>

                          <div className="grid gap-3">
                            {CATEGORIES.map((category) => (
                              <MultiSelectButton
                                key={category}
                                selected={
                                  watchedValues.avoidCategories?.includes(
                                    category
                                  ) || false
                                }
                                onClick={() =>
                                  toggleArrayValue("avoidCategories", category)
                                }
                              >
                                {category}
                              </MultiSelectButton>
                            ))}
                          </div>
                        </div>

                        {errors.preferredTLDs && (
                          <motion.p
                            className="text-red-500 text-sm text-center"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                          >
                            {errors.preferredTLDs.message}
                          </motion.p>
                        )}
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Navigation */}
              <div className="flex justify-between items-center mt-8 pt-6 border-t">
                <Button
                  type="button"
                  variant="outline"
                  onClick={prevStep}
                  disabled={currentStep === 1}
                  className="flex items-center gap-2 rounded-xl px-6 py-2.5"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Previous
                </Button>

                {currentStep < STEPS.length ? (
                  <Button
                    type="button"
                    onClick={nextStep}
                    className="flex items-center gap-2 bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 rounded-xl px-6 py-2.5"
                  >
                    Next
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                ) : (
                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex items-center gap-2 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 rounded-xl px-8 py-2.5"
                  >
                    {isSubmitting ? (
                      <>
                        <LoadingSpinner size="sm" className="border-white" />
                        Completing...
                      </>
                    ) : (
                      <>
                        Complete Setup
                        <Check className="w-4 h-4" />
                      </>
                    )}
                  </Button>
                )}
              </div>
            </form>
          </div>
        </Card>
      </motion.div>
    </div>
  );
}
