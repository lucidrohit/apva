"use client";

import { SignInButton, SignUpButton, UserButton } from "@clerk/nextjs";
import { Button } from "./button";

export function AuthSignInButton() {
  return (
    <SignInButton mode="modal">
      <Button
        variant="outline"
        size="sm"
        className="border-gray-200 text-gray-700 hover:bg-gray-50 hover:border-gray-300"
      >
        Sign In
      </Button>
    </SignInButton>
  );
}

export function AuthSignUpButton() {
  return (
    <SignUpButton mode="modal">
      <Button size="sm" className="bg-gray-900 hover:bg-gray-800 text-white">
        Sign Up
      </Button>
    </SignUpButton>
  );
}

export function AuthUserButton() {
  return (
    <UserButton
      appearance={{
        elements: {
          avatarBox:
            "w-9 h-9 border-2 border-gray-200 hover:border-gray-300 transition-colors",
          userButtonPopoverCard: "shadow-xl border-0",
          userButtonPopoverActionButton: "hover:bg-gray-50",
        },
      }}
    />
  );
}
