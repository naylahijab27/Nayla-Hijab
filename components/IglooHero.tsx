"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Sparkles, ArrowDown, ChevronRight, ShieldCheck, MessageCircle, Award } from "lucide-react";

export default function IglooHero() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          setScrollY(window.scrollY);
          ticking = false;
        });
        ticking = true;
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Parallax progress calculation (0 to 1 over first 800px)
  const progress = Math.min(Math.max(scrollY / 700, 0), 1);

  const scrollToFeed = () => {
    const el = document.getElementById("koleksi-hijab");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section 
      ref={containerRef}
      className="relative w-full overflow-hidden rounded-[2.5rem] bg-gradient-to-b from-black via-zinc-950 to-neutral-900 border border-amber-500/20 shadow-2xl text-white px-4 sm:px-8 py-16 sm:py-24 my-3 sm:my-6"
    >
      {/* Background Glows & Dynamic Shards (Igloo-style atmosphere) */}
      <div 
        className="pointer-events-none absolute -top-40 -left-40 h-[450px] w-[450px] rounded-full bg-amber-500/15 blur-[120px] transition-transform duration-700 ease-out" 
        style={{ transform: `translate3d(${progress * 40}px, ${progress * 60}px, 0)` }}
      />
      <div 
        className="pointer-events-none absolute -bottom-32 -right-32 h-[500px] w-[500px] rounded-full bg-amber-400/10 blur-[140px] transition-transform duration-700 ease-out"
        style={{ transform: `translate3d(-${progress * 50}px, -${progress * 40}px, 0)` }}
      />
      
      {/* Subtle Grid Lines / Shimmer Canvas Layer */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(#F5B814_1px,transparent_1px)] [background-size:28px_28px] opacity-10" />

      <div className="relative z-10 max-w-5xl mx-auto flex flex-col items-center text-center">
        {/* Big Igloo-style Editorial Typography */}
        <h1 
          className="text-4xl sm:text-6xl md:text-7xl font-black font-nunito tracking-tighter leading-[1.08] text-balance transition-transform duration-500"
          style={{ transform: `translateY(${progress * -20}px)` }}
        >
          Keanggunan Sejati <br />
          <span className="bg-gradient-to-r from-amber-200 via-amber-400 to-yellow-500 bg-clip-text text-transparent">
            Nayla Hijab
          </span>
        </h1>

        <p 
          className="mt-6 max-w-2xl text-sm sm:text-base md:text-lg text-zinc-300 font-medium leading-relaxed transition-transform duration-500"
          style={{ transform: `translateY(${progress * -10}px)` }}
        >
          Sentuhan sutra premium, jahitan presisi, dan kenyamanan sempurna. Koleksi pashmina, segi empat, dan busana muslimah kontemporer yang memancarkan pesona santun dan berkelas.
        </p>

        {/* 3D Visual Centerpiece (Interactive Logo Orb dengan efek parallax) */}
        <div 
          className="relative my-8 sm:my-12 w-48 h-48 sm:w-64 sm:h-64 flex items-center justify-center transition-transform duration-700 ease-out"
          style={{
            transform: `scale(${1 - progress * 0.12}) rotate(${progress * 10}deg) translateY(${progress * 25}px)`,
          }}
        >
          {/* Glowing Aura Rings */}
          <div className="absolute inset-0 rounded-full border border-amber-400/20 animate-ping opacity-25" />
          <div className="absolute -inset-3 rounded-full border border-amber-500/30 blur-sm" />
          <div className="relative w-full h-full rounded-full bg-gradient-to-tr from-black via-zinc-900 to-amber-950/60 p-2 border-2 border-amber-400/40 shadow-[0_0_50px_rgba(245,184,20,0.25)] flex items-center justify-center overflow-hidden">
            <img 
              src="/logo-icon.png" 
              alt="Nayla Hijab Icon" 
              className="w-full h-full object-contain filter drop-shadow-[0_8px_20px_rgba(245,184,20,0.3)] transition-transform duration-500 hover:scale-105"
            />
          </div>
        </div>

        {/* Call to Actions & Quick Features */}
        <div className="flex flex-col sm:flex-row items-center gap-4 w-full justify-center">
          <button
            onClick={scrollToFeed}
            className="w-full sm:w-auto px-8 py-4 rounded-full bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 text-black font-black text-sm tracking-wide shadow-lg shadow-amber-500/25 hover:shadow-amber-500/40 hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-2"
          >
            <span>Jelajahi Katalog Hijab</span>
            <ArrowDown className="h-4 w-4" />
          </button>
          
          <Link
            href="/about"
            className="w-full sm:w-auto px-8 py-4 rounded-full bg-zinc-900/80 hover:bg-zinc-800 border border-zinc-700 text-zinc-200 font-bold text-sm tracking-wide hover:border-amber-400/50 hover:text-white transition-all flex items-center justify-center gap-2"
          >
            <span>Tentang Brand</span>
            <ChevronRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Value Highlights (3 Pillars) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 w-full max-w-4xl mt-12 sm:mt-16 pt-8 border-t border-zinc-800/80 text-left">
          <div className="p-4 rounded-2xl bg-zinc-900/40 border border-zinc-800/60 flex items-center gap-3.5">
            <div className="h-10 w-10 rounded-xl bg-amber-400/10 border border-amber-400/20 text-amber-400 flex items-center justify-center shrink-0">
              <Award className="h-5 w-5" />
            </div>
            <div>
              <h4 className="text-xs font-black text-white">Bahan Premium Silk</h4>
              <p className="text-[11px] text-zinc-400 font-medium">Adem, lembut, mudah dibentuk</p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-zinc-900/40 border border-zinc-800/60 flex items-center gap-3.5">
            <div className="h-10 w-10 rounded-xl bg-amber-400/10 border border-amber-400/20 text-amber-400 flex items-center justify-center shrink-0">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h4 className="text-xs font-black text-white">Jaminan Mutu 100%</h4>
              <p className="text-[11px] text-zinc-400 font-medium">Kualitas teruji & garansi retur</p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-zinc-900/40 border border-zinc-800/60 flex items-center gap-3.5">
            <div className="h-10 w-10 rounded-xl bg-amber-400/10 border border-amber-400/20 text-amber-400 flex items-center justify-center shrink-0">
              <MessageCircle className="h-5 w-5" />
            </div>
            <div>
              <h4 className="text-xs font-black text-white">Pemesanan WhatsApp</h4>
              <p className="text-[11px] text-zinc-400 font-medium">Pemesanan lewat WhatsApp saja</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
