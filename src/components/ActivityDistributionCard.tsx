import React, { useState, useRef } from 'react';
import gsap from 'gsap';
import { Clock } from 'lucide-react';
import { ActivityCategory, ActivityEntry } from '../types/dashboard';
import { useGsapScope } from '../hooks/useGsapAnimations';

interface ActivityDistributionCardProps {
  activities: ActivityEntry[];
  dailyTargetMinutes: number;
  selectedCategory: ActivityCategory | 'Semua';
  onSelectCategory: (cat: ActivityCategory | 'Semua') => void;
}

const CATEGORY_META: {
  key: ActivityCategory;
  shortLabel: string;
  color: string;
}[] = [
  { key: 'Pengembangan & Proyek', shortLabel: 'Proyek', color: '#1470FF' },
  { key: 'Rapat & Koordinasi', shortLabel: 'Koordinasi', color: '#C084FC' },
  { key: 'Riset & Dokumentasi', shortLabel: 'Riset', color: '#7DD3FC' },
  { key: 'Administrasi & Review', shortLabel: 'Review', color: '#A3E635' },
];

export const formatDuration = (minutes: number): string => {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}j 00m`;
  return `${h}j ${String(m).padStart(2, '0')}m`;
};

export const ActivityDistributionCard: React.FC<ActivityDistributionCardProps> = ({
  activities,
  dailyTargetMinutes,
  selectedCategory,
  onSelectCategory,
}) => {
  const [hoveredCat, setHoveredCat] = useState<ActivityCategory | null>(null);
  const cardRef = useRef<HTMLElement>(null);

  const activityAnimationKey = activities
    .map((a) => `${a.id}:${a.durationMinutes}:${a.category}`)
    .join(',');

  useGsapScope(
    cardRef,
    () => {
      const textEls = cardRef.current?.querySelectorAll('[data-gsap-dist-text]');
      if (textEls && textEls.length > 0) {
        gsap.killTweensOf(textEls);
        gsap.fromTo(
          textEls,
          { opacity: 0, y: 8 },
          {
            opacity: 1,
            y: 0,
            duration: 0.36,
            stagger: 0.05,
            ease: 'power2.out',
            clearProps: 'opacity,transform',
          }
        );
      }

      const pillEls = cardRef.current?.querySelectorAll('[data-gsap-pillbar]');
      if (pillEls && pillEls.length > 0) {
        gsap.killTweensOf(pillEls);
        gsap.fromTo(
          pillEls,
          { opacity: 0, scaleY: 0.12 },
          {
            opacity: 1,
            scaleY: 1,
            transformOrigin: 'bottom center',
            duration: 0.42,
            stagger: 0.012,
            ease: 'power2.out',
            clearProps: 'opacity,transform',
          }
        );
      }
    },
    [activityAnimationKey]
  );

  const totalMinutes = activities.reduce((acc, item) => acc + item.durationMinutes, 0);
  const safeTotal = totalMinutes > 0 ? totalMinutes : 1;

  const breakdown = CATEGORY_META.map((cat) => {
    const mins = activities
      .filter((a) => a.category === cat.key)
      .reduce((acc, a) => acc + a.durationMinutes, 0);
    const pct = (mins / safeTotal) * 100;
    return {
      ...cat,
      minutes: mins,
      pct,
    };
  });

  const TOTAL_PILLS = 40;
  let remaining = TOTAL_PILLS;
  const pillCounts = breakdown.map((item, idx) => {
    if (idx === breakdown.length - 1) return Math.max(0, remaining);
    const count = totalMinutes === 0 ? 10 : Math.round((item.minutes / safeTotal) * TOTAL_PILLS);
    const clamped = Math.min(remaining, Math.max(item.minutes > 0 ? 2 : 0, count));
    remaining -= clamped;
    return clamped;
  });

  const pills: { category: ActivityCategory; color: string; pct: number; minutes: number }[] = [];
  breakdown.forEach((item, idx) => {
    for (let i = 0; i < pillCounts[idx]; i++) {
      pills.push({
        category: item.key,
        color: item.color,
        pct: item.pct,
        minutes: item.minutes,
      });
    }
  });

  const activeCategoryInfo = hoveredCat
    ? breakdown.find((b) => b.key === hoveredCat)
    : selectedCategory !== 'Semua'
      ? breakdown.find((b) => b.key === selectedCategory)
      : null;

  return (
    <section
      ref={cardRef}
      aria-label="Distribusi waktu aktivitas"
      className="bg-white rounded-[22px] p-5 sm:p-6 border border-[#E6E8EC] shadow-[0_2px_10px_rgba(17,19,24,0.03)]"
    >
      {/* Header */}
      <div data-gsap-dist-text className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="w-9 h-9 rounded-xl bg-[#F4F6FA] border border-[#EAECF0] flex items-center justify-center text-brand-accent">
            <Clock className="w-[18px] h-[18px]" />
          </span>
          <h2 className="text-[15px] font-semibold text-[#111318]">Distribusi Aktivitas</h2>
        </div>

        {selectedCategory !== 'Semua' && (
          <button
            type="button"
            onClick={() => onSelectCategory('Semua')}
            className="text-xs font-medium text-brand-accent hover:underline whitespace-nowrap"
          >
            Reset filter
          </button>
        )}
      </div>

      {/* Logged vs Target Hours */}
      <div
        data-gsap-dist-text
        className="mt-4 flex items-baseline justify-between gap-2 text-xs sm:text-[13px]"
      >
        <div className="font-semibold text-[#111318] tabular-nums">
          {activeCategoryInfo ? (
            <span>
              {activeCategoryInfo.shortLabel}: {formatDuration(activeCategoryInfo.minutes)}
            </span>
          ) : (
            <span>{formatDuration(totalMinutes)} tercatat</span>
          )}
        </div>
        <div className="text-[#6B7280] tabular-nums">
          Dari target <span className="font-semibold text-[#111318]">{formatDuration(dailyTargetMinutes)}</span>
        </div>
      </div>

      {/* Signature Segmented Vertical Pill-Bar Chart */}
      <div
        className="mt-3 h-9 flex items-center gap-[3px] sm:gap-[4px]"
        role="group"
        aria-label="Grafik proporsi kategori aktivitas"
      >
        {pills.map((pill, idx) => {
          const isDimmed =
            (hoveredCat && hoveredCat !== pill.category) ||
            (!hoveredCat && selectedCategory !== 'Semua' && selectedCategory !== pill.category);
          return (
            <button
              key={idx}
              type="button"
              onMouseEnter={() => setHoveredCat(pill.category)}
              onMouseLeave={() => setHoveredCat(null)}
              onClick={() =>
                onSelectCategory(selectedCategory === pill.category ? 'Semua' : pill.category)
              }
              aria-label={`${pill.category}: ${pill.pct.toFixed(1)}%`}
              className={`h-full flex-1 rounded-[4px] transition-all duration-150 focus:outline-none ${
                isDimmed ? 'opacity-25 scale-y-90' : 'opacity-100 hover:scale-y-105'
              }`}
            >
              <span
                data-gsap-pillbar
                style={{ backgroundColor: pill.color }}
                className="block w-full h-full rounded-[4px]"
              />
            </button>
          );
        })}
      </div>

      {/* Legend Items */}
      <div data-gsap-dist-text className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] sm:text-xs">
        {breakdown.map((item) => {
          const active = selectedCategory === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onMouseEnter={() => setHoveredCat(item.key)}
              onMouseLeave={() => setHoveredCat(null)}
              onClick={() => onSelectCategory(active ? 'Semua' : item.key)}
              className={`flex items-center gap-1.5 text-left rounded-md px-1 py-0.5 transition-colors ${
                active ? 'bg-[#F4F8FF] text-[#111318] font-semibold' : 'text-[#4B5563] hover:text-[#111318]'
              }`}
            >
              <span
                className="w-2.5 h-2.5 rounded-[3px] shrink-0"
                style={{ backgroundColor: item.color }}
                aria-hidden="true"
              />
              <span className="truncate">{item.shortLabel}</span>
              <span className="font-semibold text-[#111318] tabular-nums ml-auto">
                {item.pct.toFixed(0)}%
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
};
