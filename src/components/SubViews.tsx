import React, { useState } from 'react';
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
} from 'lucide-react';
import {
  ActivityCategory,
  ActivityEntry,
  ActivityStatus,
  EmployeeProfile,
  TeamPeerSummary,
} from '../types/dashboard';
import { ActivityHistoryCard } from './ActivityHistoryCard';
import { KpiGoalsCard } from './KpiGoalsCard';
import { formatDuration } from './ActivityDistributionCard';

interface TeamViewProps {
  peers: TeamPeerSummary[];
  currentEmployeeId: string;
  onSwitchEmployee: (id: string) => void;
}

export const TeamView: React.FC<TeamViewProps> = ({
  peers,
  currentEmployeeId,
  onSwitchEmployee,
}) => {
  const mapPeerToId = (peerName: string) => {
    if (peerName.includes('Raka')) return 'emp-raka';
    if (peerName.includes('Siti')) return 'emp-siti';
    return 'emp-dimas';
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-[22px] p-6 border border-[#E6E8EC] shadow-[0_2px_10px_rgba(17,19,24,0.03)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-xl bg-[#EFF6FF] text-[#1470FF] flex items-center justify-center">
              <Users className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-base font-semibold text-[#111318]">
                Ringkasan Kinerja Tim &amp; Rekan Kerja
              </h2>
              <p className="text-xs text-[#6B7280]">
                Status pelaporan kegiatan harian antar divisi pada Selasa, 1 Desember 2026
              </p>
            </div>
          </div>
          <span className="text-xs text-[#4B5563] font-medium tabular-nums">
            3 Anggota Aktif · Rata-rata Capaian 92,0%
          </span>
        </div>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          {peers.map((peer) => {
            const targetId = mapPeerToId(peer.name);
            const isCurrent = targetId === currentEmployeeId;

            return (
              <div
                key={peer.id}
                className={`rounded-2xl border p-5 transition-colors flex flex-col justify-between ${
                  isCurrent
                    ? 'border-[#1470FF] bg-[#F8FAFF]'
                    : 'border-[#E6E8EC] bg-white hover:border-[#CBD5E1]'
                }`}
              >
                <div>
                  <div className="flex items-center gap-3">
                    <img
                      src={peer.avatarUrl}
                      alt={peer.name}
                      referrerPolicy="no-referrer"
                      className="w-12 h-12 rounded-full object-cover bg-[#E5E7EB] shrink-0"
                    />
                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold text-[#111318] truncate">{peer.name}</h3>
                      <p className="text-xs text-[#6B7280] truncate">{peer.role}</p>
                    </div>
                  </div>

                  <div className="mt-4 pt-4 border-t border-[#F1F3F5] grid grid-cols-3 gap-2 text-center">
                    <div>
                      <p className="text-[11px] text-[#6B7280]">Jam Kerja</p>
                      <p className="text-xs font-semibold text-[#111318] font-mono-tabular mt-0.5">
                        {peer.todayHours}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-[#6B7280]">Output</p>
                      <p className="text-xs font-semibold text-[#111318] font-mono-tabular mt-0.5">
                        {peer.completedTasks} tugas
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-[#6B7280]">Capaian</p>
                      <p className="text-xs font-semibold text-[#1470FF] font-mono-tabular mt-0.5">
                        {peer.achievementPct.toFixed(1)}%
                      </p>
                    </div>
                  </div>

                  <div className="mt-4">
                    <p className="text-[11px] font-medium text-[#6B7280]">Sorotan Utama Hari Ini</p>
                    <p className="text-xs text-[#374151] mt-1 leading-relaxed">
                      {peer.highlightTask}
                    </p>
                  </div>
                </div>

                <div className="mt-5 pt-3 border-t border-[#F1F3F5] flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                      peer.reportStatus === 'Disetujui Atasan'
                        ? 'bg-[#ECFDF3] text-[#15803D]'
                        : peer.reportStatus === 'Sudah Lapor'
                          ? 'bg-[#EFF6FF] text-[#1D4ED8]'
                          : 'bg-[#FEF3C7] text-[#B45309]'
                    }`}
                  >
                    {peer.reportStatus === 'Dalam Proses' ? (
                      <Clock className="w-3 h-3" />
                    ) : (
                      <CheckCircle2 className="w-3 h-3" />
                    )}
                    {peer.reportStatus}
                  </span>

                  <button
                    type="button"
                    onClick={() => onSwitchEmployee(targetId)}
                    className="text-xs font-semibold text-[#1470FF] hover:underline"
                  >
                    {isCurrent ? 'Profil Aktif' : 'Lihat Dashboard →'}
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
}

export const OfficialReportView: React.FC<OfficialReportViewProps> = ({
  employee,
  onExportCsv,
  onOpenSubmitModal,
}) => {
  const totalMinutes = employee.activities.reduce((acc, a) => acc + a.durationMinutes, 0);
  const completedTasks = employee.activities.filter((a) => a.status === 'Selesai').length;

  return (
    <div className="space-y-5">
      {/* Action Toolbar */}
      <div className="bg-white rounded-[22px] p-4 sm:px-6 border border-[#E6E8EC] flex flex-wrap items-center justify-between gap-3 no-print">
        <div>
          <h2 className="text-sm sm:text-base font-semibold text-[#111318]">
            Pratinjau Dokumen Laporan Kinerja Harian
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
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#1470FF] hover:bg-[#0F5EE0] text-white text-xs font-semibold"
          >
            <Printer className="w-3.5 h-3.5" />
            Cetak / Simpan PDF
          </button>
          <button
            type="button"
            onClick={onOpenSubmitModal}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#111318] hover:bg-[#232730] text-white text-xs font-semibold"
          >
            <Send className="w-3.5 h-3.5" />
            Kirim ke Atasan
          </button>
        </div>
      </div>

      {/* Printable Official Sheet */}
      <article className="bg-white rounded-[22px] p-6 sm:p-10 border border-[#E6E8EC] shadow-[0_2px_10px_rgba(17,19,24,0.03)]">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-6 border-b border-[#E5E7EB]">
          <div>
            <p className="text-xs font-semibold text-[#1470FF] tracking-wide">
              KinerjaKu · Formulir Laporan Kinerja Karyawan
            </p>
            <h1 className="text-xl sm:text-2xl font-semibold text-[#111318] mt-1">
              Laporan Kegiatan &amp; Capaian Harian
            </h1>
            <p className="text-xs text-[#6B7280] mt-1">
              Periode Kerja: Selasa, 1 Desember 2026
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

        {/* Summary Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-6 border-b border-[#E5E7EB]">
          <div>
            <p className="text-xs text-[#6B7280]">Skor Capaian Harian</p>
            <p className="text-xl font-semibold text-[#111318] font-mono-tabular mt-1">
              {employee.achievementRates['Hari Ini'].score}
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
            <p className="text-xs text-[#6B7280]">Status Pengiriman</p>
            <p className="text-sm font-semibold text-[#16A34A] mt-2 inline-flex items-center gap-1">
              <ShieldCheck className="w-4 h-4" />
              {employee.lastSubmittedAt ? 'Terkirim' : 'Siap Dikirim'}
            </p>
          </div>
        </div>

        {/* Detailed Table */}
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

        {/* Sign-off Block */}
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
              {employee.lastSubmittedAt
                ? `Diterima pada ${employee.lastSubmittedAt}`
                : 'Menunggu pengiriman laporan'}
            </p>
          </div>
        </div>
      </article>
    </div>
  );
};

interface SettingsViewProps {
  employee: EmployeeProfile;
  onUpdateProfile: (updates: Partial<EmployeeProfile>) => void;
  onResetAll: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  employee,
  onUpdateProfile,
  onResetAll,
}) => {
  const [fullName, setFullName] = useState(employee.fullName);
  const [role, setRole] = useState(employee.role);
  const [division, setDivision] = useState(employee.division);
  const [targetHours, setTargetHours] = useState(employee.dailyTargetMinutes / 60);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const first = fullName.trim().split(' ')[0] || employee.firstName;
    onUpdateProfile({
      fullName: fullName.trim() || employee.fullName,
      firstName: first,
      role: role.trim() || employee.role,
      division: division.trim() || employee.division,
      dailyTargetMinutes: Math.max(60, Math.round(targetHours * 60)),
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  return (
    <div className="max-w-2xl bg-white rounded-[22px] p-6 sm:p-8 border border-[#E6E8EC] shadow-[0_2px_10px_rgba(17,19,24,0.03)]">
      <h2 className="text-base font-semibold text-[#111318]">Pengaturan Profil &amp; Target Kerja</h2>
      <p className="text-xs text-[#6B7280] mt-1">
        Sesuaikan identitas karyawan dan target jam kerja harian untuk penghitungan persentase.
      </p>

      <form onSubmit={handleSave} className="mt-6 space-y-4">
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
              value={role}
              onChange={(e) => setRole(e.target.value)}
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
          <button
            type="button"
            onClick={onResetAll}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#E5E7EB] text-xs font-medium text-[#DC2626] hover:bg-[#FEF2F2]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Pulihkan Data Awal
          </button>

          <div className="flex items-center gap-3">
            {savedNotice && (
              <span className="text-xs font-medium text-[#16A34A] inline-flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Tersimpan
              </span>
            )}
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#1470FF] hover:bg-[#0F5EE0] text-white text-xs font-semibold"
            >
              <Save className="w-3.5 h-3.5" />
              Simpan Perubahan
            </button>
          </div>
        </div>
      </form>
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

        <button
          type="button"
          onClick={props.onOpenAddModal}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#1470FF] hover:bg-[#0F5EE0] text-white text-xs font-semibold"
        >
          <Plus className="w-3.5 h-3.5" />
          Catat Kegiatan Baru
        </button>
      </div>

      <ActivityHistoryCard {...props} />
    </div>
  );
};

interface KpiFullViewProps {
  employee: EmployeeProfile;
  onIncrementGoal: (goalId: string) => void;
  onOpenAddGoalModal: () => void;
}

export const KpiFullView: React.FC<KpiFullViewProps> = ({
  employee,
  onIncrementGoal,
  onOpenAddGoalModal,
}) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <div className="lg:col-span-7">
        <KpiGoalsCard
          goals={employee.goals}
          onIncrementGoal={onIncrementGoal}
          onOpenAddGoalModal={onOpenAddGoalModal}
        />
      </div>
      <div className="lg:col-span-5 bg-white rounded-[22px] p-6 border border-[#E6E8EC] shadow-[0_2px_10px_rgba(17,19,24,0.03)]">
        <h3 className="text-[15px] font-semibold text-[#111318]">
          Ringkasan Penilaian Kompetensi
        </h3>
        <p className="text-xs text-[#6B7280] mt-1">
          Indikator evaluasi berkala berdasarkan log kegiatan dan ketepatan laporan.
        </p>

        <div className="mt-5 space-y-4">
          {[
            { label: 'Ketepatan Penyelesaian Output', pct: 94 },
            { label: 'Kedisiplinan Pencatatan Harian', pct: 91 },
            { label: 'Kolaborasi & Komunikasi Lintas Tim', pct: 89 },
            { label: 'Kualitas Dokumentasi Kerja', pct: 87 },
          ].map((item) => (
            <div key={item.label}>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-medium text-[#374151]">{item.label}</span>
                <span className="font-semibold text-[#111318] font-mono-tabular">{item.pct}%</span>
              </div>
              <div className="h-2 rounded-full bg-[#EDF1F7] overflow-hidden">
                <div
                  style={{ width: `${item.pct}%` }}
                  className="h-full rounded-full bg-[#1470FF]"
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
