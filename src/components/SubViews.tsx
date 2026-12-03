import React, { useState, useRef } from 'react';
import gsap from 'gsap';
import {
  Printer,
  Download,
  CheckCircle2,
  Clock,
  Plus,
  Users,
  Send,
  RotateCcw,
  Save,
  ShieldCheck,
  AlertCircle,
  Palette,
  LayoutTemplate,
  UserCog,
  MessageSquare,
} from 'lucide-react';
import {
  AccentThemeKey,
  ActivityCategory,
  ActivityEntry,
  ActivityStatus,
  AppAppearanceConfig,
  EmployeeProfile,
  ReportApprovalStatus,
  UserRole,
} from '../types/dashboard';
import { ACCENT_THEMES, ROLE_META } from '../data/mockData';
import { ActivityHistoryCard } from './ActivityHistoryCard';
import { KpiGoalsCard } from './KpiGoalsCard';
import { formatDuration } from './ActivityDistributionCard';
import { useGsapScope } from '../hooks/useGsapAnimations';

interface TeamViewProps {
  loggedInUser: EmployeeProfile;
  teamMembers: EmployeeProfile[];
  viewedEmployeeId: string;
  onInspectEmployee: (id: string) => void;
  onUpdateApproval: (
    employeeId: string,
    status: ReportApprovalStatus,
    feedback?: string
  ) => void;
}

