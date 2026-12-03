import React, { useState, useRef, useEffect } from 'react';
import gsap from 'gsap';
import {
  Award,
  ChevronDown,
  Eye,
  EyeOff,
  TrendingUp,
  Plus,
  Send,
  Download,
  MoreHorizontal,
  Printer,
  RotateCcw,
  CheckCircle2,
  FileBarChart2,
} from 'lucide-react';
import { EmployeeProfile, PeriodScope } from '../types/dashboard';
import { useGsapScope, prefersReducedMotion } from '../hooks/useGsapAnimations';

interface AchievementCardProps {
  employee: EmployeeProfile;
  period: PeriodScope;
  onPeriodChange: (period: PeriodScope) => void;
  onOpenAddModal: () => void;
  onOpenSubmitModal: () => void;
  onExportCsv: () => void;
  onOpenReportTab: () => void;
  onResetDemoData?: () => void;
  readOnly?: boolean;
  lockedMonthlyOnly?: boolean;
  showHeatmapMatrix?: boolean;
}

const PERIOD_OPTIONS: PeriodScope[] = ['Hari Ini', 'Minggu Ini', 'Bulan Ini'];

const BLOCK_COLORS: Record<1 | 2 | 3 | 4, string> = {
  1: 'bg-[#E2E8F0]',
  2: 'bg-[#D9F99D]',
  3: 'bg-[#93C5FD]',
  4: 'bg-brand-accent',
};

