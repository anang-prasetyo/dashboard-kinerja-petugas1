import React, { useState } from 'react';
import { BarChart3, Calendar, ChevronDown, TrendingUp } from 'lucide-react';
import { EmployeeProfile } from '../types/dashboard';

interface ProductivityOverviewCardProps {
  employee: EmployeeProfile;
}

export const ProductivityOverviewCard: React.FC<ProductivityOverviewCardProps> = ({
  employee,
}) => {
  const [timeframe, setTimeframe] = useState<'Bulanan' | 'Mingguan'>('Bulanan');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [hoveredColId, setHoveredColId] = useState<string | null>(null);

  const chartData = timeframe === 'Bulanan' ? employee.monthlyChart : employee.weeklyChart;
  const yTicks = timeframe === 'Bulanan' ? ['60', '50', '40', '30', '20', '10'] : ['12', '10', '8', '6', '4', '2'];

  return (
    <section
      aria-label="Ikhtisar capaian dan output"
      className="bg-white rounded-[22px] p-5 sm:p-6 border border-[#E6E8EC] shadow-[0_2px_10px_rgba(17,19,24,0.03)] flex flex-col justify-between h-full"
    >
      {/* Header Row */}
      <div>
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-[#F4F6FA] border border-[#EAECF0] flex items-center justify-center text-brand-accent">
              <BarChart3 className="w-[18px] h-[18px]" />
            </span>
            <h2 className="text-[15px] font-semibold text-[#111318]">Ikhtisar Capaian &amp; Output</h2>
          </div>

          {/* Timeframe Selector mirroring Monthly v */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setDropdownOpen((prev) => !prev)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F7F8FA] hover:bg-[#ECEEF2] border border-[#E5E7EB] text-xs font-medium text-[#111318] transition-colors whitespace-nowrap shrink-0"
            >
              <Calendar className="w-3.5 h-3.5 text-[#4B5563]" />
              <span>{timeframe}</span>
              <ChevronDown className="w-3.5 h-3.5 text-[#6B7280]" />
            </button>

            {dropdownOpen && (
              <div className="absolute right-0 mt-1.5 w-32 rounded-xl bg-white border border-[#E5E7EB] shadow-lg py-1 z-30">
                {(['Bulanan', 'Mingguan'] as const).map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      setTimeframe(opt);
                      setDropdownOpen(false);
                    }}
                    className={`w-full px-3 py-2 text-left text-xs font-medium transition-colors ${
                      timeframe === opt
                        ? 'bg-[#F4F8FF] text-[#1470FF] font-semibold'
                        : 'text-[#374151] hover:bg-[#F9FAFB]'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Summary Metric */}
        <div className="mt-5">
          <p className="text-xs font-medium text-[#6B7280]">Total Output Selesai</p>
          <div className="mt-1.5 flex flex-wrap items-center gap-3">
            <span className="font-display-serif text-[32px] sm:text-[36px] font-semibold tracking-tight text-[#111318] leading-none tabular-nums">
              {employee.totalOutputLabel}
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4B5563]">
              <span className="w-4 h-4 rounded-full bg-[#16A34A] text-white flex items-center justify-center">
                <TrendingUp className="w-2.5 h-2.5" />
              </span>
              <span className="font-semibold text-[#16A34A] tabular-nums">{employee.outputDelta}</span>
              <span>vs periode lalu</span>
            </span>
          </div>
        </div>
      </div>

      {/* Stepped Diagonal-Striped Gradient Chart matching Payment Overview */}
      <div className="mt-6 flex items-stretch gap-3">
        {/* Y-Axis Labels */}
        <div className="hidden sm:flex flex-col justify-between pb-7 pt-10 text-[11px] font-mono-tabular text-[#9CA3AF] select-none w-6 text-right">
          {yTicks.map((tick) => (
            <span key={tick}>{tick}</span>
          ))}
        </div>

        {/* 5 Columns */}
        <div className="flex-1 grid grid-cols-5 gap-2 sm:gap-3 items-end">
          {chartData.map((col, index) => {
            const isHovered = hoveredColId === col.id;
            // Match reference: columns 1,2,3,5 have diagonal stripes on top, col 4 has solid top band
            const solidAccent = index === 3;
            const barHeightPct = Math.max(24, Math.round(col.fillRatio * 100));

            return (
              <div
                key={col.id}
                onMouseEnter={() => setHoveredColId(col.id)}
                onMouseLeave={() => setHoveredColId(null)}
                className="relative flex flex-col items-center group cursor-pointer"
              >
                {/* Stage label & Bold Metric */}
                <div className="text-center mb-2.5 min-h-[34px] flex flex-col justify-end">
                  <span className="text-[10px] sm:text-[11px] text-[#6B7280] leading-tight line-clamp-1">
                    {col.stageLabel}
                  </span>
                  <span className="text-xs sm:text-sm font-semibold text-[#111318] tabular-nums mt-0.5">
                    {col.displayValue}
                  </span>
                </div>

                {/* Tooltip on hover */}
                {isHovered && (
                  <div className="absolute -top-8 left-1/2 -translate-x-1/2 px-2.5 py-1 rounded-lg bg-[#111318] text-white text-[10px] font-medium whitespace-nowrap shadow-md z-20 pointer-events-none">
                    {col.hoursLabel}
                  </div>
                )}

                {/* Bar Container */}
                <div className="w-full h-[170px] sm:h-[185px] flex items-end relative border-b border-[#F1F3F5]">
                  <div
                    style={{ height: `${barHeightPct}%` }}
                    className={`w-full rounded-t-[6px] overflow-hidden relative transition-all duration-200 ${
                      isHovered ? 'brightness-95 scale-[1.01]' : ''
                    }`}
                  >
                    {/* Top Hatched / Solid Section */}
                    <div
                      className={`h-[46%] w-full ${
                        solidAccent
                          ? 'bg-gradient-to-b from-[#1470FF] to-[#3B82F6]'
                          : 'bg-diagonal-stripes-blue'
                      }`}
                    />
                    {/* Lower Soft Blue Fade Gradient */}
                    <div
                      className="h-[54%] w-full"
                      style={{
                        background:
                          'linear-gradient(180deg, rgba(20,112,255,0.42) 0%, rgba(147,197,253,0.16) 65%, rgba(255,255,255,0.02) 100%)',
                      }}
                    />
                  </div>
                </div>

                {/* Bottom Date Range */}
                <span className="mt-2.5 text-[10px] sm:text-[11px] text-[#6B7280] text-center whitespace-nowrap tabular-nums">
                  {col.rangeLabel}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
