import { auth } from "@clerk/nextjs/server";
import { ArrowRight, BarChart3, Target, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { redirect } from "next/navigation";

export default async function Home() {
  const { userId } = await auth();

  if (userId) {
    // User is signed in, redirect to dashboard
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="max-w-6xl mx-auto px-8 py-20 text-center">
        <div className="max-w-4xl mx-auto">
          <div className="mb-12">
            <h1 className="text-6xl md:text-8xl font-light text-gray-900 mb-8">
              APVA
            </h1>
            <h2 className="text-2xl md:text-3xl font-light text-gray-600 mb-8">
              Domain Portfolio & Valuation Analytics
            </h2>
          </div>

          <p className="text-xl text-gray-600 mb-12 max-w-2xl mx-auto leading-relaxed">
            Professional domain investment platform with personalized insights
            and analytics based on your unique strategy.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <Button
              size="lg"
              className="bg-gray-900 hover:bg-gray-800 text-white text-lg px-10 py-4 rounded-2xl"
            >
              Get Started
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="text-lg px-10 py-4 rounded-2xl border-gray-200 text-gray-700 hover:bg-gray-50"
            >
              Learn More
            </Button>
          </div>

          <div className="flex items-center justify-center gap-12 text-sm text-gray-500">
            <span>Personalized Strategy</span>
            <span>Smart Analytics</span>
            <span>Real-time Insights</span>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-gray-50 py-20">
        <div className="max-w-6xl mx-auto px-8">
          <div className="text-center mb-16">
            <h3 className="text-3xl font-light text-gray-900 mb-4">
              Tailored for Your Investment Style
            </h3>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Every investor is unique. Our platform adapts to your specific
              goals and preferences.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <div className="text-center">
              <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <Target className="h-8 w-8 text-gray-600" />
              </div>
              <h4 className="text-xl font-medium text-gray-900 mb-4">
                Personalized Strategy
              </h4>
              <p className="text-gray-600 leading-relaxed">
                Complete our onboarding to get recommendations tailored to your
                risk appetite and investment goals.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <BarChart3 className="h-8 w-8 text-gray-600" />
              </div>
              <h4 className="text-xl font-medium text-gray-900 mb-4">
                Advanced Analytics
              </h4>
              <p className="text-gray-600 leading-relaxed">
                Get detailed insights into domain valuations and market trends
                based on your preferences.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <TrendingUp className="h-8 w-8 text-gray-600" />
              </div>
              <h4 className="text-xl font-medium text-gray-900 mb-4">
                Smart Recommendations
              </h4>
              <p className="text-gray-600 leading-relaxed">
                Discover domains that match your acquisition preferences while
                avoiding unwanted categories.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