export const TeamView: React.FC<TeamViewProps> = ({
  loggedInUser,
  teamMembers,
  viewedEmployeeId,
  onInspectEmployee,
  onUpdateApproval,
}) => {
  const [revisionTargetId, setRevisionTargetId] = useState<string | null>(null);
  const [revisionNote, setRevisionNote] = useState('');
  const teamRef = useRef<HTMLDivElement>(null);

  useGsapScope(
    teamRef,
    () => {
      const cards = teamRef.current?.querySelectorAll('[data-gsap-team-card]');
      if (cards && cards.length > 0) {
        gsap.killTweensOf(cards);
        gsap.fromTo(
          cards,
          { opacity: 0, y: 12 },
          {
            opacity: 1,
            y: 0,
            duration: 0.38,
            stagger: 0.06,
            ease: 'power2.out',
            clearProps: 'opacity,transform',
          }
        );
      }
    },
    [teamMembers.length]
  );

  const isAdmin = loggedInUser.userRole === 'admin';
  const waitingCount = teamMembers.filter(
    (m) => m.approvalStatus === 'Menunggu Persetujuan'
  ).length;
  const avgMonthly =
    teamMembers.length > 0
      ? (
          teamMembers.reduce((sum, m) => {
            const parsed = parseFloat(
              m.achievementRates['Bulan Ini'].score.replace('%', '').replace(',', '.')
            );
            return sum + (isNaN(parsed) ? 90 : parsed);
          }, 0) / teamMembers.length
        ).toFixed(1)
      : '0.0';

  return (
    <div ref={teamRef} className="space-y-6">
      <div
        data-gsap-team-card
        className="bg-white rounded-[22px] p-6 border border-[#E6E8EC] shadow-[0_2px_10px_rgba(17,19,24,0.03)]"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-xl bg-[#EFF6FF] text-brand-accent flex items-center justify-center">
              <Users className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-base font-semibold text-[#111318]">
                {isAdmin
                  ? 'Manajemen Seluruh Tim & Karyawan'
                  : `Kelola Anggota Tim (${loggedInUser.teamName})`}
              </h2>
              <p className="text-xs text-[#6B7280]">
                {isAdmin
                  ? 'Pantau seluruh divisi, tinjau laporan, dan verifikasi capaian organisasi.'
                  : 'Tinjau laporan harian anggota tim di bawah supervisi Anda, berikan persetujuan, atau kelola target mereka.'}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs text-[#4B5563] font-medium tabular-nums">
            <span>{teamMembers.length} Anggota</span>
            <span aria-hidden="true">·</span>
            <span>Rata-rata Bulanan {avgMonthly}%</span>
            <span aria-hidden="true">·</span>
            <span className="text-[#D97706] font-semibold">
              {waitingCount} Menunggu Persetujuan
            </span>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {teamMembers.map((member) => {
            const isCurrent = member.id === viewedEmployeeId;
            const totalMinutes = member.activities.reduce(
              (acc, a) => acc + a.durationMinutes,
              0
            );
            const completedCount = member.activities.filter(
              (a) => a.status === 'Selesai'
            ).length;

            return (
              <div
                data-gsap-team-card
                key={member.id}
                className={`rounded-2xl border p-5 transition-colors flex flex-col justify-between ${
                  isCurrent
                    ? 'border-[#1470FF] bg-[#F8FAFF]'
                    : 'border-[#E6E8EC] bg-white hover:border-[#CBD5E1]'
                }`}
              >
                <div>
                  <div className="flex items-center gap-3">
                    <img
                      src={member.avatarUrl}
                      alt={member.fullName}
                      referrerPolicy="no-referrer"
                      className="w-12 h-12 rounded-full object-cover bg-[#E5E7EB] shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-sm font-semibold text-[#111318] truncate">
                          {member.fullName}
                        </h3>
                        <span className="text-[11px] font-medium text-[#6B7280] shrink-0">
                          {ROLE_META[member.userRole].label}
                        </span>
                      </div>
                      <p className="text-xs text-[#6B7280] truncate">{member.role}</p>
                    </div>
                  </div>

                  <div className="mt-4 pt-4 border-t border-[#F1F3F5] grid grid-cols-3 gap-2 text-center">
                    <div>
                      <p className="text-[11px] text-[#6B7280]">Jam Kerja</p>
                      <p className="text-xs font-semibold text-[#111318] font-mono-tabular mt-0.5">
                        {formatDuration(totalMinutes)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-[#6B7280]">Selesai</p>
                      <p className="text-xs font-semibold text-[#111318] font-mono-tabular mt-0.5">
                        {completedCount} tugas
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-[#6B7280]">Bulanan</p>
                      <p className="text-xs font-semibold text-brand-accent font-mono-tabular mt-0.5">
                        {member.achievementRates['Bulan Ini'].score}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4">
                    <p className="text-[11px] font-medium text-[#6B7280]">Status Laporan</p>
                    <div className="mt-1 flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                          member.approvalStatus === 'Disetujui Atasan'
                            ? 'bg-[#ECFDF3] text-[#15803D]'
                            : member.approvalStatus === 'Menunggu Persetujuan'
                              ? 'bg-[#EFF6FF] text-[#1D4ED8]'
                              : member.approvalStatus === 'Perlu Revisi'
                                ? 'bg-[#FEF2F2] text-[#DC2626]'
                                : 'bg-[#F3F4F6] text-[#4B5563]'
                        }`}
                      >
                        {member.approvalStatus === 'Disetujui Atasan' ? (
                          <CheckCircle2 className="w-3 h-3" />
                        ) : member.approvalStatus === 'Perlu Revisi' ? (
                          <AlertCircle className="w-3 h-3" />
                        ) : (
                          <Clock className="w-3 h-3" />
                        )}
                        {member.approvalStatus}
                      </span>
                    </div>

                    {member.supervisorFeedback && (
                      <p className="mt-2 text-[11px] text-[#4B5563] bg-[#F9FAFB] rounded-lg px-2.5 py-2 border border-[#F1F3F5]">
                        Catatan: {member.supervisorFeedback}
                      </p>
                    )}
                  </div>

                  {/* Inline Revision Note Input */}
                  {revisionTargetId === member.id && (
                    <div className="mt-3 space-y-2">
                      <textarea
                        rows={2}
                        value={revisionNote}
                        onChange={(e) => setRevisionNote(e.target.value)}
                        placeholder="Tuliskan catatan revisi untuk anggota tim..."
                        className="w-full px-3 py-2 rounded-xl border border-[#D1D5DB] text-xs focus:outline-none focus:border-[#1470FF]"
                      />
                      <div className="flex justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setRevisionTargetId(null);
                            setRevisionNote('');
                          }}
                          className="px-2.5 py-1 rounded-full border border-[#E5E7EB] text-[11px] text-[#4B5563]"
                        >
                          Batal
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onUpdateApproval(
                              member.id,
                              'Perlu Revisi',
                              revisionNote.trim() || 'Mohon lengkapi detail output harian.'
                            );
                            setRevisionTargetId(null);
                            setRevisionNote('');
                          }}
                          className="px-3 py-1 rounded-full bg-[#DC2626] text-white text-[11px] font-semibold"
                        >
                          Kirim Revisi
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Management Actions */}
                <div className="mt-5 pt-3 border-t border-[#F1F3F5] flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    {member.approvalStatus !== 'Disetujui Atasan' && (
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateApproval(
                            member.id,
                            'Disetujui Atasan',
                            `Disetujui oleh ${loggedInUser.fullName}.`
                          )
                        }
                        className="px-2.5 py-1.5 rounded-full bg-[#16A34A] hover:bg-[#15803D] text-white text-[11px] font-semibold"
                      >
                        Setujui
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        setRevisionTargetId((prev) => (prev === member.id ? null : member.id))
                      }
                      className="px-2.5 py-1.5 rounded-full bg-[#F7F8FA] hover:bg-[#ECEEF2] border border-[#E5E7EB] text-[#374151] text-[11px] font-medium inline-flex items-center gap-1"
                    >
                      <MessageSquare className="w-3 h-3" />
                      Revisi
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => onInspectEmployee(member.id)}
                    className="text-xs font-semibold text-brand-accent hover:underline"
                  >
                    {isCurrent ? 'Sedang Ditinjau' : 'Kelola Kinerja →'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

interface OfficialReportViewProps {
  employee: EmployeeProfile;
  onExportCsv: () => void;
  onOpenSubmitModal: () => void;
  readOnly?: boolean;
}

export const OfficialReportView: React.FC<OfficialReportViewProps> = ({
  employee,
  onExportCsv,
  onOpenSubmitModal,
  readOnly = false,
}) => {
  const totalMinutes = employee.activities.reduce((acc, a) => acc + a.durationMinutes, 0);
  const completedTasks = employee.activities.filter((a) => a.status === 'Selesai').length;

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-[22px] p-4 sm:px-6 border border-[#E6E8EC] flex flex-wrap items-center justify-between gap-3 no-print">
        <div>
          <h2 className="text-sm sm:text-base font-semibold text-[#111318]">
            {readOnly
              ? 'Laporan Capaian Bulanan & Performa Pribadi'
              : 'Pratinjau Dokumen Laporan Kinerja'}
          </h2>
          <p className="text-xs text-[#6B7280]">
            Format standar pelaporan HRD siap cetak ke PDF atau unduh sebagai CSV.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onExportCsv}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#F7F8FA] hover:bg-[#ECEEF2] border border-[#E5E7EB] text-xs font-medium text-[#111318]"
          >
            <Download className="w-3.5 h-3.5" />
            Unduh CSV
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-brand-accent text-white text-xs font-semibold"
          >
            <Printer className="w-3.5 h-3.5" />
            Cetak / Simpan PDF
          </button>
          {!readOnly && (
            <button
              type="button"
              onClick={onOpenSubmitModal}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#111318] hover:bg-[#232730] text-white text-xs font-semibold"
            >
              <Send className="w-3.5 h-3.5" />
              Kirim ke Atasan
            </button>
          )}
        </div>
      </div>

      <article className="bg-white rounded-[22px] p-6 sm:p-10 border border-[#E6E8EC] shadow-[0_2px_10px_rgba(17,19,24,0.03)]">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-6 border-b border-[#E5E7EB]">
          <div>
            <p className="text-xs font-semibold text-brand-accent tracking-wide">
              KinerjaKu · Formulir Laporan Kinerja Karyawan
            </p>
            <h1 className="text-xl sm:text-2xl font-semibold text-[#111318] mt-1">
              Laporan Capaian &amp; Performa Karyawan
            </h1>
            <p className="text-xs text-[#6B7280] mt-1">
              Periode Evaluasi: Desember 2026
            </p>
          </div>
          <div className="text-left sm:text-right text-xs space-y-0.5">
            <p className="font-semibold text-[#111318]">{employee.fullName}</p>
            <p className="text-[#4B5563]">
              {employee.role} · {employee.nip}
            </p>
            <p className="text-[#6B7280]">{employee.division}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-6 border-b border-[#E5E7EB]">
          <div>
            <p className="text-xs text-[#6B7280]">Skor Capaian Bulanan</p>
            <p className="text-xl font-semibold text-[#111318] font-mono-tabular mt-1">
              {employee.achievementRates['Bulan Ini'].score}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#6B7280]">Total Jam Produktif</p>
            <p className="text-xl font-semibold text-[#111318] font-mono-tabular mt-1">
              {formatDuration(totalMinutes)}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#6B7280]">Aktivitas Terselesaikan</p>
            <p className="text-xl font-semibold text-[#111318] font-mono-tabular mt-1">
              {completedTasks} dari {employee.activities.length}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#6B7280]">Status Verifikasi</p>
            <p className="text-sm font-semibold text-[#16A34A] mt-2 inline-flex items-center gap-1">
              <ShieldCheck className="w-4 h-4" />
              {employee.approvalStatus}
            </p>
          </div>
        </div>

        <div className="py-6">
          <h3 className="text-sm font-semibold text-[#111318] mb-3">
            Rincian Pelaksanaan Aktivitas
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#E5E7EB] text-[#6B7280]">
                  <th className="py-2.5 pr-3 font-medium">Waktu</th>
                  <th className="py-2.5 px-3 font-medium">Kegiatan &amp; Proyek</th>
                  <th className="py-2.5 px-3 font-medium">Kategori</th>
                  <th className="py-2.5 px-3 font-medium">Durasi</th>
                  <th className="py-2.5 px-3 font-medium">Capaian Output</th>
                  <th className="py-2.5 pl-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F3F5]">
                {employee.activities.map((act) => (
                  <tr key={act.id}>
                    <td className="py-3 pr-3 whitespace-nowrap font-mono-tabular text-[#4B5563]">
                      {act.timeRange}
                    </td>
                    <td className="py-3 px-3">
                      <p className="font-semibold text-[#111318]">{act.title}</p>
                      <p className="text-[#6B7280] mt-0.5">{act.notes}</p>
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap text-[#4B5563]">{act.category}</td>
                    <td className="py-3 px-3 whitespace-nowrap font-mono-tabular text-[#111318]">
                      {formatDuration(act.durationMinutes)}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap font-medium text-[#111318]">
                      {act.outputLabel}
                    </td>
                    <td className="py-3 pl-3 whitespace-nowrap font-semibold text-[#374151]">
                      {act.status}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-6 pt-6 border-t border-[#E5E7EB] grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
          <div>
            <p className="text-[#6B7280]">Dilaporkan oleh,</p>
            <p className="font-semibold text-[#111318] mt-8">{employee.fullName}</p>
            <p className="text-[#6B7280]">{employee.role}</p>
          </div>
          <div className="sm:text-right">
            <p className="text-[#6B7280]">Diverifikasi oleh Atasan Langsung,</p>
            <p className="font-semibold text-[#111318] mt-8">{employee.supervisorName}</p>
            <p className="text-[#6B7280]">
              {employee.approvalStatus}
              {employee.lastSubmittedAt ? ` · ${employee.lastSubmittedAt}` : ''}
            </p>
          </div>
        </div>
      </article>
    </div>
  );
};

interface SettingsViewProps {
  loggedInUser: EmployeeProfile;
  viewedEmployee: EmployeeProfile;
  allEmployees: EmployeeProfile[];
  appearance: AppAppearanceConfig;
  onUpdateAppearance: (next: AppAppearanceConfig) => void;
  onUpdateUserRole: (employeeId: string, role: UserRole) => void;
  onUpdateProfile: (updates: Partial<EmployeeProfile>) => void;
  onResetAll: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  loggedInUser,
  viewedEmployee,
  allEmployees,
  appearance,
  onUpdateAppearance,
  onUpdateUserRole,
  onUpdateProfile,
  onResetAll,
}) => {
  const isAdmin = loggedInUser.userRole === 'admin';
  const [fullName, setFullName] = useState(viewedEmployee.fullName);
  const [roleTitle, setRoleTitle] = useState(viewedEmployee.role);
  const [division, setDivision] = useState(viewedEmployee.division);
  const [targetHours, setTargetHours] = useState(viewedEmployee.dailyTargetMinutes / 60);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const first = fullName.trim().split(' ')[0] || viewedEmployee.firstName;
    onUpdateProfile({
      fullName: fullName.trim() || viewedEmployee.fullName,
      firstName: first,
      role: roleTitle.trim() || viewedEmployee.role,
      division: division.trim() || viewedEmployee.division,
      dailyTargetMinutes: Math.max(60, Math.round(targetHours * 60)),
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  return (
    <div className="space-y-6">
      {isAdmin && (
        <>
          {/* Admin Appearance & Feature Management */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-6 bg-white rounded-[22px] p-6 border border-[#E6E8EC] shadow-[0_2px_10px_rgba(17,19,24,0.03)] space-y-5">
              <div className="flex items-center gap-3">
                <span className="w-9 h-9 rounded-xl bg-[#EFF6FF] text-brand-accent flex items-center justify-center">
                  <Palette className="w-5 h-5" />
                </span>
                <div>
                  <h2 className="text-base font-semibold text-[#111318]">
                    Pengaturan Tampilan &amp; Branding (Admin)
                  </h2>
                  <p className="text-xs text-[#6B7280]">
                    Sesuaikan identitas portal, tema warna aksen, dan pengumuman perusahaan.
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#374151] mb-1.5">
                  Nama Brand Portal
                </label>
                <input
                  type="text"
                  value={appearance.brandName}
                  onChange={(e) =>
                    onUpdateAppearance({ ...appearance, brandName: e.target.value || 'KinerjaKu' })
                  }
                  className="w-full h-10 px-3.5 rounded-xl border border-[#D1D5DB] text-sm focus:outline-none focus:border-[#1470FF]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#374151] mb-2">
                  Tema Warna Aksen Utama
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  {(Object.keys(ACCENT_THEMES) as AccentThemeKey[]).map((key) => {
                    const theme = ACCENT_THEMES[key];
                    const active = appearance.accentTheme === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => onUpdateAppearance({ ...appearance, accentTheme: key })}
                        className={`p-3 rounded-xl border text-left flex items-center gap-2.5 transition-colors ${
                          active
                            ? 'border-[#111318] bg-[#F8FAFC]'
                            : 'border-[#E5E7EB] hover:bg-[#F9FAFB]'
                        }`}
                      >
                        <span
                          className="w-5 h-5 rounded-full shrink-0"
                          style={{ backgroundColor: theme.primary }}
                        />
                        <span className="text-xs font-semibold text-[#111318]">{theme.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-2 border-t border-[#F1F3F5] space-y-3">
                <label className="flex items-center justify-between gap-3 cursor-pointer">
                  <span className="text-xs font-semibold text-[#374151]">
                    Tampilkan Pita Pengumuman Perusahaan
                  </span>
                  <input
                    type="checkbox"
                    checked={appearance.showAnnouncement}
                    onChange={(e) =>
                      onUpdateAppearance({ ...appearance, showAnnouncement: e.target.checked })
                    }
                    className="w-4 h-4 accent-[#1470FF]"
                  />
                </label>
                <textarea
                  rows={2}
                  value={appearance.announcementText}
                  onChange={(e) =>
                    onUpdateAppearance({ ...appearance, announcementText: e.target.value })
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-[#D1D5DB] text-xs focus:outline-none focus:border-[#1470FF]"
                />
              </div>
            </div>

            {/* Admin Widget Visibility Controls */}
            <div className="lg:col-span-6 bg-white rounded-[22px] p-6 border border-[#E6E8EC] shadow-[0_2px_10px_rgba(17,19,24,0.03)] space-y-4">
              <div className="flex items-center gap-3">
                <span className="w-9 h-9 rounded-xl bg-[#EFF6FF] text-brand-accent flex items-center justify-center">
                  <LayoutTemplate className="w-5 h-5" />
                </span>
                <div>
                  <h2 className="text-base font-semibold text-[#111318]">
                    Kelola Fitur &amp; Widget Ringkasan
                  </h2>
                  <p className="text-xs text-[#6B7280]">
                    Aktifkan atau sembunyikan modul tampilan yang tampil pada halaman Ringkasan.
                  </p>
                </div>
              </div>

              <div className="divide-y divide-[#F1F3F5]">
                {(
                  [
                    {
                      key: 'heatmapMatrix',
                      title: 'Matriks Ritme Kinerja Harian',
                      desc: 'Grafik kotak intensitas capaian di kanan kartu ringkasan.',
                    },
                    {
                      key: 'distributionCard',
                      title: 'Kartu Distribusi Aktivitas',
                      desc: 'Grafik batang tersegmentasi alokasi jam kerja per kategori.',
                    },
                    {
                      key: 'productivityChart',
                      title: 'Grafik Ikhtisar Capaian & Output',
                      desc: 'Diagram batang arsir diagonal progres mingguan dan bulanan.',
                    },
                    {
                      key: 'activityTable',
                      title: 'Tabel Riwayat Kegiatan Harian',
                      desc: 'Daftar aktivitas kerja beserta status penyelesaian dan filter.',
                    },
                    {
                      key: 'kpiGoals',
                      title: 'Kartu Target & KPI Bulanan',
                      desc: 'Daftar target pencapaian dan progres bar bulanan.',
                    },
                  ] as const
                ).map((item) => (
                  <label
                    key={item.key}
                    className="py-3.5 flex items-center justify-between gap-4 cursor-pointer"
                  >
                    <div>
                      <p className="text-xs font-semibold text-[#111318]">{item.title}</p>
                      <p className="text-[11px] text-[#6B7280] mt-0.5">{item.desc}</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={appearance.widgets[item.key]}
                      onChange={(e) =>
                        onUpdateAppearance({
                          ...appearance,
                          widgets: {
                            ...appearance.widgets,
                            [item.key]: e.target.checked,
                          },
                        })
                      }
                      className="w-4 h-4 accent-[#1470FF] shrink-0"
                    />
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Admin Role & User Access Matrix Table */}
          <div className="bg-white rounded-[22px] p-6 border border-[#E6E8EC] shadow-[0_2px_10px_rgba(17,19,24,0.03)]">
            <div className="flex items-center gap-3 mb-4">
              <span className="w-9 h-9 rounded-xl bg-[#EFF6FF] text-brand-accent flex items-center justify-center">
                <UserCog className="w-5 h-5" />
              </span>
              <div>
                <h2 className="text-base font-semibold text-[#111318]">
                  Manajemen Pengguna &amp; Level Akses
                </h2>
                <p className="text-xs text-[#6B7280]">
                  Atur hak akses Admin, Superuser, atau User / General untuk setiap akun karyawan.
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs min-w-[620px]">
                <thead>
                  <tr className="bg-[#F7F8FA] text-[#6B7280]">
                    <th className="py-2.5 pl-3.5 pr-3 rounded-l-xl font-medium">Karyawan</th>
                    <th className="py-2.5 px-3 font-medium">Email</th>
                    <th className="py-2.5 px-3 font-medium">Divisi &amp; Tim</th>
                    <th className="py-2.5 px-3 font-medium">Atasan</th>
                    <th className="py-2.5 pl-3 pr-3.5 rounded-r-xl font-medium">Level Akses</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F3F5]">
                  {allEmployees.map((emp) => (
                    <tr key={emp.id}>
                      <td className="py-3 pl-3.5 pr-3">
                        <div className="flex items-center gap-2.5">
                          <img
                            src={emp.avatarUrl}
                            alt={emp.fullName}
                            referrerPolicy="no-referrer"
                            className="w-8 h-8 rounded-full object-cover bg-[#E5E7EB]"
                          />
                          <div>
                            <p className="font-semibold text-[#111318]">{emp.fullName}</p>
                            <p className="text-[11px] text-[#6B7280]">{emp.role}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-3 font-mono-tabular text-[#4B5563]">{emp.email}</td>
                      <td className="py-3 px-3 text-[#4B5563]">{emp.division}</td>
                      <td className="py-3 px-3 text-[#4B5563]">{emp.supervisorName}</td>
                      <td className="py-3 pl-3 pr-3.5">
                        <select
                          value={emp.userRole}
                          disabled={emp.id === loggedInUser.id}
                          onChange={(e) => onUpdateUserRole(emp.id, e.target.value as UserRole)}
                          aria-label={`Level akses untuk ${emp.fullName}`}
                          className="h-8 px-2.5 rounded-lg border border-[#D1D5DB] bg-white text-xs font-medium text-[#111318] disabled:bg-[#F3F4F6] disabled:text-[#6B7280]"
                        >
                          <option value="admin">Admin</option>
                          <option value="superuser">Superuser</option>
                          <option value="general">User / General</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* Profile Settings Card (for Superuser & Admin) */}
      <div className="max-w-2xl bg-white rounded-[22px] p-6 sm:p-8 border border-[#E6E8EC] shadow-[0_2px_10px_rgba(17,19,24,0.03)]">
        <h2 className="text-base font-semibold text-[#111318]">
          Pengaturan Profil ({viewedEmployee.fullName})
        </h2>
        <p className="text-xs text-[#6B7280] mt-1">
          Sesuaikan identitas karyawan dan target jam kerja harian untuk penghitungan persentase.
        </p>

        <form onSubmit={handleSaveProfile} className="mt-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#374151] mb-1.5">
                Nama Lengkap
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full h-10 px-3.5 rounded-xl border border-[#D1D5DB] text-sm focus:outline-none focus:border-[#1470FF]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#374151] mb-1.5">Jabatan</label>
              <input
                type="text"
                value={roleTitle}
                onChange={(e) => setRoleTitle(e.target.value)}
                className="w-full h-10 px-3.5 rounded-xl border border-[#D1D5DB] text-sm focus:outline-none focus:border-[#1470FF]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#374151] mb-1.5">Divisi</label>
              <input
                type="text"
                value={division}
                onChange={(e) => setDivision(e.target.value)}
                className="w-full h-10 px-3.5 rounded-xl border border-[#D1D5DB] text-sm focus:outline-none focus:border-[#1470FF]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#374151] mb-1.5">
                Target Jam Kerja Harian (Jam)
              </label>
              <input
                type="number"
                min={4}
                max={12}
                step={0.5}
                value={targetHours}
                onChange={(e) => setTargetHours(Number(e.target.value))}
                className="w-full h-10 px-3.5 rounded-xl border border-[#D1D5DB] text-sm font-mono-tabular focus:outline-none focus:border-[#1470FF]"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-[#F1F3F5] flex flex-wrap items-center justify-between gap-3">
            {isAdmin ? (
              <button
                type="button"
                onClick={onResetAll}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#E5E7EB] text-xs font-medium text-[#DC2626] hover:bg-[#FEF2F2]"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Pulihkan Semua Data &amp; Tampilan
              </button>
            ) : (
              <span className="text-xs text-[#6B7280]">
                Level Akses: {ROLE_META[loggedInUser.userRole].label}
              </span>
            )}

            <div className="flex items-center gap-3">
              {savedNotice && (
                <span className="text-xs font-medium text-[#16A34A] inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Tersimpan
                </span>
              )}
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-brand-accent text-white text-xs font-semibold"
              >
                <Save className="w-3.5 h-3.5" />
                Simpan Perubahan
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

interface ActivityLogFullViewProps {
  activities: ActivityEntry[];
  searchQuery: string;
  onSearchChange: (q: string) => void;
  selectedCategory: ActivityCategory | 'Semua';
  onSelectCategory: (cat: ActivityCategory | 'Semua') => void;
  onSelectActivity: (activity: ActivityEntry) => void;
  onToggleStatus: (id: string, status: ActivityStatus) => void;
  onDeleteActivity: (id: string) => void;
  onOpenAddModal: () => void;
  readOnly?: boolean;
}

export const ActivityLogFullView: React.FC<ActivityLogFullViewProps> = (props) => {
  const totalMinutes = props.activities.reduce((acc, a) => acc + a.durationMinutes, 0);
  const completedCount = props.activities.filter((a) => a.status === 'Selesai').length;

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-[22px] p-5 border border-[#E6E8EC] flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-6">
          <div>
            <p className="text-xs text-[#6B7280]">Total Catatan</p>
            <p className="text-lg font-semibold text-[#111318] font-mono-tabular">
              {props.activities.length} Kegiatan
            </p>
          </div>
          <div className="h-8 w-px bg-[#E5E7EB] hidden sm:block" />
          <div>
            <p className="text-xs text-[#6B7280]">Akumulasi Durasi</p>
            <p className="text-lg font-semibold text-[#111318] font-mono-tabular">
              {formatDuration(totalMinutes)}
            </p>
          </div>
          <div className="h-8 w-px bg-[#E5E7EB] hidden sm:block" />
          <div>
            <p className="text-xs text-[#6B7280]">Status Selesai</p>
            <p className="text-lg font-semibold text-[#16A34A] font-mono-tabular">
              {completedCount} Tugas
            </p>
          </div>
        </div>

        {!props.readOnly && (
          <button
            type="button"
            onClick={props.onOpenAddModal}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-brand-accent text-white text-xs font-semibold"
          >
            <Plus className="w-3.5 h-3.5" />
            Catat Kegiatan Baru
          </button>
        )}
      </div>

      <ActivityHistoryCard {...props} />
    </div>
  );
};

interface KpiFullViewProps {
  employee: EmployeeProfile;
  onIncrementGoal: (goalId: string) => void;
  onOpenAddGoalModal: () => void;
  readOnly?: boolean;
}

export const KpiFullView: React.FC<KpiFullViewProps> = ({
  employee,
  onIncrementGoal,
  onOpenAddGoalModal,
  readOnly = false,
}) => {
  const perfRef = useRef<HTMLDivElement>(null);

  useGsapScope(
    perfRef,
    () => {
      const items = perfRef.current?.querySelectorAll('[data-gsap-perf-item]');
      if (items && items.length > 0) {
        gsap.killTweensOf(items);
        gsap.fromTo(
          items,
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

      const bars = perfRef.current?.querySelectorAll('[data-gsap-perf-bar]');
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
    [employee.id]
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <div className="lg:col-span-7">
        <KpiGoalsCard
          goals={employee.goals}
          onIncrementGoal={onIncrementGoal}
          onOpenAddGoalModal={onOpenAddGoalModal}
          readOnly={readOnly}
        />
      </div>
      <div
        ref={perfRef}
        className="lg:col-span-5 bg-white rounded-[22px] p-6 border border-[#E6E8EC] shadow-[0_2px_10px_rgba(17,19,24,0.03)]"
      >
        <h3 data-gsap-perf-item className="text-[15px] font-semibold text-[#111318]">
          Hasil Performa Bulanan ({employee.firstName})
        </h3>
        <p data-gsap-perf-item className="text-xs text-[#6B7280] mt-1">
          Evaluasi resmi indikator capaian bulanan dan ketepatan laporan kinerja.
        </p>

        <div className="mt-5 space-y-4">
          {employee.monthlyPerformance.map((item) => (
            <div data-gsap-perf-item key={item.label}>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-medium text-[#374151]">{item.label}</span>
                <span className="font-semibold text-[#111318] font-mono-tabular">
                  {item.value}{' '}
                  <span className="text-[#6B7280] font-normal">/ {item.target}</span>
                </span>
              </div>
              <div className="h-2 rounded-full bg-[#EDF1F7] overflow-hidden">
                <div
                  data-gsap-perf-bar
                  style={{ width: `${Math.min(100, item.percentage)}%` }}
                  className="h-full rounded-full bg-brand-accent"
                />
              </div>
            </div>
          ))}
        </div>

        <div data-gsap-perf-item className="mt-6 pt-4 border-t border-[#F1F3F5] text-xs space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[#6B7280]">Status Evaluasi Atasan</span>
            <span className="font-semibold text-[#111318]">{employee.approvalStatus}</span>
          </div>
          {employee.supervisorFeedback && (
            <p className="text-[#4B5563] bg-[#F9FAFB] rounded-xl p-3 border border-[#F1F3F5]">
              Catatan {employee.supervisorName}: &ldquo;{employee.supervisorFeedback}&rdquo;
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
