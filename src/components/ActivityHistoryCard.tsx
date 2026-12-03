import React, { useState, useRef, useEffect } from 'react';
import gsap from 'gsap';
import {
  History,
  Search,
  SlidersHorizontal,
  MoreHorizontal,
  Code2,
  Palette,
  FileText,
  Users,
  Truck,
  ShieldCheck,
  CheckCircle2,
  Clock3,
  Eye,
  Trash2,
  Plus,
} from 'lucide-react';
import { ActivityCategory, ActivityEntry, ActivityStatus } from '../types/dashboard';
import { formatDuration } from './ActivityDistributionCard';
import { useGsapScope, prefersReducedMotion } from '../hooks/useGsapAnimations';

interface ActivityHistoryCardProps {
  activities: ActivityEntry[];
  searchQuery: string;
  onSearchChange: (q: string) => void;
  selectedCategory: ActivityCategory | 'Semua';
  onSelectCategory: (cat: ActivityCategory | 'Semua') => void;
  onSelectActivity: (activity: ActivityEntry) => void;
  onToggleStatus: (activityId: string, nextStatus: ActivityStatus) => void;
  onDeleteActivity: (activityId: string) => void;
  onOpenAddModal: () => void;
  maxRows?: number;
  onViewAll?: () => void;
  readOnly?: boolean;
}

const ACTIVITY_ICONS: Record<ActivityEntry['iconKey'], { icon: React.ComponentType<{ className?: string }>; bg: string; fg: string }> = {
  code: { icon: Code2, bg: 'bg-[#EFF6FF]', fg: 'text-[#1470FF]' },
  figma: { icon: Palette, bg: 'bg-[#F5F3FF]', fg: 'text-[#7C3AED]' },
  docs: { icon: FileText, bg: 'bg-[#ECFEFF]', fg: 'text-[#0891B2]' },
  meeting: { icon: Users, bg: 'bg-[#FEF3C7]', fg: 'text-[#D97706]' },
  ops: { icon: Truck, bg: 'bg-[#ECFDF5]', fg: 'text-[#16A34A]' },
  qa: { icon: ShieldCheck, bg: 'bg-[#F1F5F9]', fg: 'text-[#334155]' },
};

const STATUS_STYLE: Record<ActivityStatus, { bg: string; text: string; icon: React.ComponentType<{ className?: string }> }> = {
  Selesai: { bg: 'bg-[#ECFDF3] text-[#15803D]', text: 'Selesai', icon: CheckCircle2 },
  Proses: { bg: 'bg-[#FEF3C7] text-[#B45309]', text: 'Proses', icon: Clock3 },
  Direview: { bg: 'bg-[#EFF6FF] text-[#1D4ED8]', text: 'Direview', icon: Eye },
};

