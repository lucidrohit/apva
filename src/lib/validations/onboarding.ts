import { z } from "zod";

// Onboarding validation schema using Zod
export const onboardingSchema = z.object({
  domainAcquisitionMode: z
    .array(
      z.enum([
        "Hand Registration",
        "Deleting Auctions",
        "Expired Auctions",
        "Closeouts",
      ])
    )
    .min(1, "Please select at least one acquisition mode"),

  riskAppetite: z.enum(["Conservative", "Moderate", "Aggressive"], {
    errorMap: () => ({ message: "Please select your risk appetite" }),
  }),

  investmentStrategy: z
    .array(
      z.enum([
        "Long-Term Hold",
        "Medium-Term Growth",
        "Quick Flip",
        "Development",
      ])
    )
    .min(1, "Please select at least one investment strategy"),

  monthlyBudget: z
    .string()
    .min(1, "Please specify your monthly budget")
    .max(50, "Budget description too long"),

  profitTargetPercentage: z
    .number()
    .min(0, "Profit target cannot be negative")
    .max(500, "Profit target cannot exceed 500%"),

  annualRevenueTarget: z.enum(
    ["Under $10K", "$10K to $100K", "$100K to $1 Million", "Over $1 Million"],
    {
      errorMap: () => ({ message: "Please select your annual revenue target" }),
    }
  ),

  preferredTLDs: z
    .array(
      z.enum(["Mostly .coms", "Mostly .ai", "Mostly ccTLDs", "Mostly ngTLDs"])
    )
    .min(1, "Please select at least one TLD preference"),

  avoidCategories: z
    .array(
      z.enum([
        "Generic",
        "Brandable",
        "Keyword",
        "Exact Match",
        "Acronym",
        "Geo-specific",
      ])
    )
    .optional()
    .default([]),
});

// Type inference from schema
export type OnboardingData = z.infer<typeof onboardingSchema>;
