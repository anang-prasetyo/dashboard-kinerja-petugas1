import React, { useState, useRef } from 'react';
import gsap from 'gsap';
import {
  Target,
  Layers,
  FileCheck2,
  Users,
  Plus,
  MoreHorizontal,
  ArrowUpRight,
} from 'lucide-react';
import { KpiGoal } from '../types/dashboard';
import { useGsapScope } from '../hooks/useGsapAnimations';

interface KpiGoalsCardProps {
  goals: KpiGoal[];
  onIncrementGoal: (goalId: string) => void;
  onOpenAddGoalModal: () => void;
  onViewAllKpi?: () => void;
  readOnly?: boolean;
}

const GOAL_ICONS: Record<KpiGoal['iconKey'], React.ComponentType<{ className?: string }>> = {
  target: Target,
  layers: Layers,
  file: FileCheck2,
  users: Users,
};

export const KpiGoalsCard: React.FC<KpiGoalsCardProps> = ({
  goals,
  onIncrementGoal,
  onOpenAddGoalModal,
  onViewAllKpi,
  readOnly = false,
}) => {
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const sectionRef = useRef<HTMLElement>(null);

  const goalIdsKey = goals.map((g) => g.id).join(',');

  useGsapScope(
    sectionRef,
    () => {
      const cards = sectionRef.current?.querySelectorAll('[data-gsap-goal-card]');
      if (cards && cards.length > 0) {
        gsap.killTweensOf(cards);
        gsap.fromTo(
          cards,
          { opacity: 0, y: 10 },
          {
            opacity: 1,
            y: 0,
            duration: 0.36,
            stagger: 0.06,
            ease: 'power2.out',
            clearProps: 'opacity,transform',
          }
        );
      }

      const bars = sectionRef.current?.querySelectorAll('[data-gsap-goal-bar]');
      if (bars && bars.length > 0) {
        gsap.killTweensOf(bars);
        gsap.fromTo(
          bars,
          { opacity: 0, scaleX: 0 },
          {
            opacity: 1,
            scaleX: 1,
            transformOrigin: 'left center',
            duration: 0.5,
            stagger: 0.07,
            ease: 'power3.out',
            clearProps: 'opacity,transform',
          }
        );
      }
    },
    [goalIdsKey]
  );

  return (
    <section
      ref={sectionRef}
      aria-label="Target dan KPI bulanan"
      className="bg-white rounded-[22px] p-5 sm:p-6 border border-[#E6E8EC] shadow-[0_2px_10px_rgba(17,19,24,0.03)] flex flex-col justify-between h-full"
    >
      <div>
        {/* Header */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-[#F4F6FA] border border-[#EAECF0] flex items-center justify-center text-brand-accent">
              <Target className="w-[18px] h-[18px]" />
            </span>
            <h2 className="text-[15px] font-semibold text-[#111318]">Target &amp; KPI</h2>
          </div>

          {!readOnly && (
            <button
              type="button"
              onClick={onOpenAddGoalModal}
              aria-label="Tambah target KPI baru"
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#F7F8FA] hover:bg-[#ECEEF2] border border-[#E5E7EB] text-xs font-medium text-[#111318] transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5 text-brand-accent" />
              <span>Target</span>
            </button>
          )}
        </div>

        {/* Goal Items */}
        <div className="mt-5 space-y-3.5">
          {goals.map((goal) => {
            const IconComp = GOAL_ICONS[goal.iconKey];
            const pct = Math.min(100, Math.round((goal.current / Math.max(1, goal.target)) * 100));

            return (
              <div
                data-gsap-goal-card
                key={goal.id}
                className="rounded-2xl border border-[#EFEFF2] bg-[#FCFDFE] p-4 hover:border-[#DCE3EE] transition-colors relative"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-10 h-10 rounded-full bg-[#F2F4F7] flex items-center justify-center text-[#374151] shrink-0">
                      <IconComp className="w-[18px] h-[18px]" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-xs sm:text-[13px] font-semibold text-[#111318] truncate">
                        {goal.title}
                      </h3>
                      <p className="text-[11px] text-[#6B7280] mt-0.5 truncate">
                        {goal.cadenceLabel}
                      </p>
                    </div>
                  </div>

                  {!readOnly && (
                    <div className="relative shrink-0">
                      <button
                        type="button"
                        onClick={() => setOpenMenuId((prev) => (prev === goal.id ? null : goal.id))}
                        aria-label={`Menu target ${goal.title}`}
                        className="w-7 h-7 rounded-full hover:bg-[#ECEEF2] flex items-center justify-center text-[#6B7280] hover:text-[#111318]"
                      >
                        <MoreHorizontal className="w-4 h-4" />
                      </button>

                      {openMenuId === goal.id && (
                        <div className="absolute right-0 mt-1 w-40 rounded-xl bg-white border border-[#E5E7EB] shadow-lg py-1 z-20">
                          <button
                            type="button"
                            onClick={() => {
                              onIncrementGoal(goal.id);
                              setOpenMenuId(null);
                            }}
                            className="w-full px-3 py-2 text-left text-xs font-medium text-brand-accent hover:bg-[#F4F8FF]"
                          >
                            +1 Tambah Progres
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Progress Stats */}
                <div className="mt-4 flex items-baseline justify-between text-xs tabular-nums">
                  <span className="font-semibold text-[#111318]">
                    {goal.current} {goal.unit}{' '}
                    <span className="text-[#6B7280] font-normal">({pct}%)</span>
                  </span>
                  <span className="text-[#6B7280]">
                    Target: <span className="font-medium text-[#374151]">{goal.target} {goal.unit}</span>
                  </span>
                </div>

                {/* Signature Diagonal Striped Progress Bar */}
                <div className="mt-2 h-2.5 w-full rounded-full bg-[#EDF1F7] overflow-hidden">
                  <div
                    data-gsap-goal-bar
                    style={{ width: `${pct}%` }}
                    className="h-full rounded-full bg-diagonal-stripes-blue transition-[width] duration-300"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {onViewAllKpi && (
        <button
          type="button"
          onClick={onViewAllKpi}
          className="mt-4 pt-3 border-t border-[#F1F3F5] w-full flex items-center justify-between text-xs font-semibold text-brand-accent hover:underline"
        >
          <span>{readOnly ? 'Lihat rincian hasil performa' : 'Kelola seluruh target & OKR'}</span>
          <ArrowUpRight className="w-4 h-4" />
        </button>
      )}
    </section>
  );
};