export const ActivityHistoryCard: React.FC<ActivityHistoryCardProps> = ({
  activities,
  searchQuery,
  onSearchChange,
  selectedCategory,
  onSelectCategory,
  onSelectActivity,
  onToggleStatus,
  onDeleteActivity,
  onOpenAddModal,
  maxRows,
  onViewAll,
  readOnly = false,
}) => {
  const [statusFilter, setStatusFilter] = useState<ActivityStatus | 'Semua'>('Semua');
  const [filterOpen, setFilterOpen] = useState(false);
  const [openRowMenuId, setOpenRowMenuId] = useState<string | null>(null);
  const filterRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (filterRef.current && !filterRef.current.contains(e.target as Node)) {
        setFilterOpen(false);
      }
      setOpenRowMenuId(null);
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const filtered = activities.filter((item) => {
    const matchesStatus = statusFilter === 'Semua' || item.status === statusFilter;
    const matchesCategory = selectedCategory === 'Semua' || item.category === selectedCategory;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.project.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q) ||
      item.outputLabel.toLowerCase().includes(q);
    return matchesStatus && matchesCategory && matchesQuery;
  });

  const displayed = maxRows ? filtered.slice(0, maxRows) : filtered;

  const displayedIdsKey = displayed.map((d) => d.id).join(',');

  useGsapScope(
    sectionRef,
    () => {
      const rows = sectionRef.current?.querySelectorAll('[data-gsap-table-row]');
      if (rows && rows.length > 0) {
        gsap.killTweensOf(rows);
        gsap.fromTo(
          rows,
          { opacity: 0, y: 8 },
          {
            opacity: 1,
            y: 0,
            duration: 0.32,
            stagger: 0.035,
            ease: 'power2.out',
            clearProps: 'opacity,transform',
          }
        );
      }
    },
    [displayedIdsKey, statusFilter, selectedCategory, searchQuery]
  );

  const handleAnimatedDelete = (rowId: string) => {
    const rowEl = sectionRef.current?.querySelector(`[data-row-id="${rowId}"]`);
    if (!rowEl || prefersReducedMotion()) {
      onDeleteActivity(rowId);
      return;
    }
    gsap.to(rowEl, {
      opacity: 0,
      x: -12,
      duration: 0.2,
      ease: 'power2.in',
      onComplete: () => onDeleteActivity(rowId),
    });
  };

  return (
    <section
      ref={sectionRef}
      id="activity-history-section"
      aria-label="Riwayat kegiatan harian"
      className="bg-white rounded-[22px] p-5 sm:p-6 border border-[#E6E8EC] shadow-[0_2px_10px_rgba(17,19,24,0.03)]"
    >
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="w-9 h-9 rounded-xl bg-[#F4F6FA] border border-[#EAECF0] flex items-center justify-center text-[#1470FF]">
            <History className="w-[18px] h-[18px]" />
          </span>
          <div>
            <h2 className="text-[15px] font-semibold text-[#111318]">Riwayat Kegiatan Harian</h2>
            {(statusFilter !== 'Semua' || selectedCategory !== 'Semua') && (
              <p className="text-[11px] text-[#6B7280]">
                Filter aktif:{' '}
                {[
                  statusFilter !== 'Semua' ? statusFilter : null,
                  selectedCategory !== 'Semua' ? selectedCategory : null,
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
            )}
          </div>
        </div>

        {/* Search + Filter */}
        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:w-56">
            <Search className="w-3.5 h-3.5 text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Cari kegiatan..."
              aria-label="Cari riwayat kegiatan"
              className="w-full h-9 pl-8 pr-3 rounded-full bg-[#F7F8FA] border border-[#E5E7EB] text-xs text-[#111318] placeholder:text-[#9CA3AF] focus:outline-none focus:bg-white focus:border-[#1470FF] transition-colors"
            />
          </div>

          <div className="relative" ref={filterRef}>
            <button
              type="button"
              onClick={() => setFilterOpen((prev) => !prev)}
              aria-label="Filter status kegiatan"
              className={`w-9 h-9 rounded-full border flex items-center justify-center transition-colors shrink-0 ${
                statusFilter !== 'Semua' || selectedCategory !== 'Semua'
                  ? 'bg-[#EFF6FF] border-[#1470FF] text-[#1470FF]'
                  : 'bg-[#F7F8FA] border-[#E5E7EB] text-[#4B5563] hover:bg-[#ECEEF2]'
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
            </button>

            {filterOpen && (
              <div className="absolute right-0 mt-1.5 w-56 rounded-xl bg-white border border-[#E5E7EB] shadow-xl p-3 z-30">
                <p className="text-[11px] font-semibold text-[#6B7280] mb-1.5">Status Kegiatan</p>
                <div className="grid grid-cols-2 gap-1.5 mb-3">
                  {(['Semua', 'Selesai', 'Proses', 'Direview'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setStatusFilter(st)}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-medium text-left transition-colors ${
                        statusFilter === st
                          ? 'bg-[#1470FF] text-white'
                          : 'bg-[#F7F8FA] text-[#374151] hover:bg-[#ECEEF2]'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>

                <p className="text-[11px] font-semibold text-[#6B7280] mb-1.5">Kategori</p>
                <div className="flex flex-col gap-1">
                  {(
                    [
                      'Semua',
                      'Pengembangan & Proyek',
                      'Rapat & Koordinasi',
                      'Riset & Dokumentasi',
                      'Administrasi & Review',
                    ] as const
                  ).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => onSelectCategory(cat)}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-medium text-left transition-colors ${
                        selectedCategory === cat
                          ? 'bg-[#EFF6FF] text-[#1470FF] font-semibold'
                          : 'text-[#374151] hover:bg-[#F7F8FA]'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Table Content */}
      {displayed.length === 0 ? (
        <div className="mt-6 py-10 px-4 text-center rounded-2xl bg-[#F9FAFB] border border-dashed border-[#E5E7EB]">
          <p className="text-sm font-semibold text-[#111318]">Tidak ada kegiatan yang cocok</p>
          <p className="text-xs text-[#6B7280] mt-1">
            Coba ubah kata kunci pencarian, reset filter, atau catat kegiatan harian baru.
          </p>
          <div className="mt-4 flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => {
                onSearchChange('');
                setStatusFilter('Semua');
                onSelectCategory('Semua');
              }}
              className="px-3.5 py-2 rounded-full bg-white border border-[#E5E7EB] text-xs font-medium text-[#374151] hover:bg-[#F3F4F6]"
            >
              Reset Filter
            </button>
            {!readOnly && (
              <button
                type="button"
                onClick={onOpenAddModal}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-brand-accent text-white text-xs font-semibold"
              >
                <Plus className="w-3.5 h-3.5" />
                Catat Kegiatan
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="mt-5 overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[660px]">
            <thead>
              <tr className="bg-[#F7F8FA] text-[#6B7280] text-xs font-medium">
                <th className="py-2.5 pl-3.5 pr-3 rounded-l-xl font-medium">Kegiatan</th>
                <th className="py-2.5 px-3 font-medium">Tanggal &amp; Jam</th>
                <th className="py-2.5 px-3 font-medium">Kategori</th>
                <th className="py-2.5 px-3 font-medium">Durasi</th>
                <th className="py-2.5 px-3 font-medium">Capaian</th>
                <th className="py-2.5 px-3 font-medium">Status</th>
                <th className="py-2.5 pl-3 pr-3.5 rounded-r-xl font-medium text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F3F5] text-xs">
              {displayed.map((item) => {
                const iconMeta = ACTIVITY_ICONS[item.iconKey];
                const IconComp = iconMeta.icon;
                const statusMeta = STATUS_STYLE[item.status];
                const StatusIcon = statusMeta.icon;

                return (
                  <tr
                    data-gsap-table-row
                    data-row-id={item.id}
                    key={item.id}
                    onClick={() => onSelectActivity(item)}
                    className="group hover:bg-[#F9FAFB] transition-colors cursor-pointer"
                  >
                    <td className="py-3.5 pl-3.5 pr-3">
                      <div className="flex items-center gap-3">
                        <span
                          className={`w-8 h-8 rounded-lg ${iconMeta.bg} ${iconMeta.fg} flex items-center justify-center shrink-0`}
                        >
                          <IconComp className="w-4 h-4" />
                        </span>
                        <div className="min-w-0">
                          <p className="font-semibold text-[#111318] truncate max-w-[210px] sm:max-w-[250px] group-hover:text-brand-accent transition-colors">
                            {item.title}
                          </p>
                          <p className="text-[11px] text-[#6B7280] truncate">{item.project}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap text-[#374151] tabular-nums">
                      <div>{item.dateLabel}</div>
                      <div className="text-[11px] text-[#6B7280]">{item.timeRange}</div>
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap text-[#4B5563]">
                      {item.category}
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap font-mono-tabular font-medium text-[#111318]">
                      {formatDuration(item.durationMinutes)}
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap font-medium text-[#111318] tabular-nums">
                      {item.outputLabel}
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold ${statusMeta.bg}`}
                      >
                        <StatusIcon className="w-3 h-3" />
                        {statusMeta.text}
                      </span>
                    </td>
                    <td
                      className="py-3.5 pl-3 pr-3.5 text-right relative"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setOpenRowMenuId((prev) => (prev === item.id ? null : item.id))
                        }
                        aria-label={`Opsi untuk ${item.title}`}
                        className="w-7 h-7 rounded-full hover:bg-[#ECEEF2] inline-flex items-center justify-center text-[#6B7280] hover:text-[#111318]"
                      >
                        <MoreHorizontal className="w-4 h-4" />
                      </button>

                      {openRowMenuId === item.id && (
                        <div className="absolute right-4 mt-1 w-44 rounded-xl bg-white border border-[#E5E7EB] shadow-lg py-1 z-30 text-left">
                          <button
                            type="button"
                            onClick={() => {
                              onSelectActivity(item);
                              setOpenRowMenuId(null);
                            }}
                            className="w-full px-3 py-2 text-xs text-[#374151] hover:bg-[#F9FAFB] flex items-center gap-2"
                          >
                            <Eye className="w-3.5 h-3.5 text-[#6B7280]" />
                            Lihat Detail
                          </button>
                          {!readOnly && item.status !== 'Selesai' && (
                            <button
                              type="button"
                              onClick={() => {
                                onToggleStatus(item.id, 'Selesai');
                                setOpenRowMenuId(null);
                              }}
                              className="w-full px-3 py-2 text-xs text-[#15803D] hover:bg-[#F9FAFB] flex items-center gap-2"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Tandai Selesai
                            </button>
                          )}
                          {!readOnly && (
                            <button
                              type="button"
                              onClick={() => {
                                setOpenRowMenuId(null);
                                handleAnimatedDelete(item.id);
                              }}
                              className="w-full px-3 py-2 text-xs text-[#DC2626] hover:bg-[#FEF2F2] flex items-center gap-2"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              Hapus Catatan
                            </button>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {maxRows && filtered.length > maxRows && onViewAll && (
        <div className="mt-4 pt-3 border-t border-[#F1F3F5] flex items-center justify-between text-xs">
          <span className="text-[#6B7280] tabular-nums">
            Menampilkan {displayed.length} dari {filtered.length} catatan kegiatan
          </span>
          <button
            type="button"
            onClick={onViewAll}
            className="font-semibold text-[#1470FF] hover:underline"
          >
            Lihat Semua Log Aktivitas →
          </button>
        </div>
      )}
    </section>
  );
};