export const AchievementCard: React.FC<AchievementCardProps> = ({
  employee,
  period,
  onPeriodChange,
  onOpenAddModal,
  onOpenSubmitModal,
  onExportCsv,
  onOpenReportTab,
  onResetDemoData,
  readOnly = false,
  lockedMonthlyOnly = false,
  showHeatmapMatrix = true,
}) => {
  const [showPointsMode, setShowPointsMode] = useState(false);
  const [periodMenuOpen, setPeriodMenuOpen] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [hoveredBlock, setHoveredBlock] = useState<{ day: string; score: number } | null>(null);

  const cardRef = useRef<HTMLElement>(null);
  const kpiValueRef = useRef<HTMLDivElement>(null);
  const periodRef = useRef<HTMLDivElement>(null);
  const moreRef = useRef<HTMLDivElement>(null);

  useGsapScope(
    cardRef,
    () => {
      const fadeEls = cardRef.current?.querySelectorAll('[data-gsap-fade]');
      if (fadeEls && fadeEls.length > 0) {
        gsap.killTweensOf(fadeEls);
        gsap.fromTo(
          fadeEls,
          { opacity: 0, y: 10 },
          {
            opacity: 1,
            y: 0,
            duration: 0.38,
            stagger: 0.05,
            ease: 'power2.out',
            clearProps: 'opacity,transform',
          }
        );
      }

      const heatCells = cardRef.current?.querySelectorAll('[data-gsap-heatcell]');
      if (heatCells && heatCells.length > 0) {
        gsap.killTweensOf(heatCells);
        gsap.fromTo(
          heatCells,
          { opacity: 0, scale: 0.6 },
          {
            opacity: 1,
            scale: 1,
            duration: 0.34,
            stagger: 0.02,
            ease: 'back.out(1.4)',
            clearProps: 'opacity,transform',
          }
        );
      }
    },
    [employee.id, showHeatmapMatrix]
  );

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (periodRef.current && !periodRef.current.contains(e.target as Node)) {
        setPeriodMenuOpen(false);
      }
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) {
        setMoreMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const effectivePeriod: PeriodScope = lockedMonthlyOnly ? 'Bulan Ini' : period;
  const currentMetric = employee.achievementRates[effectivePeriod];

  const handleToggleMetricDisplay = () => {
    if (!kpiValueRef.current || prefersReducedMotion()) {
      setShowPointsMode((prev) => !prev);
      return;
    }
    gsap.killTweensOf(kpiValueRef.current);
    gsap.to(kpiValueRef.current, {
      opacity: 0,
      y: -4,
      duration: 0.14,
      ease: 'power2.in',
      onComplete: () => {
        setShowPointsMode((prev) => !prev);
        if (kpiValueRef.current) {
          gsap.fromTo(
            kpiValueRef.current,
            { opacity: 0, y: 5 },
            {
              opacity: 1,
              y: 0,
              duration: 0.22,
              ease: 'power2.out',
              clearProps: 'opacity,transform',
            }
          );
        }
      },
    });
  };

  const handlePeriodSelect = (opt: PeriodScope) => {
    setPeriodMenuOpen(false);
    if (opt === effectivePeriod || !kpiValueRef.current || prefersReducedMotion()) {
      onPeriodChange(opt);
      return;
    }
    gsap.killTweensOf(kpiValueRef.current);
    gsap.to(kpiValueRef.current, {
      opacity: 0,
      y: -4,
      duration: 0.14,
      ease: 'power2.in',
      onComplete: () => {
        onPeriodChange(opt);
        if (kpiValueRef.current) {
          gsap.fromTo(
            kpiValueRef.current,
            { opacity: 0, y: 5 },
            {
              opacity: 1,
              y: 0,
              duration: 0.22,
              ease: 'power2.out',
              clearProps: 'opacity,transform',
            }
          );
        }
      },
    });
  };

  return (
    <section
      ref={cardRef}
      aria-label={lockedMonthlyOnly ? 'Ringkasan capaian bulanan' : 'Ringkasan capaian harian'}
      className="bg-white rounded-[22px] p-5 sm:p-6 border border-[#E6E8EC] shadow-[0_2px_10px_rgba(17,19,24,0.03)]"
    >
      {/* Card Header */}
      <div data-gsap-fade className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="w-9 h-9 rounded-xl bg-[#F4F6FA] border border-[#EAECF0] flex items-center justify-center text-brand-accent">
            <Award className="w-[18px] h-[18px]" />
          </span>
          <h2 className="text-[15px] font-semibold text-[#111318]">
            {lockedMonthlyOnly ? 'Capaian Bulanan Pribadi' : 'Capaian Kinerja'}
          </h2>
        </div>

        {/* Period Dropdown or Locked Monthly Indicator */}
        {lockedMonthlyOnly ? (
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F7F8FA] border border-[#E5E7EB] text-xs font-medium text-[#111318] whitespace-nowrap shrink-0">
            <span className="w-2 h-2 rounded-full bg-brand-accent" aria-hidden="true" />
            <span>Bulan Ini</span>
          </span>
        ) : (
          <div className="relative" ref={periodRef}>
            <button
              type="button"
              onClick={() => setPeriodMenuOpen((prev) => !prev)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F7F8FA] hover:bg-[#ECEEF2] border border-[#E5E7EB] text-xs font-medium text-[#111318] transition-colors whitespace-nowrap shrink-0"
            >
              <span className="w-2 h-2 rounded-full bg-brand-accent" aria-hidden="true" />
              <span>{effectivePeriod}</span>
              <ChevronDown className="w-3.5 h-3.5 text-[#6B7280]" />
            </button>

            {periodMenuOpen && (
              <div className="absolute right-0 mt-1.5 w-36 rounded-xl bg-white border border-[#E5E7EB] shadow-lg py-1 z-30">
                {PERIOD_OPTIONS.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => handlePeriodSelect(opt)}
                    className={`w-full px-3 py-2 text-left text-xs font-medium transition-colors ${
                      opt === effectivePeriod
                        ? 'bg-[#F4F8FF] text-brand-accent font-semibold'
                        : 'text-[#374151] hover:bg-[#F9FAFB]'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Main KPI + Mini Pixel Matrix Grid */}
      <div className="mt-5 flex items-end justify-between gap-4">
        <div ref={kpiValueRef} data-gsap-fade className="min-w-0">
          <div className="flex items-center gap-2.5">
            <span className="font-display-serif text-[36px] sm:text-[42px] font-semibold tracking-tight text-[#111318] leading-none tabular-nums">
              {showPointsMode ? currentMetric.points : currentMetric.score}
            </span>
            <button
              type="button"
              onClick={handleToggleMetricDisplay}
              title={showPointsMode ? 'Tampilkan persentase capaian' : 'Tampilkan poin kinerja'}
              aria-label="Ubah tampilan persentase atau poin"
              className="w-8 h-8 rounded-full border border-[#E5E7EB] hover:bg-[#F7F8FA] flex items-center justify-center text-[#6B7280] hover:text-[#111318] transition-colors shrink-0"
            >
              {showPointsMode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>

          <div className="mt-3 flex items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1 font-semibold text-[#16A34A] tabular-nums shrink-0">
              <span className="w-4 h-4 rounded-full bg-[#16A34A] text-white flex items-center justify-center">
                <TrendingUp className="w-2.5 h-2.5" />
              </span>
              {currentMetric.delta}
            </span>
            <span className="text-[#4B5563] leading-snug">{currentMetric.caption}</span>
          </div>
        </div>

        {/* Pixel Activity Rhythm Matrix */}
        {showHeatmapMatrix && (
          <div className="relative hidden xs:flex sm:flex flex-col items-end shrink-0">
            {hoveredBlock && (
              <div className="mb-1.5 px-2 py-0.5 rounded bg-[#111318] text-white text-[10px] font-mono-tabular whitespace-nowrap">
                {hoveredBlock.day}: {hoveredBlock.score}%
              </div>
            )}
            <div className="flex items-end gap-1.5" aria-label="Matriks ritme capaian">
              {employee.heatmapBlocks.map((col, colIdx) => (
                <div key={colIdx} className="flex flex-col gap-1.5">
                  {col.map((cell, rowIdx) => (
                    <button
                      key={`${colIdx}-${rowIdx}`}
                      type="button"
                      onMouseEnter={() => setHoveredBlock({ day: cell.day, score: cell.score })}
                      onMouseLeave={() => setHoveredBlock(null)}
                      aria-label={`${cell.day}: capaian ${cell.score}%`}
                      className="w-3.5 h-3.5 rounded-[4px] transition-transform duration-150 hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1470FF]"
                    >
                      <span
                        data-gsap-heatcell
                        className={`block w-full h-full rounded-[4px] ${BLOCK_COLORS[cell.level]}`}
                      />
                    </button>
                  ))}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Action Buttons Row */}
      <div data-gsap-fade className="mt-6 flex flex-wrap items-center gap-2">
        {!readOnly ? (
          <>
            <button
              type="button"
              onClick={onOpenAddModal}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-brand-accent text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 shadow-[0_2px_8px_rgba(20,112,255,0.22)]"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Catat Kegiatan</span>
            </button>

            <button
              type="button"
              onClick={onOpenSubmitModal}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#111318] hover:bg-[#232730] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              {employee.lastSubmittedAt ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-[#4ADE80]" />
              ) : (
                <Send className="w-3.5 h-3.5" />
              )}
              <span>{employee.lastSubmittedAt ? 'Laporan Terkirim' : 'Kirim Laporan'}</span>
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={onOpenReportTab}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-brand-accent text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            <FileBarChart2 className="w-3.5 h-3.5" />
            <span>Lihat Laporan Bulanan</span>
          </button>
        )}

        <button
          type="button"
          onClick={onExportCsv}
          className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-full bg-[#F7F8FA] hover:bg-[#ECEEF2] border border-[#E5E7EB] text-[#111318] text-xs font-medium transition-colors whitespace-nowrap shrink-0"
        >
          <Download className="w-3.5 h-3.5 text-[#4B5563]" />
          <span>Ekspor CSV</span>
        </button>

        <div className="relative ml-auto sm:ml-0" ref={moreRef}>
          <button
            type="button"
            onClick={() => setMoreMenuOpen((prev) => !prev)}
            aria-label="Opsi lainnya"
            className="w-9 h-9 rounded-full bg-[#F7F8FA] hover:bg-[#ECEEF2] border border-[#E5E7EB] flex items-center justify-center text-[#4B5563] hover:text-[#111318] transition-colors shrink-0"
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>

          {moreMenuOpen && (
            <div className="absolute right-0 mt-1.5 w-48 rounded-xl bg-white border border-[#E5E7EB] shadow-lg py-1 z-30">
              <button
                type="button"
                onClick={() => {
                  onOpenReportTab();
                  setMoreMenuOpen(false);
                }}
                className="w-full px-3.5 py-2 text-left text-xs font-medium text-[#374151] hover:bg-[#F9FAFB] flex items-center gap-2"
              >
                <Printer className="w-3.5 h-3.5 text-[#6B7280]" />
                <span>Pratinjau Cetak Resmi</span>
              </button>
              {onResetDemoData && !readOnly && (
                <button
                  type="button"
                  onClick={() => {
                    onResetDemoData();
                    setMoreMenuOpen(false);
                  }}
                  className="w-full px-3.5 py-2 text-left text-xs font-medium text-[#374151] hover:bg-[#F9FAFB] flex items-center gap-2"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-[#6B7280]" />
                  <span>Pulihkan Data Awal</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
