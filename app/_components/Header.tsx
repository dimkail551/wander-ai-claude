"use client";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { SignInButton } from "@clerk/nextjs";
import { UserButton, useUser } from '@clerk/nextjs';
import { Map, PlusCircle, Menu, X } from "lucide-react";
import { useState } from "react";

const menuOptions = [
  { name: "Home", path: "/" },
  { name: "Pricing", path: "/pricing" },
  { name: "Contact us", path: "/contact-us" },
];

function Header() {
  const { isSignedIn } = useUser();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">

        {/* Logo */}
        <Link href="/" className="shrink-0">
          <Image src="/logo.svg" alt="Logo" width={140} height={36} priority />
        </Link>

        {/* Nav — desktop */}
        <nav className="hidden md:flex items-center gap-6">
          {menuOptions.map((m) => (
            <Link key={m.path} href={m.path}
              className="text-sm font-medium text-gray-600 hover:text-primary transition-colors">
              {m.name}
            </Link>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2 shrink-0">
          {isSignedIn ? (
            <>
              <Link href="/my-trips">
                <Button variant="outline" size="sm" className="hidden sm:flex gap-1.5">
                  <Map className="h-4 w-4" /> My Trips
                </Button>
              </Link>
              <Link href="/create-new-trip">
                <Button size="sm" className="hidden sm:flex gap-1.5">
                  <PlusCircle className="h-4 w-4" /> Create New Trip
                </Button>
              </Link>
              <UserButton />
            </>
          ) : (
            <SignInButton mode="modal">
              <Button size="sm">Get Started, It&apos;s Free</Button>
            </SignInButton>
          )}

          {/* Mobile toggle */}
          <button className="md:hidden p-2 rounded-md hover:bg-gray-100" onClick={() => setMobileOpen(v => !v)}>
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile nav */}
      {mobileOpen && (
        <div className="md:hidden border-t bg-white px-4 py-3 flex flex-col gap-3 animate-in slide-in-from-top-2 duration-200">
          {menuOptions.map((m) => (
            <Link key={m.path} href={m.path} className="text-sm font-medium text-gray-700 py-1" onClick={() => setMobileOpen(false)}>
              {m.name}
            </Link>
          ))}
          {isSignedIn && (
            <div className="flex flex-col gap-2 pt-1">
              <Link href="/my-trips" onClick={() => setMobileOpen(false)}>
                <Button variant="outline" size="sm" className="w-full gap-1.5"><Map className="h-4 w-4" /> My Trips</Button>
              </Link>
              <Link href="/create-new-trip" onClick={() => setMobileOpen(false)}>
                <Button size="sm" className="w-full gap-1.5"><PlusCircle className="h-4 w-4" /> Create New Trip</Button>
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}

export default Header;
