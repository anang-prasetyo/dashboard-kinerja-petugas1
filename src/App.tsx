import React, { useState, useEffect } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import {
  ActivityCategory,
  ActivityEntry,
  ActivityStatus,
  EmployeeProfile,
  KpiGoal,
  NavTabId,
  NotificationItem,
  PeriodScope,
} from './types/dashboard';
import {
  INITIAL_EMPLOYEES,
  INITIAL_NOTIFICATIONS,
  TEAM_PEER_SUMMARIES,
} from './data/mockData';
import { HeroHeader } from './components/HeroHeader';
import { AchievementCard } from './components/AchievementCard';
import { ActivityDistributionCard } from './components/ActivityDistributionCard';
import { ProductivityOverviewCard } from './components/ProductivityOverviewCard';
import { ActivityHistoryCard } from './components/ActivityHistoryCard';
import { KpiGoalsCard } from './components/KpiGoalsCard';
import {
  AddActivityModal,
  AddGoalModal,
  ActivityDetailModal,
  SubmitReportModal,
} from './components/Modals';
import {
  ActivityLogFullView,
  KpiFullView,
  OfficialReportView,
  SettingsView,
  TeamView,
} from './components/SubViews';

const STORAGE_KEY = 'kinerjaku_employees_v1';

type FooterInfoTopic = 'panduan' | 'privasi' | 'bantuan' | null;

