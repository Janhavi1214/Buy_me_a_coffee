'use client';

import { useState } from 'react';
import type { Supporter } from '@/data/mockData';

interface SupporterWallProps {
  supporters: Supporter[];
}

function getRelativeTime(dateString: string): string {
  const diffInMs = Date.now() - new Date(dateString).getTime();
  const diffInSec = Math.floor(diffInMs / 1000);

  if (diffInSec < 60) {
    return 'just now';
  }

  const diffInMin = Math.floor(diffInSec / 60);
  if (diffInMin < 60) {
    return `${diffInMin} ${diffInMin === 1 ? 'minute' : 'minutes'} ago`;
  }

  const diffInHours = Math.floor(diffInMin / 60);
  if (diffInHours < 24) {
    return `${diffInHours} ${diffInHours === 1 ? 'hour' : 'hours'} ago`;
  }

  const diffInDays = Math.floor(diffInHours / 24);
  return `${diffInDays} ${diffInDays === 1 ? 'day' : 'days'} ago`;
}

function getInitialColor(name: string): string {
  const colors = ['#FFDD57', '#FFB347', '#FF8C42', '#E8A87C', '#D4A574', '#C49B66'];
  if (!name || name.length === 0) return colors[0];
  const charCode = name.charCodeAt(0);
  return colors[charCode % colors.length];
}

export default function SupporterWall({ supporters }: SupporterWallProps) {
  const [visibleCount, setVisibleCount] = useState<number>(5);

  const visibleSupporters = supporters.slice(0, visibleCount);

  return (
    <div>
      {/* Section heading */}
      <div className="flex items-center gap-2 mb-6">
        <span className="text-2xl">❤️</span>
        <h2 className="text-xl md:text-2xl font-bold text-[#3D2C1E]">
          Recent Supporters
        </h2>
        <span className="ml-auto bg-[#FFF8F0] text-[#8B7355] text-sm px-3 py-1 rounded-full font-medium">
          {supporters.length}
        </span>
      </div>

      {/* Supporter cards list or empty state */}
      {supporters.length === 0 ? (
        <div className="text-center py-8 text-[#8B7355]">
          Be the first to show your support! ☕
        </div>
      ) : (
        <>
          <div className="flex flex-col gap-3">
            {visibleSupporters.map((supporter) => (
              <div
                key={supporter.id}
                className="bg-white rounded-2xl p-4 border border-[#FFDD57]/10 hover:shadow-md transition-all duration-200"
              >
                <div className="flex gap-3">
                  {/* Avatar circle */}
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-white text-sm shrink-0"
                    style={{ backgroundColor: getInitialColor(supporter.name) }}
                  >
                    {supporter.name.charAt(0).toUpperCase()}
                  </div>

                  {/* Content div */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[#3D2C1E] text-sm truncate">
                        {supporter.name}
                      </span>
                      <span className="text-xs text-[#8B7355] whitespace-nowrap">
                        {getRelativeTime(supporter.timestamp)}
                      </span>
                    </div>

                    <p className="text-sm text-[#8B7355] mt-0.5">
                      bought {supporter.amount}{' '}
                      {supporter.amount === 1 ? 'coffee' : 'coffees'} ☕
                    </p>

                    {supporter.message && supporter.message.trim() !== '' && (
                      <p className="mt-2 text-sm text-[#3D2C1E]/80 bg-[#FFF8F0] rounded-xl px-3 py-2 italic">
                        {supporter.message}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {visibleCount < supporters.length && (
            <button
              type="button"
              onClick={() => setVisibleCount((prev) => prev + 5)}
              className="mt-4 w-full py-3 rounded-2xl bg-[#FFF8F0] text-[#8B7355] font-medium hover:bg-[#FFDD57]/20 transition-all duration-200 cursor-pointer border border-[#FFDD57]/20"
            >
              Show more
            </button>
          )}
        </>
      )}
    </div>
  );
}
