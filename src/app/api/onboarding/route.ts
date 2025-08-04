import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { UserProfileService } from "@/lib/db-utils";
import { onboardingSchema } from "@/lib/validations/onboarding";
import { ZodError } from "zod";

// GET /api/onboarding - Check if user has completed onboarding
export async function GET(_request: NextRequest) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const profile = await UserProfileService.getUserProfileByClerkId(userId);
    const isCompleted = await UserProfileService.isOnboardingCompleted(userId);

    return NextResponse.json({
      onboardingCompleted: isCompleted,
      profile: profile || null,
    });
  } catch (error) {
    console.error("Error checking onboarding status:", error);
    return NextResponse.json(
      { error: "Failed to check onboarding status" },
      { status: 500 }
    );
  }
}

// POST /api/onboarding - Submit onboarding data
export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();

    // Validate request body with Zod
    const onboardingData = onboardingSchema.parse(body);

    // Get user info from Clerk (you might want to pass this from frontend)
    const userEmail = body.email || "user@example.com"; // You should get this from Clerk
    const userName = body.name || "User"; // You should get this from Clerk

    // Create or update user profile
    const profileData = {
      clerkId: userId,
      email: userEmail,
      name: userName,
      ...onboardingData,
      onboardingCompleted: true,
    };

    const profile = await UserProfileService.updateUserProfile(
      userId,
      profileData
    );

    return NextResponse.json(
      {
        message: "Onboarding completed successfully",
        profile,
      },
      { status: 200 }
    );
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: "Validation failed", details: error.issues },
        { status: 400 }
      );
    }

    console.error("Error completing onboarding:", error);
    return NextResponse.json(
      { error: "Failed to complete onboarding" },
      { status: 500 }
    );
  }
}
