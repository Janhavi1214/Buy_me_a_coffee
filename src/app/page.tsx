"use client";

import { useState, useCallback } from "react";
import { initialSupporters, type Supporter } from "@/data/mockData";
import ProfileHero from "@/components/ProfileHero";
import CoffeeWidget from "@/components/CoffeeWidget";
import SupporterWall from "@/components/SupporterWall";
import Toast from "@/components/Toast";

const NAMES = [
  "Kind Stranger",
  "Coffee Lover",
  "Anonymous Fan",
  "Generous Soul",
  "Silent Helper",
  "Mystery Guest",
  "Warm Heart",
  "Night Owl",
];

export default function Home() {
  const [supporters, setSupporters] =
    useState<Supporter[]>(initialSupporters);
  const [showToast, setShowToast] = useState(false);

  const handleSupport = useCallback(
    (amount: number, message: string) => {
      const newSupporter: Supporter = {
        id: `s-${Date.now()}`,
        name: NAMES[Math.floor(Math.random() * NAMES.length)],
        amount,
        message,
        timestamp: new Date().toISOString(),
      };
      setSupporters((prev) => [newSupporter, ...prev]);
      setShowToast(true);
    },
    []
  );

  const handleCloseToast = useCallback(() => setShowToast(false), []);

  return (
    <div className="flex flex-col flex-1 bg-[#FFF8F0]">
      {/* Profile Hero */}
      <ProfileHero />

      {/* Main Content */}
      <main className="w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
          {/* Left: Coffee Widget */}
          <div>
            <CoffeeWidget onSupport={handleSupport} />
          </div>

          {/* Right: Supporter Wall */}
          <div>
            <SupporterWall supporters={supporters} />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="text-center py-6 text-sm text-[#8B7355]">
        Made with ☕ &amp; 💛
      </footer>

      {/* Toast */}
      <Toast show={showToast} onClose={handleCloseToast} />
    </div>
  );
}
