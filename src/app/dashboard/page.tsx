"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { useUserState } from "@/components/UserStateProvider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import {
  Target,
  TrendingUp,
  Search,
  PieChart,
  Lightbulb,
  Edit,
  User,
  Settings,
  Upload,
  FileText,
  CheckCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
// charts removed per request
import EditProfileModal from "@/components/EditProfileModal";
import { ChartContainer } from "@/components/ui/chart";
// charts removed

interface PricingTier {
  name: string;
  price_usd: number;
  buyer_persona?: string;
  hold_time?: string;
  rationale?: string;
}

interface MarketAnalysisSignal {
  indicator: string;
  strength?: number;
  confidence?: number;
  evidence?: string[];
  implications?: string[];
}

interface MarketAnalysisPrediction {
  aspect: string;
  timeframe?: string;
  prediction?: string;
  confidence?: number;
  supporting_signals?: string[];
}

interface MarketAnalysisThreatOrOpportunity {
  type?: string;
  description?: string;
  severity?: number;
  timeframe?: string;
  timing?: string;
  mitigation?: string[];
  action_steps?: string[];
}

interface MarketAnalysis {
  market_phase?: string;
  trend_strength?: number;
  confidence?: number;
  signals?: MarketAnalysisSignal[];
  predictions?: MarketAnalysisPrediction[];
  opportunities?: MarketAnalysisThreatOrOpportunity[];
  threats?: MarketAnalysisThreatOrOpportunity[];
}

interface PortfolioSummary {
  total_value?: number;
  risk_adjusted_value?: number;
  value_at_risk?: number;
  risk_score?: number;
  market_phase?: string;
  trend_strength?: number;
  pricing_range?: {
    floor?: number;
    strategic?: number;
    spread?: number;
  };
  investment_outlook?: string;
}

interface PortfolioAnalysis {
  total_value?: number;
  risk_adjusted_value?: number;
  opportunities?: any[];
  gaps?: any[];
  recommendations?: any[];
  confidence?: number;
}

interface RiskAnalysis {
  overall_score?: number;
  base_score?: number;
  adjusted_score?: number;
  primary_factors?: any[];
  emerging_risks?: any[];
  market_risks?: any[];
  confidence?: number;
}

interface DomainReport {
  domain: string;
  market_analysis?: MarketAnalysis;
  portfolio_analysis?: PortfolioAnalysis;
  portfolio_summary?: PortfolioSummary;
  risk_analysis?: RiskAnalysis;
  pricing_tiers?: PricingTier[];
}

interface DomainRecommendation {
  domain: string;
  recommendations: string[];
}

export default function DashboardPage() {
  const {
    isLoading,
    hasProfile,
    profile,
    error,
    refreshProfile,
    needsOnboarding,
    isInitialized,
  } = useUserState();
  const [domains, setDomains] = useState<string[]>([]);
  const [domainInput, setDomainInput] = useState("");
  const [onboardingPayload, setOnboardingPayload] = useState<any | null>(null);
  const [selectedDomain, setSelectedDomain] = useState<string | null>(null);
  const [loadingDomain, setLoadingDomain] = useState<string | null>(null);
  const [reportsByDomain, setReportsByDomain] = useState<
    Record<string, DomainReport>
  >({});
  const [reportError, setReportError] = useState<string | null>(null);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState<number>(0);
  const [loadingMessageIndex, setLoadingMessageIndex] = useState<number>(0);
  const progressIntervalRef = useRef<ReturnType<typeof setInterval> | null>(
    null
  );
  const messageIntervalRef = useRef<ReturnType<typeof setInterval> | null>(
    null
  );
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDragActive, setIsDragActive] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const router = useRouter();
  const { isSignedIn, isLoaded, user } = useUser();

  // Handle redirects only after everything is initialized
  useEffect(() => {
    if (!isLoaded || !isInitialized) return;

    if (!isSignedIn) {
      router.push("/");
      return;
    }

    if (needsOnboarding && !hasProfile) {
      router.push("/onboarding");
      return;
    }
  }, [
    isLoaded,
    isInitialized,
    isSignedIn,
    needsOnboarding,
    hasProfile,
    router,
  ]);

  // Load onboarding data explicitly and store locally for report payload
  useEffect(() => {
    const loadOnboarding = async () => {
      try {
        const res = await fetch("/api/onboarding", {
          cache: "no-store",
          headers: { "Cache-Control": "no-cache" },
        });
        if (!res.ok) return;
        const data = await res.json();
        setOnboardingPayload(data?.profile ?? null);
      } catch (e) {
        // ignore; rely on context profile as fallback if needed
      }
    };
    if (isLoaded && isSignedIn && isInitialized) {
      loadOnboarding();
    }
  }, [isLoaded, isSignedIn, isInitialized]);

  const handleAddDomain = () => {
    if (domainInput.trim()) {
      setDomains([...domains, domainInput.trim()]);
      setDomainInput("");
    }
  };

  const handleFileUpload = (file: File) => {
    const isCSV =
      file.type === "text/csv" || file.name.toLowerCase().endsWith(".csv");

    if (file && isCSV) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const text = e.target?.result as string;
        const lines = text
          .split("\n")
          .map((line) => line.trim())
          .filter((line) => line && !line.startsWith("#")) // Filter out comments
          .map((line) => line.split(",")[0].trim()) // Take first column if multiple columns
          .filter((domain) => domain.length > 0);
        setDomains([...domains, ...lines]);
        setUploadSuccess(true);
        setTimeout(() => setUploadSuccess(false), 3000);
      };
      reader.readAsText(file);
    } else {
      alert("Please upload a valid CSV file.");
    }
  };

  const handleCsvUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      handleFileUpload(file);
    }
  };

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    const files = Array.from(e.dataTransfer.files);
    const csvFile = files.find(
      (file) => file.type === "text/csv" || file.name.endsWith(".csv")
    );

    if (csvFile) {
      handleFileUpload(csvFile);
    }
  };

  function parseDollarRangeToNumber(input?: string): number | null {
    if (!input) return null;
    try {
      const matches = Array.from(
        input.matchAll(/\$?\s*([0-9]+(?:\.[0-9]+)?)([KkMm]?)/g)
      );
      if (matches.length === 0) return null;
      const values = matches.map((m) => {
        const num = parseFloat(m[1]);
        const suffix = (m[2] || "").toLowerCase();
        if (suffix === "k") return num * 1_000;
        if (suffix === "m") return num * 1_000_000;
        return num;
      });
      if (values.length === 1) return values[0];
      const avg = values.reduce((a, b) => a + b, 0) / values.length;
      return Math.round(avg);
    } catch {
      return null;
    }
  }

  function buildReportPayloadFromProfile(p: any) {
    if (!p) return null;
    const monthly = parseFloat(
      String(p.monthlyBudget ?? "").replace(/[^0-9.]/g, "")
    );
    const annual = parseDollarRangeToNumber(p.annualRevenueTarget);
    const preferred = Array.isArray(p.preferredTLDs)
      ? p.preferredTLDs
          .map((t: string) => {
            const m = t.match(/(\.[a-z0-9]+)/i);
            return m ? m[1].toLowerCase() : undefined;
          })
          .filter(Boolean)
      : [];
    return {
      name: p.name || "Balanced Growth",
      acquire_domain: true,
      risk_appetite: p.riskAppetite || "Moderate",
      investment_strategy: Array.isArray(p.investmentStrategy)
        ? p.investmentStrategy.join(", ")
        : String(p.investmentStrategy || ""),
      monthly_acquisition_budget: Number.isFinite(monthly) ? monthly : 0,
      minimum_profit_target: p.profitTargetPercentage
        ? Number(p.profitTargetPercentage) / 100
        : 0.75,
      annual_revenue_target: annual ?? 200000,
      preferred_tlds: preferred.length
        ? (preferred as string[])
        : [".com", ".ai", ".io"],
      categories_to_avoid: Array.isArray(p.avoidCategories)
        ? p.avoidCategories
        : [],
    };
  }

  const handleAnalyzeDomain = async (domain: string) => {
    if (!domain) return;
    setReportError(null);
    setSelectedDomain(domain);
    setIsReportModalOpen(true);
    // If we already have a cached report, just show it without refetching
    if (reportsByDomain[domain]) {
      setLoadingDomain(null);
      return;
    }
    setLoadingDomain(domain);
    // start creative loader
    setLoadingProgress(0);
    setLoadingMessageIndex(0);
    if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);
    if (messageIntervalRef.current) clearInterval(messageIntervalRef.current);
    progressIntervalRef.current = setInterval(() => {
      setLoadingProgress((prev) => {
        const increment = Math.max(
          1,
          Math.min(7, Math.round(Math.random() * 7))
        );
        const next = prev + increment;
        return next >= 90 ? 90 : next; // pause near completion
      });
    }, 1200);
    messageIntervalRef.current = setInterval(() => {
      setLoadingMessageIndex((i) => (i + 1) % 6);
    }, 3500);
    try {
      const payload = buildReportPayloadFromProfile(
        onboardingPayload || profile
      );
      const startRes = await fetch(
        `/api/make-report/${encodeURIComponent(domain)}?async=1`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          // 5 minute timeout via AbortController polyfill pattern
          // Note: native fetch in browsers doesn't support a timeout option; we rely on server hold
          body: JSON.stringify(payload ?? {}),
        }
      );
      if (!startRes.ok) {
        const text = await startRes.text();
        throw new Error(text || `Failed with status ${startRes.status}`);
      }
      const startJson = await startRes.json();
      const pollUrl: string = startJson?.poll;
      if (!pollUrl) {
        throw new Error("No poll URL returned");
      }
      // Poll indefinitely until we get a response (no timeout)
      while (true) {
        await new Promise((r) => setTimeout(r, 1000));
        const joinChar = pollUrl.includes("?") ? "&" : "?";
        const pollRes = await fetch(`${pollUrl}${joinChar}waitMs=10000`, {
          cache: "no-store",
        });
        if (pollRes.status === 200) {
          const data: DomainReport = await pollRes.json();
          setReportsByDomain((prev) => ({ ...prev, [domain]: data }));
          setLoadingProgress(100);
          break;
        }
        if (!pollRes.ok && pollRes.status !== 202) {
          const text = await pollRes.text();
          throw new Error(text || `Polling failed (${pollRes.status})`);
        }
        // Continue polling indefinitely - no timeout
      }
    } catch (e: any) {
      setReportError(e?.message || "Failed to analyze domain");
    } finally {
      if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current);
        progressIntervalRef.current = null;
      }
      if (messageIntervalRef.current) {
        clearInterval(messageIntervalRef.current);
        messageIntervalRef.current = null;
      }
      setLoadingDomain(null);
    }
  };

  // cleanup on unmount
  useEffect(() => {
    return () => {
      if (progressIntervalRef.current)
        clearInterval(progressIntervalRef.current);
      if (messageIntervalRef.current) clearInterval(messageIntervalRef.current);
    };
  }, []);

  const handleRemoveDomain = (index: number) => {
    setDomains(domains.filter((_, i) => i !== index));
  };

  // Show loading state while initializing or loading data
  if (!isLoaded || !isInitialized || isLoading) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center">
        <div className="text-center space-y-8 max-w-md mx-auto">
          <div className="w-12 h-12 mx-auto">
            <LoadingSpinner size="lg" className="w-full h-full text-gray-400" />
          </div>
          <div className="space-y-4">
            <h2 className="text-2xl font-light text-gray-900">
              Loading Dashboard
            </h2>
            <p className="text-gray-600 leading-relaxed">
              Preparing your workspace...
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Show error state
  if (error) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center">
        <div className="text-center space-y-8 max-w-md mx-auto px-8">
          <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto">
            <span className="text-gray-600 text-2xl">⚠️</span>
          </div>
          <div className="space-y-4">
            <h2 className="text-2xl font-light text-gray-900">
              Something went wrong
            </h2>
            <p className="text-gray-600 leading-relaxed">{error}</p>
          </div>
          <div className="space-y-3">
            <Button
              onClick={refreshProfile}
              className="w-full bg-gray-900 hover:bg-gray-800 text-white"
            >
              Try Again
            </Button>
            <Button
              variant="outline"
              onClick={() => router.push("/")}
              className="w-full border-gray-200 text-gray-700 hover:bg-gray-50"
            >
              Go Home
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // The UserStateProvider will handle redirecting to onboarding if needed
  // So if we reach here, we should have a valid profile
  if (!hasProfile || !profile) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center">
        <div className="text-center space-y-8 max-w-md mx-auto px-8">
          <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto">
            <Target className="w-8 h-8 text-gray-600" />
          </div>
          <div className="space-y-4">
            <h2 className="text-2xl font-light text-gray-900">
              Complete Your Setup
            </h2>
            <p className="text-gray-600 leading-relaxed">
              Please complete your profile to access the dashboard.
            </p>
          </div>
          <Button
            onClick={() => router.push("/onboarding")}
            className="w-full bg-gray-900 hover:bg-gray-800 text-white"
          >
            Complete Setup
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50/30">
      {/* Compact Header */}
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-light text-gray-900">
                Welcome back, {user?.firstName || "Investor"}
              </h1>
              <p className="text-gray-500 text-sm mt-1">
                Your domain investment dashboard
              </p>
            </div>
            <Button
              variant="outline"
              onClick={() => setIsEditModalOpen(true)}
              className="bg-white border-gray-200 hover:bg-gray-50 text-gray-700 px-4 py-2 text-sm"
            >
              <Edit className="w-4 h-4 mr-2" />
              Edit Profile
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Main Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Profile Overview (scrollable) */}
          <div className="lg:col-span-1 space-y-6 max-h-[calc(100vh-8rem)] overflow-y-auto pr-2">
            {/* Quick Stats */}
            <div className="bg-white rounded-2xl border border-gray-100 p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Investment Profile
              </h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Risk Appetite</span>
                  <span className="font-medium text-gray-900">
                    {profile.riskAppetite}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Monthly Budget</span>
                  <span className="font-medium text-gray-900">
                    ${profile.monthlyBudget}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Profit Target</span>
                  <span className="font-medium text-green-600">
                    {profile.profitTargetPercentage}%
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">
                    Investment Strategy
                  </span>
                  <span
                    className="font-medium text-gray-900 text-sm"
                    dangerouslySetInnerHTML={{
                      __html: profile.investmentStrategy.join("<br />"),
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Domain List */}
            {domains.length > 0 && (
              <div className="bg-white rounded-2xl border border-gray-100 p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-medium text-gray-900">
                    Domains ({domains.length})
                  </h3>
                  <span className="text-xs text-gray-500">
                    Click a domain to analyze
                  </span>
                </div>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {domains.map((domain, index) => (
                    <div
                      key={index}
                      className={`flex items-center justify-between p-3 rounded-xl border ${
                        selectedDomain === domain
                          ? "bg-gray-100 border-gray-200"
                          : "bg-gray-50 border-transparent"
                      } cursor-pointer`}
                      onClick={() => handleAnalyzeDomain(domain)}
                    >
                      <span className="font-medium text-gray-900 text-sm flex items-center gap-2">
                        {domain}
                        {loadingDomain === domain && (
                          <LoadingSpinner size="sm" />
                        )}
                      </span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRemoveDomain(index);
                        }}
                        className="text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg h-8 w-8 p-0"
                      >
                        ×
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column - Domain Input & Analysis */}
          <div className="lg:col-span-2 space-y-6">
            {/* Domain Input Section */}
            <div className="bg-white rounded-2xl border border-gray-100 p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-6">
                Add Domains for Analysis
              </h3>

              {/* Manual Input */}
              <div className="space-y-4 mb-6">
                <div className="flex gap-3">
                  <Input
                    value={domainInput}
                    onChange={(e) => setDomainInput(e.target.value)}
                    placeholder="Enter domain (e.g., example.com)"
                    className="flex-1 border-gray-200 focus:border-gray-400 rounded-xl"
                    onKeyPress={(e) => e.key === "Enter" && handleAddDomain()}
                  />
                  <Button
                    onClick={handleAddDomain}
                    disabled={!domainInput.trim()}
                    className="bg-gray-900 hover:bg-gray-800 text-white px-6 rounded-xl"
                  >
                    Add
                  </Button>
                </div>
              </div>

              {/* Drag and Drop */}
              <div className="relative">
                <div className="absolute inset-x-0 top-0 flex items-center">
                  <div className="flex-1 border-t border-gray-200"></div>
                  <span className="px-3 text-sm text-gray-500 bg-white">
                    or upload CSV
                  </span>
                  <div className="flex-1 border-t border-gray-200"></div>
                </div>

                <div className="pt-6">
                  <div
                    className={`relative border-2 border-dashed rounded-xl p-6 text-center transition-all duration-200 cursor-pointer ${
                      uploadSuccess
                        ? "border-green-400 bg-green-50"
                        : isDragActive
                        ? "border-gray-400 bg-gray-50"
                        : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                    }`}
                    onDragEnter={handleDragEnter}
                    onDragLeave={handleDragLeave}
                    onDragOver={handleDragOver}
                    onDrop={handleDrop}
                  >
                    <input
                      type="file"
                      accept=".csv"
                      onChange={handleCsvUpload}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                    <div className="space-y-3">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center mx-auto transition-colors ${
                          uploadSuccess ? "bg-green-100" : "bg-gray-100"
                        }`}
                      >
                        {uploadSuccess ? (
                          <CheckCircle className="w-5 h-5 text-green-600" />
                        ) : isDragActive ? (
                          <FileText className="w-5 h-5 text-gray-600" />
                        ) : (
                          <Upload className="w-5 h-5 text-gray-600" />
                        )}
                      </div>
                      <div className="space-y-1">
                        <p
                          className={`text-sm font-medium ${
                            uploadSuccess ? "text-green-900" : "text-gray-900"
                          }`}
                        >
                          {uploadSuccess
                            ? "File uploaded successfully!"
                            : isDragActive
                            ? "Drop your CSV file here"
                            : "Drag and drop CSV file"}
                        </p>
                        <p className="text-xs text-gray-500">
                          {uploadSuccess
                            ? "Domains added to your list"
                            : "or click to browse"}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Report Sheet (in-page side panel) */}
            <Sheet open={isReportModalOpen} onOpenChange={setIsReportModalOpen}>
              <SheetContent
                side="right"
                className="w-full sm:max-w-2xl overflow-x-scroll"
              >
                <SheetHeader className="pb-0">
                  <SheetTitle>
                    Domain Report{selectedDomain ? `: ${selectedDomain}` : ""}
                  </SheetTitle>
                </SheetHeader>
                <div className="p-4 pt-2">
                  {loadingDomain === selectedDomain && (
                    <div className="w-full" role="status" aria-live="polite">
                      <div className="mb-2 text-sm text-gray-600 flex items-center gap-2">
                        <span className="relative flex h-2 w-2">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-gray-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-gray-600"></span>
                        </span>
                        Working on it — this can take ~2 minutes
                      </div>
                      <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-2 bg-gradient-to-r from-gray-700 via-gray-500 to-gray-700 rounded-full"
                          style={{ width: `${loadingProgress}%` }}
                        />
                      </div>
                      <div className="mt-2 text-xs text-gray-500">
                        {(() => {
                          const msgs = [
                            "Parsing market signals",
                            "Crunching sales comps",
                            "Evaluating trend strength",
                            "Scoring risk factors",
                            "Building pricing tiers",
                            "Tuning recommendations",
                          ];
                          return msgs[loadingMessageIndex] || msgs[0];
                        })()}
                        <span className="ml-2 text-gray-400">
                          ({loadingProgress}%)
                        </span>
                      </div>
                      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="p-4 border border-gray-100 rounded-2xl">
                          <div className="h-4 w-32 bg-gray-100 rounded mb-3 animate-pulse" />
                          <div className="space-y-2">
                            <div className="h-3 w-3/4 bg-gray-100 rounded animate-pulse" />
                            <div className="h-3 w-2/3 bg-gray-100 rounded animate-pulse" />
                            <div className="h-3 w-1/2 bg-gray-100 rounded animate-pulse" />
                          </div>
                        </div>
                        <div className="p-4 border border-gray-100 rounded-2xl">
                          <div className="h-4 w-40 bg-gray-100 rounded mb-3 animate-pulse" />
                          <div className="space-y-2">
                            <div className="h-3 w-4/5 bg-gray-100 rounded animate-pulse" />
                            <div className="h-3 w-2/3 bg-gray-100 rounded animate-pulse" />
                            <div className="h-3 w-1/3 bg-gray-100 rounded animate-pulse" />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {reportError && (
                    <p className="text-sm text-red-600 mb-3">{reportError}</p>
                  )}

                  {selectedDomain && reportsByDomain[selectedDomain] && (
                    <div className="space-y-6">
                      {/* Summary Stats */}
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                          <div className="text-xs text-gray-500">
                            Market Phase
                          </div>
                          <div className="text-sm font-medium text-gray-900 mt-1">
                            {reportsByDomain[selectedDomain].market_analysis
                              ?.market_phase || "—"}
                          </div>
                        </div>
                        <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                          <div className="text-xs text-gray-500">
                            Trend Strength
                          </div>
                          <div className="text-sm font-medium text-gray-900 mt-1">
                            {reportsByDomain[selectedDomain].market_analysis
                              ?.trend_strength ?? "—"}
                          </div>
                        </div>
                        <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                          <div className="text-xs text-gray-500">
                            Risk Score
                          </div>
                          <div className="text-sm font-medium text-gray-900 mt-1">
                            {reportsByDomain[selectedDomain].portfolio_summary
                              ?.risk_score ??
                              reportsByDomain[selectedDomain].risk_analysis
                                ?.overall_score ??
                              "—"}
                          </div>
                        </div>
                        <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                          <div className="text-xs text-gray-500">Outlook</div>
                          <div className="text-sm font-medium text-gray-900 mt-1">
                            {reportsByDomain[selectedDomain].portfolio_summary
                              ?.investment_outlook || "—"}
                          </div>
                        </div>
                      </div>

                      {/* Portfolio Summary */}
                      {reportsByDomain[selectedDomain].portfolio_summary && (
                        <div className="bg-white rounded-2xl border border-gray-100 p-5">
                          <h4 className="text-base font-medium text-gray-900 mb-3">
                            Portfolio Summary
                          </h4>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-700">
                            <div>
                              <div className="text-gray-500">Total Value</div>
                              <div className="font-medium">
                                $
                                {
                                  reportsByDomain[selectedDomain]
                                    .portfolio_summary?.total_value
                                }
                              </div>
                            </div>
                            <div>
                              <div className="text-gray-500">Risk-Adjusted</div>
                              <div className="font-medium">
                                $
                                {
                                  reportsByDomain[selectedDomain]
                                    .portfolio_summary?.risk_adjusted_value
                                }
                              </div>
                            </div>
                            <div>
                              <div className="text-gray-500">Value at Risk</div>
                              <div className="font-medium">
                                $
                                {reportsByDomain[selectedDomain]
                                  .portfolio_summary?.value_at_risk ?? "—"}
                              </div>
                            </div>
                            <div>
                              <div className="text-gray-500">Trend</div>
                              <div className="font-medium">
                                {reportsByDomain[selectedDomain]
                                  .portfolio_summary?.trend_strength ?? "—"}
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Market Analysis */}
                      {reportsByDomain[selectedDomain].market_analysis && (
                        <div className="bg-white rounded-2xl border border-gray-100 p-5">
                          <h4 className="text-base font-medium text-gray-900 mb-3">
                            Market Analysis
                          </h4>
                          <div className="text-sm text-gray-700 space-y-2">
                            {reportsByDomain[selectedDomain].market_analysis
                              ?.signals?.length ? (
                              <div>
                                <div className="text-gray-900 font-medium mb-1">
                                  Signals
                                </div>
                                <ul className="list-disc ml-5 space-y-1">
                                  {reportsByDomain[
                                    selectedDomain
                                  ].market_analysis!.signals!.map((s, idx) => (
                                    <li key={idx}>
                                      <span className="font-medium">
                                        {s.indicator}
                                      </span>
                                      {typeof s.strength !== "undefined" && (
                                        <span className="text-gray-500">
                                          {" "}
                                          — strength {s.strength}
                                        </span>
                                      )}
                                      {s.evidence?.length ? (
                                        <span className="text-gray-500">
                                          ; evidence: {s.evidence.join(", ")}
                                        </span>
                                      ) : null}
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            ) : null}
                          </div>
                        </div>
                      )}

                      {/* Risk Analysis */}
                      {reportsByDomain[selectedDomain].risk_analysis && (
                        <div className="bg-white rounded-2xl border border-gray-100 p-5">
                          <h4 className="text-base font-medium text-gray-900 mb-3">
                            Risk Analysis
                          </h4>
                          <div className="text-sm text-gray-700 space-y-2">
                            <div className="flex flex-wrap gap-6">
                              <div>
                                <span className="text-gray-500">Overall:</span>{" "}
                                {
                                  reportsByDomain[selectedDomain].risk_analysis
                                    ?.overall_score
                                }
                              </div>
                              <div>
                                <span className="text-gray-500">Base:</span>{" "}
                                {reportsByDomain[selectedDomain].risk_analysis
                                  ?.base_score ?? "—"}
                              </div>
                              <div>
                                <span className="text-gray-500">Adjusted:</span>{" "}
                                {reportsByDomain[selectedDomain].risk_analysis
                                  ?.adjusted_score ?? "—"}
                              </div>
                              <div>
                                <span className="text-gray-500">
                                  Confidence:
                                </span>{" "}
                                {reportsByDomain[selectedDomain].risk_analysis
                                  ?.confidence ?? "—"}
                              </div>
                            </div>
                            {reportsByDomain[selectedDomain].risk_analysis
                              ?.primary_factors?.length ? (
                              <div>
                                <div className="text-gray-900 font-medium mb-1">
                                  Primary Factors
                                </div>
                                <ul className="list-disc ml-5 space-y-1">
                                  {reportsByDomain[
                                    selectedDomain
                                  ].risk_analysis!.primary_factors!.map(
                                    (f: any, idx: number) => (
                                      <li key={idx}>
                                        {f.factor || "Factor"}:{" "}
                                        <span className="text-gray-500">
                                          {f.explanation}
                                        </span>
                                      </li>
                                    )
                                  )}
                                </ul>
                              </div>
                            ) : null}
                          </div>
                        </div>
                      )}

                      {/* Pricing Tiers */}
                      {reportsByDomain[selectedDomain].pricing_tiers?.length ? (
                        <div className="bg-white rounded-2xl border border-gray-100 p-5">
                          <h4 className="text-base font-medium text-gray-900 mb-3">
                            Pricing Tiers
                          </h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {reportsByDomain[selectedDomain].pricing_tiers!.map(
                              (t, idx) => (
                                <div
                                  key={idx}
                                  className="rounded-xl border border-gray-100 p-4"
                                >
                                  <div className="flex items-center justify-between mb-1">
                                    <div className="font-medium text-gray-900">
                                      {t.name}
                                    </div>
                                    <div className="text-gray-900 font-semibold">
                                      ${t.price_usd}
                                    </div>
                                  </div>
                                  {t.buyer_persona && (
                                    <div className="text-gray-500">
                                      {t.buyer_persona}
                                    </div>
                                  )}
                                  {t.hold_time && (
                                    <div className="text-gray-500">
                                      Hold: {t.hold_time}
                                    </div>
                                  )}
                                  {t.rationale && (
                                    <details className="mt-2 text-xs text-gray-700">
                                      <summary className="cursor-pointer text-gray-700">
                                        Rationale
                                      </summary>
                                      <p className="mt-1 leading-relaxed whitespace-pre-wrap">
                                        {t.rationale}
                                      </p>
                                    </details>
                                  )}
                                </div>
                              )
                            )}
                          </div>
                        </div>
                      ) : null}
                    </div>
                  )}
                </div>
              </SheetContent>
            </Sheet>

            {/* Welcome State */}
            {domains.length === 0 && (
              <div className="bg-white rounded-2xl border border-gray-100 p-8 text-center">
                <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <PieChart className="w-8 h-8 text-gray-600" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  Ready to Analyze Domains
                </h3>
                <p className="text-gray-600 text-sm">
                  Add domains above to get started with your investment analysis
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Edit Profile Modal */}
        <EditProfileModal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          currentProfile={profile}
          onProfileUpdate={refreshProfile}
        />
      </div>
    </div>
  );
}
