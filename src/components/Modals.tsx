import React, { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { X, CheckCircle2, Clock, Send, Trash2, Calendar } from 'lucide-react';
import {
  ActivityCategory,
  ActivityEntry,
  ActivityStatus,
  EmployeeProfile,
  KpiGoal,
} from '../types/dashboard';
import { formatDuration } from './ActivityDistributionCard';
import { prefersReducedMotion } from '../hooks/useGsapAnimations';

interface GsapModalShellProps {
  open: boolean;
  onClose: () => void;
  ariaLabelledBy?: string;
  maxWidthClass?: string;
  children: (requestClose: () => void) => React.ReactNode;
}

const GsapModalShell: React.FC<GsapModalShellProps> = ({
  open,
  onClose,
  ariaLabelledBy,
  maxWidthClass = 'max-w-lg',
  children,
}) => {
  const backdropRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closingRef = useRef(false);

  const requestClose = () => {
    if (closingRef.current) return;
    if (prefersReducedMotion() || !backdropRef.current || !dialogRef.current) {
      onClose();
      return;
    }
    closingRef.current = true;
    gsap.to(backdropRef.current, {
      opacity: 0,
      duration: 0.18,
      ease: 'power2.in',
    });
    gsap.to(dialogRef.current, {
      opacity: 0,
      scale: 0.96,
      y: 8,
      duration: 0.18,
      ease: 'power2.in',
      onComplete: () => {
        closingRef.current = false;
        onClose();
      },
    });
  };

  useEffect(() => {
    if (!open) return;
    closingRef.current = false;
    if (!prefersReducedMotion() && backdropRef.current && dialogRef.current) {
      gsap.killTweensOf([backdropRef.current, dialogRef.current]);
      gsap.fromTo(
        backdropRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.22, ease: 'power2.out', clearProps: 'opacity' }
      );
      gsap.fromTo(
        dialogRef.current,
        { opacity: 0, scale: 0.96, y: 12 },
        {
          opacity: 1,
          scale: 1,
          y: 0,
          duration: 0.26,
          ease: 'power2.out',
          clearProps: 'opacity,transform',
        }
      );
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') requestClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  if (!open) return null;

  return (
    <div
      ref={backdropRef}
      onClick={(e) => {
        if (e.target === backdropRef.current) requestClose();
      }}
      className="fixed inset-0 z-50 bg-[#05070B]/60 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby={ariaLabelledBy}
    >
      <div
        ref={dialogRef}
        className={`bg-white rounded-[22px] w-full ${maxWidthClass} border border-[#E5E7EB] shadow-2xl overflow-hidden`}
      >
        {children(requestClose)}
      </div>
    </div>
  );
};

interface AddActivityModalProps {
  open: boolean;
  onClose: () => void;
  onAdd: (entry: Omit<ActivityEntry, 'id'>) => void;
}

const CATEGORIES: ActivityCategory[] = [
  'Pengembangan & Proyek',
  'Rapat & Koordinasi',
  'Riset & Dokumentasi',
  'Administrasi & Review',
];

const CATEGORY_TO_ICON: Record<ActivityCategory, ActivityEntry['iconKey']> = {
  'Pengembangan & Proyek': 'code',
  'Rapat & Koordinasi': 'meeting',
  'Riset & Dokumentasi': 'docs',
  'Administrasi & Review': 'qa',
};

export const AddActivityModal: React.FC<AddActivityModalProps> = ({ open, onClose, onAdd }) => {
  const [title, setTitle] = useState('');
  const [project, setProject] = useState('');
  const [category, setCategory] = useState<ActivityCategory>('Pengembangan & Proyek');
  const [timeRange, setTimeRange] = useState('09:00 - 11:00');
  const [durationMinutes, setDurationMinutes] = useState(120);
  const [outputLabel, setOutputLabel] = useState('');
  const [status, setStatus] = useState<ActivityStatus>('Selesai');
  const [notes, setNotes] = useState('');

  return (
    <GsapModalShell open={open} onClose={onClose} ariaLabelledBy="add-activity-title">
      {(requestClose) => {
        const handleSubmit = (e: React.FormEvent) => {
          e.preventDefault();
          if (!title.trim()) return;

          onAdd({
            title: title.trim(),
            project: project.trim() || 'Proyek Operasional',
            dateLabel: '2 Des 2026',
            timeRange: timeRange.trim() || '09:00 - 10:00',
            category,
            durationMinutes: Math.max(15, Number(durationMinutes) || 60),
            outputLabel: outputLabel.trim() || '1 Deliverable',
            status,
            notes: notes.trim() || 'Aktivitas dicatat melalui portal laporan harian KinerjaKu.',
            impactScore: status === 'Selesai' ? 92 : 85,
            iconKey: CATEGORY_TO_ICON[category],
          });

          setTitle('');
          setProject('');
          setOutputLabel('');
          setNotes('');
          requestClose();
        };

        return (
          <>
            <div className="px-6 py-4 border-b border-[#F1F3F5] flex items-center justify-between">
              <div>
                <h3 id="add-activity-title" className="text-base font-semibold text-[#111318]">
                  Catat Kegiatan Harian
                </h3>
                <p className="text-xs text-[#6B7280] mt-0.5">
                  Tambahkan aktivitas kerja dan capaian output hari ini.
                </p>
              </div>
              <button
                type="button"
                onClick={requestClose}
                aria-label="Tutup modal"
                className="w-8 h-8 rounded-full hover:bg-[#F3F4F6] flex items-center justify-center text-[#6B7280]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#374151] mb-1.5">
                  Judul Kegiatan *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Contoh: Penyusunan Modul Rekapitulasi Gaji"
                  className="w-full h-10 px-3.5 rounded-xl border border-[#D1D5DB] text-sm focus:outline-none focus:border-[#1470FF]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-[#374151] mb-1.5">
                    Proyek / Unit Kerja
                  </label>
                  <input
                    type="text"
                    value={project}
                    onChange={(e) => setProject(e.target.value)}
                    placeholder="Contoh: HRIS Connect"
                    className="w-full h-10 px-3.5 rounded-xl border border-[#D1D5DB] text-sm focus:outline-none focus:border-[#1470FF]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#374151] mb-1.5">Kategori</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as ActivityCategory)}
                    className="w-full h-10 px-3 rounded-xl border border-[#D1D5DB] text-sm bg-white focus:outline-none focus:border-[#1470FF]"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-[#374151] mb-1.5">Jam Kerja</label>
                  <input
                    type="text"
                    value={timeRange}
                    onChange={(e) => setTimeRange(e.target.value)}
                    placeholder="09:00 - 11:00"
                    className="w-full h-10 px-3 rounded-xl border border-[#D1D5DB] text-sm font-mono-tabular focus:outline-none focus:border-[#1470FF]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#374151] mb-1.5">
                    Durasi (Menit)
                  </label>
                  <input
                    type="number"
                    min={15}
                    max={480}
                    step={15}
                    value={durationMinutes}
                    onChange={(e) => setDurationMinutes(Number(e.target.value))}
                    className="w-full h-10 px-3 rounded-xl border border-[#D1D5DB] text-sm font-mono-tabular focus:outline-none focus:border-[#1470FF]"
                  />
                </div>

                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-xs font-semibold text-[#374151] mb-1.5">Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as ActivityStatus)}
                    className="w-full h-10 px-3 rounded-xl border border-[#D1D5DB] text-sm bg-white focus:outline-none focus:border-[#1470FF]"
                  >
                    <option value="Selesai">Selesai</option>
                    <option value="Proses">Proses</option>
                    <option value="Direview">Direview</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#374151] mb-1.5">
                  Output / Capaian Konkret
                </label>
                <input
                  type="text"
                  value={outputLabel}
                  onChange={(e) => setOutputLabel(e.target.value)}
                  placeholder="Contoh: 2 Endpoint API Teruji / 1 Dokumen SOP"
                  className="w-full h-10 px-3.5 rounded-xl border border-[#D1D5DB] text-sm focus:outline-none focus:border-[#1470FF]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#374151] mb-1.5">
                  Catatan Pelaksanaan
                </label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Ringkasan hasil, kendala yang diatasi, atau tindak lanjut berikutnya..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D1D5DB] text-sm focus:outline-none focus:border-[#1470FF]"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={requestClose}
                  className="px-4 py-2.5 rounded-full border border-[#E5E7EB] text-xs font-medium text-[#374151] hover:bg-[#F9FAFB]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-full bg-brand-accent text-white text-xs font-semibold"
                >
                  Simpan Kegiatan
                </button>
              </div>
            </form>
          </>
        );
      }}
    </GsapModalShell>
  );
};

interface SubmitReportModalProps {
  open: boolean;
  onClose: () => void;
  employee: EmployeeProfile;
  onConfirmSubmit: (summaryNote: string) => void;
}

export const SubmitReportModal: React.FC<SubmitReportModalProps> = ({
  open,
  onClose,
  employee,
  onConfirmSubmit,
}) => {
  const [summaryNote, setSummaryNote] = useState(
    'Seluruh prioritas kerja hari ini telah dicatat beserta hasil output terukur.'
  );

  const totalMinutes = employee.activities.reduce((acc, a) => acc + a.durationMinutes, 0);
  const completedCount = employee.activities.filter((a) => a.status === 'Selesai').length;

  return (
    <GsapModalShell
      open={open}
      onClose={onClose}
      ariaLabelledBy="submit-report-title"
      maxWidthClass="max-w-md"
    >
      {(requestClose) => (
        <>
          <div className="px-6 py-4 border-b border-[#F1F3F5] flex items-center justify-between">
            <div>
              <h3 id="submit-report-title" className="text-base font-semibold text-[#111318]">
                Kirim Laporan Harian ke Atasan
              </h3>
              <p className="text-xs text-[#6B7280] mt-0.5">
                Penerima: {employee.supervisorName}
              </p>
            </div>
            <button
              type="button"
              onClick={requestClose}
              aria-label="Tutup modal"
              className="w-8 h-8 rounded-full hover:bg-[#F3F4F6] flex items-center justify-center text-[#6B7280]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-6 space-y-4">
            <div className="grid grid-cols-3 gap-2.5">
              <div className="rounded-xl bg-[#F7F8FA] p-3 border border-[#EAECF0]">
                <p className="text-[11px] text-[#6B7280]">Total Jam</p>
                <p className="text-sm font-semibold text-[#111318] font-mono-tabular mt-0.5">
                  {formatDuration(totalMinutes)}
                </p>
              </div>
              <div className="rounded-xl bg-[#F7F8FA] p-3 border border-[#EAECF0]">
                <p className="text-[11px] text-[#6B7280]">Selesai</p>
                <p className="text-sm font-semibold text-[#111318] font-mono-tabular mt-0.5">
                  {completedCount} / {employee.activities.length}
                </p>
              </div>
              <div className="rounded-xl bg-[#F7F8FA] p-3 border border-[#EAECF0]">
                <p className="text-[11px] text-[#6B7280]">Capaian</p>
                <p className="text-sm font-semibold text-brand-accent font-mono-tabular mt-0.5">
                  {employee.achievementRates['Hari Ini'].score}
                </p>
              </div>
            </div>

            {employee.lastSubmittedAt && (
              <div className="rounded-xl bg-[#ECFDF3] border border-[#BBF7D0] px-3.5 py-2.5 flex items-center gap-2 text-xs text-[#15803D]">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Laporan terakhir dikirim pada {employee.lastSubmittedAt}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#374151] mb-1.5">
                Catatan Ringkas untuk Atasan
              </label>
              <textarea
                rows={3}
                value={summaryNote}
                onChange={(e) => setSummaryNote(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D1D5DB] text-sm focus:outline-none focus:border-[#1470FF]"
              />
            </div>

            <div className="pt-2 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={requestClose}
                className="px-4 py-2.5 rounded-full border border-[#E5E7EB] text-xs font-medium text-[#374151] hover:bg-[#F9FAFB]"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  onConfirmSubmit(summaryNote);
                  requestClose();
                }}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#111318] hover:bg-[#232730] text-white text-xs font-semibold"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Kirim Sekarang</span>
              </button>
            </div>
          </div>
        </>
      )}
    </GsapModalShell>
  );
};

interface ActivityDetailModalProps {
  activity: ActivityEntry | null;
  onClose: () => void;
  onUpdateStatus: (id: string, status: ActivityStatus) => void;
  onDelete: (id: string) => void;
  readOnly?: boolean;
}

export const ActivityDetailModal: React.FC<ActivityDetailModalProps> = ({
  activity,
  onClose,
  onUpdateStatus,
  onDelete,
  readOnly = false,
}) => {
  return (
    <GsapModalShell open={Boolean(activity)} onClose={onClose}>
      {(requestClose) =>
        activity ? (
          <>
            <div className="px-6 py-4 border-b border-[#F1F3F5] flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-brand-accent">{activity.project}</p>
                <h3 className="text-base font-semibold text-[#111318] mt-0.5">{activity.title}</h3>
              </div>
              <button
                type="button"
                onClick={requestClose}
                aria-label="Tutup detail"
                className="w-8 h-8 rounded-full hover:bg-[#F3F4F6] flex items-center justify-center text-[#6B7280] shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs sm:text-sm">
              <div className="flex flex-wrap items-center gap-3 text-xs text-[#4B5563]">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#6B7280]" />
                  {activity.dateLabel} · {activity.timeRange}
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1.5 font-mono-tabular">
                  <Clock className="w-3.5 h-3.5 text-[#6B7280]" />
                  {formatDuration(activity.durationMinutes)}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-[#F7F8FA] p-3 border border-[#EAECF0]">
                  <p className="text-[11px] text-[#6B7280]">Kategori</p>
                  <p className="text-xs font-semibold text-[#111318] mt-0.5">
                    {activity.category}
                  </p>
                </div>
                <div className="rounded-xl bg-[#F7F8FA] p-3 border border-[#EAECF0]">
                  <p className="text-[11px] text-[#6B7280]">Capaian Output</p>
                  <p className="text-xs font-semibold text-[#111318] mt-0.5">
                    {activity.outputLabel}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-[#374151] mb-1">Catatan Pelaksanaan</p>
                <p className="text-xs sm:text-[13px] text-[#4B5563] leading-relaxed bg-[#F9FAFB] p-3.5 rounded-xl border border-[#F1F3F5]">
                  {activity.notes}
                </p>
              </div>

              {!readOnly && (
                <div>
                  <p className="text-xs font-semibold text-[#374151] mb-2">
                    Ubah Status Kegiatan
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {(['Selesai', 'Proses', 'Direview'] as ActivityStatus[]).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => onUpdateStatus(activity.id, st)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                          activity.status === st
                            ? 'bg-brand-accent border-transparent text-white'
                            : 'bg-white border-[#E5E7EB] text-[#374151] hover:bg-[#F9FAFB]'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-3 border-t border-[#F1F3F5] flex items-center justify-between">
                {!readOnly ? (
                  <button
                    type="button"
                    onClick={() => {
                      onDelete(activity.id);
                      requestClose();
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#DC2626] hover:underline"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Hapus Catatan
                  </button>
                ) : (
                  <span className="text-xs text-[#6B7280]">Status: {activity.status}</span>
                )}

                <button
                  type="button"
                  onClick={requestClose}
                  className="px-4 py-2 rounded-full bg-[#111318] text-white text-xs font-semibold hover:bg-[#232730]"
                >
                  Tutup
                </button>
              </div>
            </div>
          </>
        ) : null
      }
    </GsapModalShell>
  );
};

interface AddGoalModalProps {
  open: boolean;
  onClose: () => void;
  onAddGoal: (goal: Omit<KpiGoal, 'id'>) => void;
}

export const AddGoalModal: React.FC<AddGoalModalProps> = ({ open, onClose, onAddGoal }) => {
  const [title, setTitle] = useState('');
  const [target, setTarget] = useState(10);
  const [unit, setUnit] = useState('tugas');

  return (
    <GsapModalShell open={open} onClose={onClose} maxWidthClass="max-w-md">
      {(requestClose) => {
        const handleSubmit = (e: React.FormEvent) => {
          e.preventDefault();
          if (!title.trim()) return;
          onAddGoal({
            title: title.trim(),
            cadenceLabel: `Target bulanan: ${target} ${unit}`,
            current: 0,
            target: Math.max(1, Number(target) || 10),
            unit: unit.trim() || 'tugas',
            iconKey: 'target',
          });
          setTitle('');
          requestClose();
        };

        return (
          <>
            <div className="px-6 py-4 border-b border-[#F1F3F5] flex items-center justify-between">
              <h3 className="text-base font-semibold text-[#111318]">Tambah Target KPI Baru</h3>
              <button
                type="button"
                onClick={requestClose}
                aria-label="Tutup modal"
                className="w-8 h-8 rounded-full hover:bg-[#F3F4F6] flex items-center justify-center text-[#6B7280]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#374151] mb-1.5">
                  Nama Target / KPI *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Contoh: Penyelesaian Pengujian Regresi"
                  className="w-full h-10 px-3.5 rounded-xl border border-[#D1D5DB] text-sm focus:outline-none focus:border-[#1470FF]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-[#374151] mb-1.5">
                    Jumlah Target
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={target}
                    onChange={(e) => setTarget(Number(e.target.value))}
                    className="w-full h-10 px-3.5 rounded-xl border border-[#D1D5DB] text-sm font-mono-tabular focus:outline-none focus:border-[#1470FF]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#374151] mb-1.5">Satuan</label>
                  <input
                    type="text"
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    placeholder="modul / dokumen / sesi"
                    className="w-full h-10 px-3.5 rounded-xl border border-[#D1D5DB] text-sm focus:outline-none focus:border-[#1470FF]"
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={requestClose}
                  className="px-4 py-2.5 rounded-full border border-[#E5E7EB] text-xs font-medium text-[#374151] hover:bg-[#F9FAFB]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-full bg-brand-accent text-white text-xs font-semibold"
                >
                  Tambah Target
                </button>
              </div>
            </form>
          </>
        );
      }}
    </GsapModalShell>
  );
};
