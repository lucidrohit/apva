"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import {
  onboardingSchema,
  type OnboardingData,
} from "@/lib/validations/onboarding";
import { X, Save, AlertCircle } from "lucide-react";

interface UserProfile {
  riskAppetite: string;
  monthlyBudget: string;
  profitTargetPercentage: number;
  domainAcquisitionMode: string[];
  investmentStrategy: string[];
  preferredTLDs: string[];
  avoidCategories: string[];
  annualRevenueTarget: string;
}

interface EditProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentProfile: UserProfile;
  onProfileUpdate: () => Promise<void>;
}

const DOMAIN_MODES = [
  "Hand Registration",
  "Deleting Auctions",
  "Expired Auctions",
  "Closeouts",
] as const;

const INVESTMENT_STRATEGIES = [
  "Long-Term Hold",
  "Medium-Term Growth",
  "Quick Flip",
  "Development",
] as const;

const PREFERRED_TLDS = [
  "Mostly .coms",
  "Mostly .ai",
  "Mostly ccTLDs",
  "Mostly ngTLDs",
] as const;

const AVOID_CATEGORIES = [
  "Generic",
  "Brandable",
  "Keyword",
  "Exact Match",
  "Acronym",
  "Geo-specific",
] as const;

export default function EditProfileModal({
  isOpen,
  onClose,
  currentProfile,
  onProfileUpdate,
}: EditProfileModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
    reset,
  } = useForm<OnboardingData>({
    resolver: zodResolver(onboardingSchema),
  });

  const watchedValues = watch();

  // Populate form with current profile values when modal opens
  useEffect(() => {
    if (isOpen && currentProfile) {
      reset({
        riskAppetite: currentProfile.riskAppetite as
          | "Conservative"
          | "Moderate"
          | "Aggressive",
        monthlyBudget: currentProfile.monthlyBudget,
        profitTargetPercentage: currentProfile.profitTargetPercentage,
        domainAcquisitionMode:
          currentProfile.domainAcquisitionMode as (typeof DOMAIN_MODES)[number][],
        investmentStrategy:
          currentProfile.investmentStrategy as (typeof INVESTMENT_STRATEGIES)[number][],
        preferredTLDs:
          currentProfile.preferredTLDs as (typeof PREFERRED_TLDS)[number][],
        avoidCategories:
          currentProfile.avoidCategories as (typeof AVOID_CATEGORIES)[number][],
        annualRevenueTarget: currentProfile.annualRevenueTarget as
          | "Under $10K"
          | "$10K to $100K"
          | "$100K to $1 Million"
          | "Over $1 Million",
      });
    }
  }, [isOpen, currentProfile, reset]);

  const toggleArrayValue = (
    field: keyof Pick<
      OnboardingData,
      | "domainAcquisitionMode"
      | "investmentStrategy"
      | "preferredTLDs"
      | "avoidCategories"
    >,
    value: string
  ) => {
    const currentValues = watchedValues[field] || [];
    const newValues = currentValues.includes(value)
      ? currentValues.filter((v) => v !== value)
      : [...currentValues, value];

    // @ts-expect-error - Dynamic field access is complex to type properly
    setValue(field, newValues);
  };

  const onSubmit = async (data: OnboardingData) => {
    setIsSubmitting(true);
    setError(null);

    try {
      const response = await fetch("/api/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error("Failed to update profile");
      }

      await onProfileUpdate();
      onClose();
    } catch (error) {
      console.error("Error updating profile:", error);
      setError("Failed to update profile. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    reset();
    setError(null);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="!max-w-3xl w-full max-h-[90vh] overflow-y-auto">
        <DialogHeader className="space-y-4 pb-8">
          <DialogTitle className="text-3xl font-light text-gray-900">
            Edit Investment Profile
          </DialogTitle>
          <DialogDescription className="text-gray-600 text-lg">
            Update your investment preferences and criteria.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-3">
              <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0" />
              <span className="text-red-700">{error}</span>
            </div>
          )}

          {/* Risk Appetite */}
          <div className="space-y-6">
            <Label className="text-xl font-medium text-gray-900">
              Risk Appetite
            </Label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {(["Conservative", "Moderate", "Aggressive"] as const).map(
                (option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setValue("riskAppetite", option)}
                    className={`p-6 rounded-2xl border transition-all duration-200 ${
                      watchedValues.riskAppetite === option
                        ? "border-gray-900 bg-gray-50"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <div className="text-center space-y-3">
                      <div className="font-medium text-gray-900 text-lg">
                        {option}
                      </div>
                      <div className="text-sm text-gray-600">
                        {option === "Conservative" &&
                          "Lower risk, steady returns"}
                        {option === "Moderate" && "Balanced approach"}
                        {option === "Aggressive" &&
                          "Higher risk, higher potential"}
                      </div>
                    </div>
                  </button>
                )
              )}
            </div>
            {errors.riskAppetite && (
              <p className="text-red-500 text-sm mt-2">
                {errors.riskAppetite.message}
              </p>
            )}
          </div>

          {/* Monthly Budget & Profit Target */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-3">
              <Label className="text-lg font-medium text-gray-900">
                Monthly Budget
              </Label>
              <Input
                {...register("monthlyBudget")}
                placeholder="5,000"
                className="h-12 text-lg rounded-xl border-gray-200 focus:border-gray-400"
              />
              {errors.monthlyBudget && (
                <p className="text-red-500 text-sm">
                  {errors.monthlyBudget.message}
                </p>
              )}
            </div>

            <div className="space-y-3">
              <Label className="text-lg font-medium text-gray-900">
                Profit Target (%)
              </Label>
              <Input
                {...register("profitTargetPercentage", { valueAsNumber: true })}
                type="number"
                placeholder="150"
                className="h-12 text-lg rounded-xl border-gray-200 focus:border-gray-400"
              />
              {errors.profitTargetPercentage && (
                <p className="text-red-500 text-sm">
                  {errors.profitTargetPercentage.message}
                </p>
              )}
            </div>
          </div>

          {/* Domain Acquisition Mode */}
          <div className="space-y-6">
            <Label className="text-xl font-medium text-gray-900">
              Domain Acquisition Mode
            </Label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {DOMAIN_MODES.map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() =>
                    toggleArrayValue("domainAcquisitionMode", mode)
                  }
                  className={`p-4 rounded-2xl border transition-all duration-200 text-left ${
                    watchedValues.domainAcquisitionMode?.includes(mode)
                      ? "border-gray-900 bg-gray-50"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <div className="font-medium text-gray-900">{mode}</div>
                </button>
              ))}
            </div>
            {errors.domainAcquisitionMode && (
              <p className="text-red-500 text-sm">
                {errors.domainAcquisitionMode.message}
              </p>
            )}
          </div>

          {/* Investment Strategy */}
          <div className="space-y-6">
            <Label className="text-xl font-medium text-gray-900">
              Investment Strategy
            </Label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {INVESTMENT_STRATEGIES.map((strategy) => (
                <button
                  key={strategy}
                  type="button"
                  onClick={() =>
                    toggleArrayValue("investmentStrategy", strategy)
                  }
                  className={`p-4 rounded-2xl border transition-all duration-200 text-left ${
                    watchedValues.investmentStrategy?.includes(strategy)
                      ? "border-gray-900 bg-gray-50"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <div className="font-medium text-gray-900">{strategy}</div>
                </button>
              ))}
            </div>
            {errors.investmentStrategy && (
              <p className="text-red-500 text-sm">
                {errors.investmentStrategy.message}
              </p>
            )}
          </div>

          {/* Preferred TLDs */}
          <div className="space-y-6">
            <Label className="text-xl font-medium text-gray-900">
              Preferred TLD Focus
            </Label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {PREFERRED_TLDS.map((tld) => (
                <button
                  key={tld}
                  type="button"
                  onClick={() => toggleArrayValue("preferredTLDs", tld)}
                  className={`p-4 rounded-2xl border transition-all duration-200 text-center ${
                    watchedValues.preferredTLDs?.includes(tld)
                      ? "border-gray-900 bg-gray-50"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <div className="font-medium text-gray-900">{tld}</div>
                </button>
              ))}
            </div>
            {errors.preferredTLDs && (
              <p className="text-red-500 text-sm">
                {errors.preferredTLDs.message}
              </p>
            )}
          </div>

          {/* Annual Revenue Target */}
          <div className="space-y-6">
            <Label className="text-xl font-medium text-gray-900">
              Annual Revenue Target
            </Label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(
                [
                  "Under $10K",
                  "$10K to $100K",
                  "$100K to $1 Million",
                  "Over $1 Million",
                ] as const
              ).map((target) => (
                <button
                  key={target}
                  type="button"
                  onClick={() => setValue("annualRevenueTarget", target)}
                  className={`p-4 rounded-2xl border transition-all duration-200 text-center ${
                    watchedValues.annualRevenueTarget === target
                      ? "border-gray-900 bg-gray-50"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <div className="font-medium text-gray-900">{target}</div>
                </button>
              ))}
            </div>
            {errors.annualRevenueTarget && (
              <p className="text-red-500 text-sm">
                {errors.annualRevenueTarget.message}
              </p>
            )}
          </div>

          {/* Avoid Categories (Optional) */}
          <div className="space-y-6">
            <Label className="text-xl font-medium text-gray-900">
              Categories to Avoid (Optional)
            </Label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {AVOID_CATEGORIES.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => toggleArrayValue("avoidCategories", category)}
                  className={`p-3 rounded-2xl border transition-all duration-200 text-center ${
                    watchedValues.avoidCategories?.includes(category)
                      ? "border-gray-900 bg-gray-50"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <div className="font-medium text-gray-900 text-sm">
                    {category}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Submit Buttons */}
          <div className="flex justify-end gap-4 pt-8 border-t border-gray-100">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={isSubmitting}
              className="px-8 py-3 text-base border-gray-200 hover:bg-gray-50"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="px-8 py-3 text-base bg-gray-900 hover:bg-gray-800 text-white"
            >
              {isSubmitting ? (
                <>
                  <LoadingSpinner size="sm" className="mr-2" />
                  Saving...
                </>
              ) : (
                "Save Changes"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