export default function App() {
  const [employees, setEmployees] = useState<EmployeeProfile[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as EmployeeProfile[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // fallback to initial dataset
    }
    return INITIAL_EMPLOYEES;
  });

  const [currentEmpId, setCurrentEmpId] = useState<string>(employees[0].id);
  const [activeTab, setActiveTab] = useState<NavTabId>('ringkasan');
  const [period, setPeriod] = useState<PeriodScope>('Hari Ini');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ActivityCategory | 'Semua'>('Semua');
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [submitModalOpen, setSubmitModalOpen] = useState(false);
  const [addGoalModalOpen, setAddGoalModalOpen] = useState(false);
  const [selectedActivity, setSelectedActivity] = useState<ActivityEntry | null>(null);
  const [footerModal, setFooterModal] = useState<FooterInfoTopic>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(employees));
    } catch {
      // ignore storage quota errors
    }
  }, [employees]);

  const currentEmployee =
    employees.find((emp) => emp.id === currentEmpId) ?? employees[0];

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  const updateCurrentEmployee = (updater: (emp: EmployeeProfile) => EmployeeProfile) => {
    setEmployees((prev) =>
      prev.map((emp) => (emp.id === currentEmployee.id ? updater(emp) : emp))
    );
  };

  const handleAddActivity = (entry: Omit<ActivityEntry, 'id'>) => {
    const newEntry: ActivityEntry = {
      ...entry,
      id: `act-${Date.now()}`,
    };
    updateCurrentEmployee((emp) => ({
      ...emp,
      activities: [newEntry, ...emp.activities],
    }));
    showToast('Kegiatan harian baru berhasil dicatat.');
  };

  const handleToggleActivityStatus = (activityId: string, nextStatus: ActivityStatus) => {
    updateCurrentEmployee((emp) => ({
      ...emp,
      activities: emp.activities.map((a) =>
        a.id === activityId ? { ...a, status: nextStatus } : a
      ),
    }));
    if (selectedActivity && selectedActivity.id === activityId) {
      setSelectedActivity({ ...selectedActivity, status: nextStatus });
    }
    showToast(`Status kegiatan diperbarui menjadi ${nextStatus}.`);
  };

  const handleDeleteActivity = (activityId: string) => {
    updateCurrentEmployee((emp) => ({
      ...emp,
      activities: emp.activities.filter((a) => a.id !== activityId),
    }));
    showToast('Catatan kegiatan dihapus.');
  };

  const handleIncrementGoal = (goalId: string) => {
    updateCurrentEmployee((emp) => ({
      ...emp,
      goals: emp.goals.map((g) =>
        g.id === goalId ? { ...g, current: Math.min(g.target, g.current + 1) } : g
      ),
    }));
    showToast('Progres target KPI diperbarui.');
  };

  const handleAddGoal = (goal: Omit<KpiGoal, 'id'>) => {
    const newGoal: KpiGoal = {
      ...goal,
      id: `goal-${Date.now()}`,
    };
    updateCurrentEmployee((emp) => ({
      ...emp,
      goals: [...emp.goals, newGoal],
    }));
    showToast('Target KPI baru berhasil ditambahkan.');
  };

  const handleConfirmSubmitReport = () => {
    const nowLabel = '1 Des 2026, 17:45 WIB';
    updateCurrentEmployee((emp) => ({
      ...emp,
      lastSubmittedAt: nowLabel,
    }));
    showToast(`Laporan harian dikirim ke ${currentEmployee.supervisorName}.`);
  };

  const handleExportCsv = () => {
    const headers = [
      'Nama Karyawan',
      'NIP',
      'Tanggal',
      'Jam Kerja',
      'Judul Kegiatan',
      'Proyek',
      'Kategori',
      'Durasi (Menit)',
      'Output Capaian',
      'Status',
    ];
    const rows = currentEmployee.activities.map((a) => [
      currentEmployee.fullName,
      currentEmployee.nip,
      a.dateLabel,
      a.timeRange,
      `"${a.title.replace(/"/g, '""')}"`,
      `"${a.project.replace(/"/g, '""')}"`,
      a.category,
      String(a.durationMinutes),
      `"${a.outputLabel.replace(/"/g, '""')}"`,
      a.status,
    ]);
    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `laporan-kegiatan-${currentEmployee.firstName.toLowerCase()}-2026-12-01.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('Rekap laporan CSV berhasil diunduh.');
  };

  const handleResetDemoData = () => {
    setEmployees(INITIAL_EMPLOYEES);
    setCurrentEmpId(INITIAL_EMPLOYEES[0].id);
    setSelectedCategory('Semua');
    setSearchQuery('');
    localStorage.removeItem(STORAGE_KEY);
    showToast('Data simulasi karyawan telah dipulihkan ke kondisi awal.');
  };

  const handleUpdateProfile = (updates: Partial<EmployeeProfile>) => {
    updateCurrentEmployee((emp) => ({
      ...emp,
      ...updates,
    }));
    showToast('Pengaturan profil berhasil diperbarui.');
  };

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F2F4F7] text-[#111318]">
      <HeroHeader
        employees={employees}
        currentEmployee={currentEmployee}
        onSelectEmployee={(id) => {
          setCurrentEmpId(id);
          setSelectedCategory('Semua');
          setSearchQuery('');
        }}
        activeTab={activeTab}
        onChangeTab={setActiveTab}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        notifications={notifications}
        onMarkAllRead={handleMarkAllRead}
        onOpenSubmitModal={() => setSubmitModalOpen(true)}
      />

      {/* Main Content Container */}
      <main className="flex-1 max-w-[1400px] w-full mx-auto px-4 sm:px-8 py-6">
        {activeTab === 'ringkasan' && (
          <div className="space-y-5">
            {/* Top Bento Split: Left (Achievement + Distribution) / Right (Productivity Chart) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
              <div className="lg:col-span-5 flex flex-col gap-5">
                <AchievementCard
                  employee={currentEmployee}
                  period={period}
                  onPeriodChange={setPeriod}
                  onOpenAddModal={() => setAddModalOpen(true)}
                  onOpenSubmitModal={() => setSubmitModalOpen(true)}
                  onExportCsv={handleExportCsv}
                  onOpenReportTab={() => setActiveTab('laporan')}
                  onResetDemoData={handleResetDemoData}
                />

                <ActivityDistributionCard
                  activities={currentEmployee.activities}
                  dailyTargetMinutes={currentEmployee.dailyTargetMinutes}
                  selectedCategory={selectedCategory}
                  onSelectCategory={setSelectedCategory}
                />
              </div>

              <div className="lg:col-span-7">
                <ProductivityOverviewCard employee={currentEmployee} />
              </div>
            </div>

            {/* Bottom Bento Split: Left (Activity History Table) / Right (KPI Goals) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
              <div className="lg:col-span-8">
                <ActivityHistoryCard
                  activities={currentEmployee.activities}
                  searchQuery={searchQuery}
                  onSearchChange={setSearchQuery}
                  selectedCategory={selectedCategory}
                  onSelectCategory={setSelectedCategory}
                  onSelectActivity={setSelectedActivity}
                  onToggleStatus={handleToggleActivityStatus}
                  onDeleteActivity={handleDeleteActivity}
                  onOpenAddModal={() => setAddModalOpen(true)}
                  maxRows={5}
                  onViewAll={() => setActiveTab('aktivitas')}
                />
              </div>

              <div className="lg:col-span-4">
                <KpiGoalsCard
                  goals={currentEmployee.goals}
                  onIncrementGoal={handleIncrementGoal}
                  onOpenAddGoalModal={() => setAddGoalModalOpen(true)}
                  onViewAllKpi={() => setActiveTab('kpi')}
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'aktivitas' && (
          <ActivityLogFullView
            activities={currentEmployee.activities}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            onSelectActivity={setSelectedActivity}
            onToggleStatus={handleToggleActivityStatus}
            onDeleteActivity={handleDeleteActivity}
            onOpenAddModal={() => setAddModalOpen(true)}
          />
        )}

        {activeTab === 'kpi' && (
          <KpiFullView
            employee={currentEmployee}
            onIncrementGoal={handleIncrementGoal}
            onOpenAddGoalModal={() => setAddGoalModalOpen(true)}
          />
        )}

        {activeTab === 'tim' && (
          <TeamView
            peers={TEAM_PEER_SUMMARIES}
            currentEmployeeId={currentEmployee.id}
            onSwitchEmployee={(id) => {
              setCurrentEmpId(id);
              setActiveTab('ringkasan');
              showToast('Beralih ke tampilan dashboard rekan kerja.');
            }}
          />
        )}

        {activeTab === 'laporan' && (
          <OfficialReportView
            employee={currentEmployee}
            onExportCsv={handleExportCsv}
            onOpenSubmitModal={() => setSubmitModalOpen(true)}
          />
        )}

        {activeTab === 'pengaturan' && (
          <SettingsView
            employee={currentEmployee}
            onUpdateProfile={handleUpdateProfile}
            onResetAll={handleResetDemoData}
          />
        )}
      </main>

      {/* Public-Ready Clean Footer */}
      <footer className="max-w-[1400px] w-full mx-auto px-5 sm:px-8 py-6 border-t border-[#E5E7EB] mt-4 no-print">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#6B7280]">
          <p>
            © 2026 <span className="font-semibold text-[#111318]">KinerjaKu</span> · Portal Laporan
            Kegiatan &amp; Capaian Harian Karyawan
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => setFooterModal('panduan')}
              className="hover:text-[#111318] transition-colors"
            >
              Panduan Pengisian
            </button>
            <button
              type="button"
              onClick={() => setFooterModal('privasi')}
              className="hover:text-[#111318] transition-colors"
            >
              Kebijakan Privasi
            </button>
            <button
              type="button"
              onClick={() => setFooterModal('bantuan')}
              className="hover:text-[#111318] transition-colors"
            >
              Bantuan HR
            </button>
          </div>
        </div>
      </footer>

      {/* Interactive Modals */}
      <AddActivityModal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        onAdd={handleAddActivity}
      />

      <SubmitReportModal
        open={submitModalOpen}
        onClose={() => setSubmitModalOpen(false)}
        employee={currentEmployee}
        onConfirmSubmit={handleConfirmSubmitReport}
      />

      <ActivityDetailModal
        activity={selectedActivity}
        onClose={() => setSelectedActivity(null)}
        onUpdateStatus={handleToggleActivityStatus}
        onDelete={handleDeleteActivity}
      />

      <AddGoalModal
        open={addGoalModalOpen}
        onClose={() => setAddGoalModalOpen(false)}
        onAddGoal={handleAddGoal}
      />

      {/* Footer Info Modal */}
      {footerModal && (
        <div
          className="fixed inset-0 z-50 bg-[#05070B]/60 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-[22px] w-full max-w-md border border-[#E5E7EB] shadow-2xl p-6">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-semibold text-[#111318]">
                {footerModal === 'panduan'
                  ? 'Panduan Pengisian Laporan Harian'
                  : footerModal === 'privasi'
                    ? 'Kebijakan Privasi & Penyimpanan Lokal'
                    : 'Pusat Bantuan HR & Evaluasi'}
              </h3>
              <button
                type="button"
                onClick={() => setFooterModal(null)}
                className="w-8 h-8 rounded-full hover:bg-[#F3F4F6] flex items-center justify-center text-[#6B7280]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs sm:text-sm text-[#4B5563] leading-relaxed">
              {footerModal === 'panduan'
                ? 'Catat setiap aktivitas kerja harian lengkap dengan proyek, durasi menit, serta hasil output terukur. Gunakan tombol Kirim Laporan sebelum pukul 18:00 WIB agar atasan langsung dapat melakukan verifikasi tepat waktu.'
                : footerModal === 'privasi'
                  ? 'Pada mode pratinjau publik ini, seluruh perubahan aktivitas dan profil karyawan disimpan secara lokal di peramban (localStorage) perangkat Anda tanpa mengirim data pribadi ke server eksternal.'
                  : 'Jika terdapat ketidaksesuaian target KPI, perubahan divisi, atau kendala persetujuan atasan, silakan hubungi tim People Operations internal melalui kanal resmi perusahaan.'}
            </p>
            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setFooterModal(null)}
                className="px-4 py-2 rounded-full bg-[#111318] text-white text-xs font-semibold"
              >
                Mengerti
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Feedback */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-[#111318] text-white text-xs font-medium shadow-xl border border-white/10 no-print"
        >
          <CheckCircle2 className="w-4 h-4 text-[#4ADE80] shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
