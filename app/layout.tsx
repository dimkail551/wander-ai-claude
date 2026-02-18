import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import "./globals.css";
import { ClerkProvider } from "@clerk/nextjs";
import { Toaster } from "sonner";

const outfit = Outfit({subsets: ["latin"]});

export const metadata: Metadata = {
  title: "WanderAI — AI Trip Planner",
  description: "Plan your perfect trip in seconds with the power of AI. Personalized itineraries, hotel recommendations, and interactive maps.",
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
        className={outfit.className}
      >
        {children}
        <Toaster position="bottom-right" richColors />
      </body>
    </html>
    </ClerkProvider>
  );
}
