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
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20 text-center">
        <div className="max-w-4xl mx-auto animate-in fade-in duration-700">
          <div className="mb-8">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-100 text-blue-800 rounded-full text-sm font-medium mb-6">
              🚀 Personalized Domain Investment Platform
            </div>
            <h1 className="text-5xl md:text-7xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent mb-6">
              APVA
            </h1>
            <h2 className="text-3xl md:text-4xl font-semibold text-gray-800 mb-6">
              Domain Portfolio & Valuation Analytics
            </h2>
          </div>

          <p className="text-xl text-gray-600 mb-10 max-w-3xl mx-auto leading-relaxed">
            Professional domain portfolio management and valuation analytics
            platform. Get personalized insights, recommendations, and analytics
            based on your unique investment strategy and risk profile.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
            <Button
              size="lg"
              className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-lg px-8 py-4 shadow-lg hover:shadow-xl transition-all duration-200"
            >
              Start Your Journey
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="text-lg px-8 py-4 border-2 border-blue-500 text-blue-600 hover:bg-blue-50 transition-all duration-200"
            >
              Watch Demo
            </Button>
          </div>

          <div className="flex items-center justify-center gap-8 text-sm text-gray-500">
            <span className="flex items-center gap-2">
              ✓ 4-Step Personalization
            </span>
            <span className="flex items-center gap-2">
              ✓ AI-Powered Insights
            </span>
            <span className="flex items-center gap-2">
              ✓ Real-time Analytics
            </span>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-20 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h3 className="text-4xl font-bold text-gray-800 mb-4">
              Personalized for Your Investment Style
            </h3>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Every investor is unique. Our platform adapts to your specific
              goals, risk tolerance, and investment preferences.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card className="text-center hover:shadow-xl transition-all duration-300 border-0 shadow-md group">
              <CardHeader>
                <div className="mx-auto w-16 h-16 bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Target className="h-8 w-8 text-white" />
                </div>
                <CardTitle className="text-xl">Personalized Strategy</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 leading-relaxed">
                  Complete our intelligent onboarding to get recommendations
                  tailored to your risk appetite, budget, and investment goals.
                </p>
              </CardContent>
            </Card>

            <Card className="text-center hover:shadow-xl transition-all duration-300 border-0 shadow-md group">
              <CardHeader>
                <div className="mx-auto w-16 h-16 bg-gradient-to-r from-green-500 to-green-600 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <BarChart3 className="h-8 w-8 text-white" />
                </div>
                <CardTitle className="text-xl">Advanced Analytics</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 leading-relaxed">
                  Get detailed insights into domain valuations, market trends,
                  and portfolio performance based on your preferences.
                </p>
              </CardContent>
            </Card>

            <Card className="text-center hover:shadow-xl transition-all duration-300 border-0 shadow-md group">
              <CardHeader>
                <div className="mx-auto w-16 h-16 bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <TrendingUp className="h-8 w-8 text-white" />
                </div>
                <CardTitle className="text-xl">Smart Recommendations</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 leading-relaxed">
                  Discover domains that match your acquisition mode and TLD
                  preferences while avoiding categories you want to skip.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Onboarding Preview */}
      <section className="container mx-auto px-4 py-20 bg-gradient-to-r from-blue-50 to-indigo-50">
        <div className="max-w-5xl mx-auto text-center">
          <h3 className="text-4xl font-bold text-gray-800 mb-6">
            Quick Setup, Powerful Results
          </h3>
          <p className="text-xl text-gray-600 mb-12 max-w-3xl mx-auto">
            Our intelligent 4-step onboarding process learns about your domain
            investment preferences to provide personalized recommendations and
            analytics.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
            {[
              {
                step: 1,
                title: "Acquisition Mode",
                desc: "How you prefer to buy domains",
                icon: "🎯",
              },
              {
                step: 2,
                title: "Risk & Strategy",
                desc: "Your investment approach & risk tolerance",
                icon: "📈",
              },
              {
                step: 3,
                title: "Budget & Targets",
                desc: "Financial parameters & profit goals",
                icon: "💰",
              },
              {
                step: 4,
                title: "Preferences",
                desc: "TLDs you prefer & categories to avoid",
                icon: "🌐",
              },
            ].map((item) => (
              <div key={item.step} className="text-center group">
                <div className="relative">
                  <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-2xl flex items-center justify-center mx-auto mb-4 font-bold text-xl shadow-lg group-hover:scale-110 transition-transform">
                    {item.step}
                  </div>
                  <div className="text-2xl mb-2">{item.icon}</div>
                </div>
                <h4 className="font-bold text-gray-800 mb-2 text-lg">
                  {item.title}
                </h4>
                <p className="text-sm text-gray-600 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>

          <div className="bg-white rounded-2xl p-8 shadow-xl inline-block">
            <p className="text-gray-600 mb-6">
              Ready to get personalized recommendations?
            </p>
            <Button
              size="lg"
              className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-lg px-10 py-4 shadow-lg hover:shadow-xl transition-all duration-200"
            >
              Start Your Personalized Journey
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
