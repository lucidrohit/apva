"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { useUserState } from "@/components/UserStateProvider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { Target, TrendingUp, Search, PieChart, Lightbulb } from "lucide-react";
import { Badge } from "@/components/ui/badge";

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
    isInitialized 
  } = useUserState();
  const [domains, setDomains] = useState<string[]>([]);
  const [domainInput, setDomainInput] = useState("");
  const [recommendations, setRecommendations] = useState<
    DomainRecommendation[]
  >([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const router = useRouter();
  const { isSignedIn, isLoaded } = useUser();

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
  }, [isLoaded, isInitialized, isSignedIn, needsOnboarding, hasProfile, router]);

  const handleAddDomain = () => {
    if (domainInput.trim()) {
      setDomains([...domains, domainInput.trim()]);
      setDomainInput("");
    }
  };

  const handleCsvUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const text = e.target?.result as string;
        const lines = text
          .split("\n")
          .map((line) => line.trim())
          .filter((line) => line);
        setDomains([...domains, ...lines]);
      };
      reader.readAsText(file);
    }
  };

  const handleGetRecommendations = async () => {
    setIsProcessing(true);
    try {
      // Simulate API call to get recommendations
      const mockRecommendations = domains.map((domain) => ({
        domain,
        recommendations: [
          `Recommendation 1 for ${domain}: $1000 - Based on market trends`,
          `Recommendation 2 for ${domain}: $1200 - Based on similar sales`,
          `Recommendation 3 for ${domain}: $1500 - Based on TLD value`,
          `Recommendation 4 for ${domain}: $1800 - Based on keyword strength`,
          `Recommendation 5 for ${domain}: $2000 - Based on brandability`,
          `Recommendation 6 for ${domain}: $2500 - Based on future potential`,
        ],
      }));
      setRecommendations(mockRecommendations);
    } catch (error) {
      console.error("Error getting recommendations:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRemoveDomain = (index: number) => {
    setDomains(domains.filter((_, i) => i !== index));
  };

  // Show loading state while initializing or loading data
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
              Loading Your Dashboard
            </h2>
            <p className="text-gray-600 leading-relaxed">
              Initializing your personalized dashboard...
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

  // Show error state
  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex flex-col items-center justify-center p-4">
        <div className="bg-white shadow-xl rounded-2xl p-8 max-w-md text-center space-y-6 border border-gray-100">
          <div className="flex justify-center">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center">
              <span className="text-red-600 text-2xl">⚠️</span>
            </div>
          </div>
          <div className="space-y-3">
            <h2 className="text-xl font-semibold text-gray-800">
              Something went wrong
            </h2>
            <p className="text-gray-600">{error}</p>
          </div>
          <div className="space-y-3">
            <Button
              onClick={refreshProfile}
              className="w-full bg-blue-600 hover:bg-blue-700"
            >
              Try Again
            </Button>
            <Button
              variant="outline"
              onClick={() => router.push("/")}
              className="w-full"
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
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex flex-col items-center justify-center p-4">
        <div className="bg-white shadow-xl rounded-2xl p-8 max-w-md text-center space-y-6 border border-gray-100">
          <div className="flex justify-center">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
              <Target className="w-8 h-8 text-blue-600" />
            </div>
          </div>
          <div className="space-y-3">
            <h2 className="text-xl font-semibold text-gray-800">
              Setting up your profile
            </h2>
            <p className="text-gray-600">
              Please complete your onboarding to access the dashboard.
            </p>
          </div>
          <Button
            onClick={() => router.push("/onboarding")}
            className="w-full bg-blue-600 hover:bg-blue-700"
          >
            Complete Setup
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-4 md:p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="text-center mb-10 animate-in">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            Domain Investment Dashboard
          </h1>
          <p className="text-gray-600 text-lg max-w-2xl mx-auto">
            Your personalized domain investment dashboard is ready. Here&rsquo;s
            your profile overview and recommendations.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Profile Summary */}
          <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm animate-in slide-in-from-right-5">
            <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50 py-4 rounded-t-lg">
              <CardTitle className="text-lg font-semibold text-blue-700 flex items-center gap-2">
                <Target className="h-5 w-5 text-blue-600" />
                Investment Profile
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-6">
              <div>
                <span className="text-sm text-gray-500 block mb-2">
                  Risk Appetite
                </span>
                <Badge
                  variant={
                    profile.riskAppetite === "Conservative"
                      ? "secondary"
                      : profile.riskAppetite === "Moderate"
                      ? "default"
                      : "destructive"
                  }
                  className="text-sm py-2 px-4 font-medium"
                >
                  {profile.riskAppetite}
                </Badge>
              </div>
              <div>
                <span className="text-sm text-gray-500 block mb-2">
                  Monthly Budget
                </span>
                <span className="font-semibold text-lg text-gray-800">
                  {profile.monthlyBudget}
                </span>
              </div>
              <div>
                <span className="text-sm text-gray-500 block mb-2">
                  Profit Target
                </span>
                <span className="font-semibold text-lg text-gray-800">
                  {profile.profitTargetPercentage}%
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Domain Input */}
          <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm animate-in slide-in-from-right-5">
            <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50 py-4 rounded-t-lg">
              <CardTitle className="text-lg font-semibold text-blue-700 flex items-center gap-2">
                <Search className="h-5 w-5 text-blue-600" />
                Add Domains
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-4">
              <div className="space-y-2">
                <Label
                  htmlFor="domainInput"
                  className="text-sm text-gray-600 font-medium"
                >
                  Add Domain Manually
                </Label>
                <div className="flex gap-2">
                  <Input
                    id="domainInput"
                    value={domainInput}
                    onChange={(e) => setDomainInput(e.target.value)}
                    placeholder="e.g., example.com"
                    className="flex-1 border-gray-300 focus:border-blue-400"
                  />
                  <Button
                    onClick={handleAddDomain}
                    disabled={!domainInput.trim()}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    Add
                  </Button>
                </div>
              </div>
              <div className="space-y-2">
                <Label
                  htmlFor="csvUpload"
                  className="text-sm text-gray-600 font-medium"
                >
                  Upload CSV File
                </Label>
                <Input
                  id="csvUpload"
                  type="file"
                  accept=".csv"
                  onChange={handleCsvUpload}
                  className="flex-1 border-gray-300 focus:border-blue-400"
                />
              </div>
              <div className="space-y-2">
                <span className="text-sm text-gray-600 font-medium block">
                  Added Domains ({domains.length})
                </span>
                {domains.length > 0 ? (
                  <div className="border rounded-lg p-3 max-h-32 overflow-y-auto bg-gray-50/50">
                    <ul className="space-y-2">
                      {domains.map((domain, index) => (
                        <li
                          key={index}
                          className="flex justify-between items-center text-sm p-2 bg-white rounded-md border border-gray-200 shadow-sm"
                        >
                          <span className="font-medium text-gray-700">
                            {domain}
                          </span>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleRemoveDomain(index)}
                            className="text-red-500 hover:text-red-700 hover:bg-red-50"
                          >
                            Remove
                          </Button>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : (
                  <div className="text-sm text-gray-400 italic py-6 text-center border rounded-lg bg-gray-50/30">
                    No domains added yet.
                  </div>
                )}
              </div>
              <Button
                onClick={handleGetRecommendations}
                disabled={domains.length === 0 || isProcessing}
                className="w-full mt-4 bg-blue-600 hover:bg-blue-700"
              >
                {isProcessing ? (
                  <>
                    <LoadingSpinner
                      size="sm"
                      className="border-white border-t-transparent mr-2"
                    />
                    Processing...
                  </>
                ) : (
                  "Get Recommendations"
                )}
              </Button>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm animate-in slide-in-from-right-5">
            <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50 py-4 rounded-t-lg">
              <CardTitle className="text-lg font-semibold text-blue-700 flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-blue-600" />
                Quick Actions
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-4">
              <Button
                variant="outline"
                className="w-full h-20 flex flex-col items-center gap-2 hover:bg-blue-50 hover:border-blue-300 transition-all border-gray-300"
              >
                <Search className="h-6 w-6 text-blue-600" />
                <div className="text-center">
                  <div className="font-semibold text-gray-800">
                    Domain Search
                  </div>
                  <div className="text-xs text-gray-500">
                    Find domains matching your criteria
                  </div>
                </div>
              </Button>

              <Button
                variant="outline"
                className="w-full h-20 flex flex-col items-center gap-2 hover:bg-green-50 hover:border-green-300 transition-all border-gray-300"
              >
                <PieChart className="h-6 w-6 text-green-600" />
                <div className="text-center">
                  <div className="font-semibold text-gray-800">
                    Portfolio Analysis
                  </div>
                  <div className="text-xs text-gray-500">
                    Analyze your current domains
                  </div>
                </div>
              </Button>

              <Button
                variant="outline"
                className="w-full h-20 flex flex-col items-center gap-2 hover:bg-purple-50 hover:border-purple-300 transition-all border-gray-300"
              >
                <TrendingUp className="h-6 w-6 text-purple-600" />
                <div className="text-center">
                  <div className="font-semibold text-gray-800">
                    Market Insights
                  </div>
                  <div className="text-xs text-gray-500">
                    Get latest market trends
                  </div>
                </div>
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Recommendations */}
        {recommendations.length > 0 && (
          <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm animate-in">
            <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50 py-4 rounded-t-lg">
              <CardTitle className="text-lg font-semibold text-blue-700 flex items-center gap-2">
                <Lightbulb className="h-5 w-5 text-blue-600" />
                Price Recommendations
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="space-y-6">
                {recommendations.map((rec, index) => (
                  <div
                    key={index}
                    className="border rounded-xl p-6 bg-gradient-to-r from-gray-50 to-blue-50/30 border-gray-200"
                  >
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">
                      {rec.domain}
                    </h3>
                    <ul className="space-y-3 text-sm text-gray-600">
                      {rec.recommendations.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-3">
                          <span className="bg-blue-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-semibold mt-0.5 flex-shrink-0">
                            {idx + 1}
                          </span>
                          <span className="leading-relaxed">{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
