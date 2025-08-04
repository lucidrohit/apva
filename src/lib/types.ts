// Types for the application

export interface UserProfile {
  domainAcquisitionMode: string[];
  riskAppetite: string;
  investmentStrategy: string[];
  monthlyBudget: string;
  profitTargetPercentage: number;
  annualRevenueTarget: string;
  preferredTLDs: string[];
  avoidCategories: string[];
}

export interface DomainRecommendation {
  domain: string;
  recommendations: string[];
}