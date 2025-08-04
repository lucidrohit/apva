import type { Metadata } from "next";
import { ClerkProvider, SignedIn, SignedOut } from "@clerk/nextjs";
import { Geist, Geist_Mono } from "next/font/google";
import { UserStateProvider } from "@/components/UserStateProvider";
import {
  AuthSignInButton,
  AuthSignUpButton,
  AuthUserButton,
} from "@/components/ui/auth-buttons";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "APVA - Domain Portfolio & Valuation Analytics",
  description:
    "Professional domain portfolio management and valuation analytics platform",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider>
      <html lang="en">
        <body
          className={`${geistSans.variable} ${geistMono.variable} antialiased`}
        >
          <header className="sticky top-0 z-50 flex justify-between items-center px-6 py-4 h-16 bg-white/80 backdrop-blur-md border-b border-gray-200/50 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">A</span>
              </div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                APVA
              </h1>
            </div>
            <div className="flex items-center gap-3">
              <SignedOut>
                <AuthSignInButton />
                <AuthSignUpButton />
              </SignedOut>
              <SignedIn>
                <AuthUserButton />
              </SignedIn>
            </div>
          </header>
          <SignedIn>
            <UserStateProvider>{children}</UserStateProvider>
          </SignedIn>
          <SignedOut>{children}</SignedOut>
        </body>
      </html>
    </ClerkProvider>
  );
}
