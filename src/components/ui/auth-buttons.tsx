"use client";

import { SignInButton, SignUpButton, UserButton } from "@clerk/nextjs";
import { Button } from "./button";
import { LogIn, UserPlus } from "lucide-react";

export function AuthSignInButton() {
  return (
    <SignInButton mode="modal">
      <Button 
        variant="outline" 
        size="sm"
        className="flex items-center gap-2 hover:bg-blue-50 border-blue-200 text-blue-600"
      >
        <LogIn className="h-4 w-4" />
        Sign In
      </Button>
    </SignInButton>
  );
}

export function AuthSignUpButton() {
  return (
    <SignUpButton mode="modal">
      <Button 
        size="sm"
        className="flex items-center gap-2 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white shadow-lg hover:shadow-xl transition-all duration-200"
      >
        <UserPlus className="h-4 w-4" />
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
          avatarBox: "w-9 h-9 border-2 border-blue-200 hover:border-blue-400 transition-colors",
          userButtonPopoverCard: "shadow-xl border-0",
          userButtonPopoverActionButton: "hover:bg-blue-50",
        }
      }}
    />
  );
}