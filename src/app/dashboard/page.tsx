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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import EditProfileModal from "@/components/EditProfileModal";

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
  const [recommendations, setRecommendations] = useState<
    DomainRecommendation[]
  >([]);
  const [isProcessing, setIsProcessing] = useState(false);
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
          {/* Left Column - Profile Overview */}
          <div className="lg:col-span-1 space-y-6">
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
                  <span className="font-medium text-gray-900 text-sm">
                    {profile.investmentStrategy}
                  </span>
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
                  <Button
                    onClick={handleGetRecommendations}
                    disabled={isProcessing}
                    size="sm"
                    className="bg-gray-900 hover:bg-gray-800 text-white"
                  >
                    {isProcessing ? (
                      <>
                        <LoadingSpinner size="sm" className="mr-2" />
                        Analyzing
                      </>
                    ) : (
                      <>
                        <Search className="w-4 h-4 mr-2" />
                        Analyze
                      </>
                    )}
                  </Button>
                </div>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {domains.map((domain, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-3 bg-gray-50 rounded-xl"
                    >
                      <span className="font-medium text-gray-900 text-sm">
                        {domain}
                      </span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRemoveDomain(index)}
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

            {/* Analysis Results */}
            {recommendations.length > 0 && (
              <div className="bg-white rounded-2xl border border-gray-100 p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-6">
                  Analysis Results
                </h3>
                <div className="space-y-4">
                  {recommendations.map((rec, index) => (
                    <div
                      key={index}
                      className="border border-gray-100 rounded-xl p-4"
                    >
                      <h4 className="font-medium text-gray-900 mb-3 text-sm">
                        {rec.domain}
                      </h4>
                      <div className="space-y-2">
                        {rec.recommendations.map((item, idx) => (
                          <div key={idx} className="flex items-start gap-3">
                            <div className="w-5 h-5 bg-gray-100 text-gray-600 rounded-full flex items-center justify-center text-xs font-medium flex-shrink-0 mt-0.5">
                              {idx + 1}
                            </div>
                            <div className="text-sm text-gray-700 leading-relaxed">
                              {item}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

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
