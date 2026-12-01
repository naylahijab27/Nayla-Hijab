"use client";

import React, { useEffect, useState } from "react";

interface NavbarClientWrapperProps {
  children: React.ReactNode;
}

export default function NavbarClientWrapper({ children }: NavbarClientWrapperProps) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-all duration-300 pt-[env(safe-area-inset-top,0px)] ${
        scrolled
          ? "bg-black/90 backdrop-blur-xl shadow-2xl border-b border-amber-500/20 py-0.5 text-white"
          : "bg-white/80 dark:bg-black/80 backdrop-blur-lg border-b border-amber-500/15 py-0"
      }`}
    >
      {/* Luxury gold accent line */}
      <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-primary/70 to-transparent" />
      {children}
    </header>
  );
}
