import React, { useRef, useLayoutEffect } from 'react';
import gsap from 'gsap';
import { NavTabId } from '../types/dashboard';
import { prefersReducedMotion } from '../hooks/useGsapAnimations';

interface SkeletonWrapperProps {
  isExiting: boolean;
  children: React.ReactNode;
}

const SkeletonFadeFrame: React.FC<SkeletonWrapperProps> = ({ isExiting, children }) => {
  const frameRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = frameRef.current;
    if (!el || prefersReducedMotion()) return;

    gsap.killTweensOf(el);

    if (isExiting) {
      gsap.to(el, {
        opacity: 0,
        y: -4,
        duration: 0.18,
        ease: 'power2.in',
      });
    } else {
      gsap.fromTo(
        el,
        { opacity: 0, y: 6 },
        {
          opacity: 1,
          y: 0,
          duration: 0.22,
          ease: 'power2.out',
          clearProps: 'opacity,transform',
        }
      );
    }

    return () => {
      gsap.killTweensOf(el);
    };
  }, [isExiting]);

  return (
    <div ref={frameRef} aria-busy="true" aria-label="Memuat data dashboard...">
      {children}
    </div>
  );
};

export const RingkasanSkeleton: React.FC<{ isExiting?: boolean }> = ({
  isExiting = false,
}) => {
  return (
    <SkeletonFadeFrame isExiting={isExiting}>
      <div className="space-y-5">
        {/* Top Bento Row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-5 flex flex-col gap-5">
            {/* AchievementCard Skeleton */}
            <div className="bg-white rounded-[22px] p-5 sm:p-6 border border-[#E6E8EC] space-y-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl skeleton-shimmer" />
                  <div className="w-32 h-4 rounded-md skeleton-shimmer" />
                </div>
                <div className="w-24 h-7 rounded-full skeleton-shimmer" />
              </div>

              <div className="flex items-end justify-between gap-4">
                <div className="space-y-3">
                  <div className="w-36 h-10 rounded-lg skeleton-shimmer" />
                  <div className="w-56 h-3.5 rounded-md skeleton-shimmer" />
                </div>
                <div className="hidden sm:flex items-end gap-1.5">
                  {[2, 3, 3, 4, 3].map((count, colIdx) => (
                    <div key={colIdx} className="flex flex-col gap-1.5">
                      {Array.from({ length: count }).map((_, rIdx) => (
                        <div key={rIdx} className="w-3.5 h-3.5 rounded-[4px] skeleton-shimmer" />
                      ))}
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <div className="w-32 h-9 rounded-full skeleton-shimmer" />
                <div className="w-32 h-9 rounded-full skeleton-shimmer" />
                <div className="w-24 h-9 rounded-full skeleton-shimmer" />
                <div className="w-9 h-9 rounded-full skeleton-shimmer" />
              </div>
            </div>

            {/* ActivityDistributionCard Skeleton */}
            <div className="bg-white rounded-[22px] p-5 sm:p-6 border border-[#E6E8EC] space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl skeleton-shimmer" />
                <div className="w-36 h-4 rounded-md skeleton-shimmer" />
              </div>
              <div className="flex justify-between">
                <div className="w-24 h-3.5 rounded-md skeleton-shimmer" />
                <div className="w-28 h-3.5 rounded-md skeleton-shimmer" />
              </div>
              <div className="h-9 flex items-center gap-1">
                {Array.from({ length: 24 }).map((_, idx) => (
                  <div key={idx} className="h-full flex-1 rounded-[4px] skeleton-shimmer" />
                ))}
              </div>
              <div className="grid grid-cols-4 gap-2 pt-1">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-4 rounded-md skeleton-shimmer" />
                ))}
              </div>
            </div>
          </div>

          {/* ProductivityOverviewCard Skeleton */}
          <div className="lg:col-span-7 bg-white rounded-[22px] p-5 sm:p-6 border border-[#E6E8EC] flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl skeleton-shimmer" />
                  <div className="w-44 h-4 rounded-md skeleton-shimmer" />
                </div>
                <div className="w-24 h-8 rounded-full skeleton-shimmer" />
              </div>
              <div className="mt-5 space-y-2">
                <div className="w-28 h-3 rounded-md skeleton-shimmer" />
                <div className="w-48 h-9 rounded-lg skeleton-shimmer" />
              </div>
            </div>

            <div className="mt-8 grid grid-cols-5 gap-3 items-end h-[220px]">
              {[86, 72, 80, 52, 36].map((pct, idx) => (
                <div key={idx} className="flex flex-col items-center justify-end h-full gap-2">
                  <div className="w-14 h-3 rounded skeleton-shimmer" />
                  <div
                    style={{ height: `${pct}%` }}
                    className="w-full rounded-t-md skeleton-shimmer"
                  />
                  <div className="w-16 h-3 rounded skeleton-shimmer" />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Bento Row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Table Skeleton */}
          <div className="lg:col-span-8 bg-white rounded-[22px] p-5 sm:p-6 border border-[#E6E8EC] space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl skeleton-shimmer" />
                <div className="w-40 h-4 rounded-md skeleton-shimmer" />
              </div>
              <div className="flex items-center gap-2">
                <div className="w-44 h-9 rounded-full skeleton-shimmer" />
                <div className="w-9 h-9 rounded-full skeleton-shimmer" />
              </div>
            </div>

            <div className="h-9 rounded-xl skeleton-shimmer" />
            <div className="space-y-3 pt-1">
              {[1, 2, 3, 4].map((row) => (
                <div key={row} className="flex items-center justify-between gap-4 py-2">
                  <div className="flex items-center gap-3 flex-1">
                    <div className="w-8 h-8 rounded-lg skeleton-shimmer shrink-0" />
                    <div className="space-y-1.5 flex-1 max-w-[220px]">
                      <div className="h-3.5 w-full rounded skeleton-shimmer" />
                      <div className="h-2.5 w-2/3 rounded skeleton-shimmer" />
                    </div>
                  </div>
                  <div className="hidden sm:block w-24 h-3.5 rounded skeleton-shimmer" />
                  <div className="w-16 h-3.5 rounded skeleton-shimmer" />
                  <div className="w-16 h-6 rounded-full skeleton-shimmer" />
                </div>
              ))}
            </div>
          </div>

          {/* KPI Goals Skeleton */}
          <div className="lg:col-span-4 bg-white rounded-[22px] p-5 sm:p-6 border border-[#E6E8EC] space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl skeleton-shimmer" />
                <div className="w-28 h-4 rounded-md skeleton-shimmer" />
              </div>
              <div className="w-20 h-8 rounded-full skeleton-shimmer" />
            </div>

            {[1, 2, 3].map((card) => (
              <div key={card} className="rounded-2xl border border-[#F1F3F5] p-4 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full skeleton-shimmer shrink-0" />
                  <div className="space-y-1.5 flex-1">
                    <div className="h-3.5 w-3/4 rounded skeleton-shimmer" />
                    <div className="h-2.5 w-1/2 rounded skeleton-shimmer" />
                  </div>
                </div>
                <div className="h-2.5 w-full rounded-full skeleton-shimmer" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </SkeletonFadeFrame>
  );
};

export const SubViewSkeleton: React.FC<{ tab: NavTabId; isExiting?: boolean }> = ({
  tab,
  isExiting = false,
}) => {
  return (
    <SkeletonFadeFrame isExiting={isExiting}>
      {tab === 'tim' ? (
        <div className="bg-white rounded-[22px] p-6 border border-[#E6E8EC] space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl skeleton-shimmer" />
              <div className="space-y-1.5">
                <div className="w-48 h-4 rounded skeleton-shimmer" />
                <div className="w-64 h-3 rounded skeleton-shimmer" />
              </div>
            </div>
            <div className="w-44 h-4 rounded skeleton-shimmer hidden sm:block" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="rounded-2xl border border-[#F1F3F5] p-5 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full skeleton-shimmer" />
                  <div className="space-y-1.5 flex-1">
                    <div className="h-3.5 w-2/3 rounded skeleton-shimmer" />
                    <div className="h-3 w-1/2 rounded skeleton-shimmer" />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2 pt-2">
                  <div className="h-10 rounded-lg skeleton-shimmer" />
                  <div className="h-10 rounded-lg skeleton-shimmer" />
                  <div className="h-10 rounded-lg skeleton-shimmer" />
                </div>
                <div className="h-8 rounded-full skeleton-shimmer" />
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          <div className="bg-white rounded-[22px] p-5 border border-[#E6E8EC] flex items-center justify-between">
            <div className="flex items-center gap-6">
              <div className="w-28 h-10 rounded-lg skeleton-shimmer" />
              <div className="w-28 h-10 rounded-lg skeleton-shimmer" />
              <div className="w-28 h-10 rounded-lg skeleton-shimmer hidden sm:block" />
            </div>
            <div className="w-36 h-9 rounded-full skeleton-shimmer" />
          </div>
          <div className="bg-white rounded-[22px] p-6 border border-[#E6E8EC] space-y-4">
            <div className="h-9 rounded-xl skeleton-shimmer" />
            {[1, 2, 3, 4, 5].map((r) => (
              <div key={r} className="h-12 rounded-xl skeleton-shimmer" />
            ))}
          </div>
        </div>
      )}
    </SkeletonFadeFrame>
  );
};
