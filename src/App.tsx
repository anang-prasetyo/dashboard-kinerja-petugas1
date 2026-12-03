import React, { useState, useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import gsap from 'gsap';
import { CheckCircle2, X, Megaphone, ArrowLeft, Info } from 'lucide-react';
import {
  ActivityCategory,
  ActivityEntry,
  ActivityStatus,
  AppAppearanceConfig,
  EmployeeProfile,
  KpiGoal,
  NavTabId,
  NotificationItem,
  PeriodScope,
  ReportApprovalStatus,
  UserRole,
} from './types/dashboard';
import {
  ACCENT_THEMES,
  DEFAULT_APPEARANCE,
  INITIAL_EMPLOYEES,
  INITIAL_NOTIFICATIONS,
  ROLE_META,
} from './data/mockData';
import { LoginPage } from './components/LoginPage';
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
import { RingkasanSkeleton, SubViewSkeleton } from './components/SkeletonLoaders';
import { animateFadeOut, prefersReducedMotion } from './hooks/useGsapAnimations';

const STORAGE_EMPLOYEES_KEY = 'kinerjaku_employees_v2';
const STORAGE_APPEARANCE_KEY = 'kinerjaku_appearance_v1';
const STORAGE_SESSION_KEY = 'kinerjaku_session_uid_v1';

type FooterInfoTopic = 'panduan' | 'privasi' | 'bantuan' | null;

export default function App() {
  const [employees, setEmployees] = useState<EmployeeProfile[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_EMPLOYEES_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as EmployeeProfile[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // fallback to initial dataset
    }
    return INITIAL_EMPLOYEES;
  });

  const [appearance, setAppearance] = useState<AppAppearanceConfig>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_APPEARANCE_KEY);
      if (saved) {
        return { ...DEFAULT_APPEARANCE, ...JSON.parse(saved) };
      }
    } catch {
      // fallback
    }
    return DEFAULT_APPEARANCE;
  });

  const [loggedInUserId, setLoggedInUserId] = useState<string | null>(() => {
    try {
      return sessionStorage.getItem(STORAGE_SESSION_KEY);
    } catch {
      return null;
    }
  });

  const [viewedEmployeeId, setViewedEmployeeId] = useState<string>(employees[0].id);
  const [activeTab, setActiveTab] = useState<NavTabId>('ringkasan');
  const [period, setPeriod] = useState<PeriodScope>('Bulan Ini');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ActivityCategory | 'Semua'>('Semua');
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);

  // Skeleton lazy loading state
  const [isLazyLoading, setIsLazyLoading] = useState<boolean>(Boolean(loggedInUserId));
  const [isSkeletonExiting, setIsSkeletonExiting] = useState<boolean>(false);

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [submitModalOpen, setSubmitModalOpen] = useState(false);
  const [addGoalModalOpen, setAddGoalModalOpen] = useState(false);
  const [selectedActivity, setSelectedActivity] = useState<ActivityEntry | null>(null);
  const [footerModal, setFooterModal] = useState<FooterInfoTopic>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const mainContentRef = useRef<HTMLDivElement>(null);
  const shellRef = useRef<HTMLDivElement>(null);
  const toastRef = useRef<HTMLDivElement>(null);
  const lazyTimerRef = useRef<number | null>(null);

  const triggerLazyLoadSequence = (afterFadeOut?: () => void) => {
    if (lazyTimerRef.current) {
      window.clearTimeout(lazyTimerRef.current);
    }

    const startSkeleton = () => {
      afterFadeOut?.();
      setIsSkeletonExiting(false);
      setIsLazyLoading(true);

      const loadDuration = prefersReducedMotion() ? 100 : 340;
      lazyTimerRef.current = window.setTimeout(() => {
        setIsSkeletonExiting(true);
        const exitDelay = prefersReducedMotion() ? 0 : 180;
        lazyTimerRef.current = window.setTimeout(() => {
          setIsLazyLoading(false);
          setIsSkeletonExiting(false);
        }, exitDelay);
      }, loadDuration);
    };

    if (mainContentRef.current && !isLazyLoading && !prefersReducedMotion()) {
      animateFadeOut(mainContentRef.current, startSkeleton, { duration: 0.15, y: -4 });
    } else {
      startSkeleton();
    }
  };

  // Initial lazy loading sequence if already logged in via sessionStorage
  useEffect(() => {
    if (!loggedInUserId) return;
    triggerLazyLoadSequence();
    return () => {
      if (lazyTimerRef.current) window.clearTimeout(lazyTimerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Ensure mainContentRef always fades in cleanly to opacity 1 when skeleton completes
  useLayoutEffect(() => {
    const el = mainContentRef.current;
    if (!el || isLazyLoading || !loggedInUserId || prefersReducedMotion()) return;
    gsap.killTweensOf(el);
    gsap.fromTo(
      el,
      { opacity: 0, y: 6 },
      {
        opacity: 1,
        y: 0,
        duration: 0.24,
        ease: 'power2.out',
        clearProps: 'opacity,transform',
      }
    );
  }, [isLazyLoading, loggedInUserId, activeTab, viewedEmployeeId]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_EMPLOYEES_KEY, JSON.stringify(employees));
    } catch {
      // ignore storage errors
    }
  }, [employees]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_APPEARANCE_KEY, JSON.stringify(appearance));
    } catch {
      // ignore storage errors
    }
  }, [appearance]);

  useEffect(() => {
    if (!toastMessage || !toastRef.current || prefersReducedMotion()) return;
    gsap.fromTo(
      toastRef.current,
      { opacity: 0, y: 12, scale: 0.96 },
      { opacity: 1, y: 0, scale: 1, duration: 0.24, ease: 'power2.out', clearProps: 'opacity,transform' }
    );
  }, [toastMessage]);

  const loggedInUser = useMemo(
    () => employees.find((e) => e.id === loggedInUserId) ?? null,
    [employees, loggedInUserId]
  );

  const manageableEmployees = useMemo(() => {
    if (!loggedInUser) return [];
    if (loggedInUser.userRole === 'admin') return employees;
    if (loggedInUser.userRole === 'superuser') {
      return [
        loggedInUser,
        ...employees.filter((e) => e.supervisorId === loggedInUser.id),
      ];
    }
    return [loggedInUser];
  }, [employees, loggedInUser]);

  const teamMembers = useMemo(() => {
    if (!loggedInUser) return [];
    if (loggedInUser.userRole === 'admin') {
      return employees.filter((e) => e.id !== loggedInUser.id);
    }
    if (loggedInUser.userRole === 'superuser') {
      return employees.filter((e) => e.supervisorId === loggedInUser.id);
    }
    return [];
  }, [employees, loggedInUser]);

  const viewedEmployee = useMemo(() => {
    if (!loggedInUser) return employees[0];
    if (loggedInUser.userRole === 'general') return loggedInUser;
    return (
      manageableEmployees.find((e) => e.id === viewedEmployeeId) ?? loggedInUser
    );
  }, [loggedInUser, manageableEmployees, viewedEmployeeId, employees]);

  const activeAccent = ACCENT_THEMES[appearance.accentTheme] ?? ACCENT_THEMES.cobalt;
  const rootThemeStyle = {
    '--brand-accent': activeAccent.primary,
    '--brand-accent-hover': activeAccent.hover,
    '--brand-accent-soft': activeAccent.softBg,
  } as React.CSSProperties;

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      if (toastRef.current && !prefersReducedMotion()) {
        gsap.to(toastRef.current, {
          opacity: 0,
          y: 8,
          duration: 0.18,
          ease: 'power2.in',
          onComplete: () => {
            setToastMessage((prev) => (prev === msg ? null : prev));
          },
        });
      } else {
        setToastMessage((prev) => (prev === msg ? null : prev));
      }
    }, 3000);
  };

  const handleLogin = (emp: EmployeeProfile) => {
    setLoggedInUserId(emp.id);
    setViewedEmployeeId(emp.id);
    setActiveTab('ringkasan');
    setPeriod(emp.userRole === 'general' ? 'Bulan Ini' : 'Hari Ini');
    setSearchQuery('');
    setSelectedCategory('Semua');
    try {
      sessionStorage.setItem(STORAGE_SESSION_KEY, emp.id);
    } catch {
      // ignore
    }
    triggerLazyLoadSequence();
    showToast(`Masuk sebagai ${emp.fullName} (${ROLE_META[emp.userRole].label}).`);
  };

  const handleLogout = () => {
    const finishLogout = () => {
      setLoggedInUserId(null);
      setActiveTab('ringkasan');
      setIsLazyLoading(false);
      try {
        sessionStorage.removeItem(STORAGE_SESSION_KEY);
      } catch {
        // ignore
      }
    };

    if (shellRef.current && !prefersReducedMotion()) {
      animateFadeOut(shellRef.current, finishLogout, { duration: 0.22, y: -6 });
    } else {
      finishLogout();
    }
  };

  const handleTabChange = (nextTab: NavTabId) => {
    if (nextTab === activeTab) return;
    triggerLazyLoadSequence(() => setActiveTab(nextTab));
  };

  const handleSelectViewedEmployee = (id: string) => {
    if (id === viewedEmployeeId) return;
    triggerLazyLoadSequence(() => {
      setViewedEmployeeId(id);
      setSelectedCategory('Semua');
      setSearchQuery('');
    });
  };

  if (!loggedInUser) {
    return (
      <div style={rootThemeStyle}>
        <LoginPage
          brandName={appearance.brandName}
          employees={employees}
          onLogin={handleLogin}
        />
      </div>
    );
  }

  const isGeneralUser = loggedInUser.userRole === 'general';
  const isInspectingTeamMember =
    !isGeneralUser && loggedInUser.id !== viewedEmployee.id;

  const updateViewedEmployee = (updater: (emp: EmployeeProfile) => EmployeeProfile) => {
    if (isGeneralUser) return;
    setEmployees((prev) =>
      prev.map((emp) => (emp.id === viewedEmployee.id ? updater(emp) : emp))
    );
  };

  const handleAddActivity = (entry: Omit<ActivityEntry, 'id'>) => {
    if (isGeneralUser) return;
    const newEntry: ActivityEntry = {
      ...entry,
      id: `act-${Date.now()}`,
    };
    updateViewedEmployee((emp) => ({
      ...emp,
      activities: [newEntry, ...emp.activities],
    }));
    showToast('Kegiatan harian baru berhasil dicatat.');
  };

  const handleToggleActivityStatus = (activityId: string, nextStatus: ActivityStatus) => {
    if (isGeneralUser) return;
    updateViewedEmployee((emp) => ({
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
    if (isGeneralUser) return;
    updateViewedEmployee((emp) => ({
      ...emp,
      activities: emp.activities.filter((a) => a.id !== activityId),
    }));
    showToast('Catatan kegiatan dihapus.');
  };

  const handleIncrementGoal = (goalId: string) => {
    if (isGeneralUser) return;
    updateViewedEmployee((emp) => ({
      ...emp,
      goals: emp.goals.map((g) =>
        g.id === goalId ? { ...g, current: Math.min(g.target, g.current + 1) } : g
      ),
    }));
    showToast('Progres target KPI diperbarui.');
  };

  const handleAddGoal = (goal: Omit<KpiGoal, 'id'>) => {
    if (isGeneralUser) return;
    const newGoal: KpiGoal = {
      ...goal,
      id: `goal-${Date.now()}`,
    };
    updateViewedEmployee((emp) => ({
      ...emp,
      goals: [...emp.goals, newGoal],
    }));
    showToast('Target KPI baru berhasil ditambahkan.');
  };

  const handleConfirmSubmitReport = () => {
    if (isGeneralUser) return;
    const nowLabel = '2 Des 2026, 17:45 WIB';
    updateViewedEmployee((emp) => ({
      ...emp,
      lastSubmittedAt: nowLabel,
      approvalStatus: 'Menunggu Persetujuan',
    }));
    showToast(`Laporan dikirim ke ${viewedEmployee.supervisorName}.`);
  };

  const handleUpdateApproval = (
    employeeId: string,
    status: ReportApprovalStatus,
    feedback?: string
  ) => {
    if (isGeneralUser) return;
    setEmployees((prev) =>
      prev.map((emp) =>
        emp.id === employeeId
          ? {
              ...emp,
              approvalStatus: status,
              supervisorFeedback: feedback ?? emp.supervisorFeedback,
            }
          : emp
      )
    );
    showToast(`Status laporan diperbarui menjadi ${status}.`);
  };

  const handleUpdateUserRole = (employeeId: string, role: UserRole) => {
    if (loggedInUser.userRole !== 'admin') return;
    setEmployees((prev) =>
      prev.map((emp) => (emp.id === employeeId ? { ...emp, userRole: role } : emp))
    );
    showToast(`Level akses pengguna diperbarui menjadi ${ROLE_META[role].label}.`);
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
    const rows = viewedEmployee.activities.map((a) => [
      viewedEmployee.fullName,
      viewedEmployee.nip,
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
    link.download = `laporan-kegiatan-${viewedEmployee.firstName.toLowerCase()}-2026-12.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('Rekap laporan CSV berhasil diunduh.');
  };

  const handleResetDemoData = () => {
    setEmployees(INITIAL_EMPLOYEES);
    setAppearance(DEFAULT_APPEARANCE);
    setViewedEmployeeId(loggedInUser.id);
    setSelectedCategory('Semua');
    setSearchQuery('');
    localStorage.removeItem(STORAGE_EMPLOYEES_KEY);
    localStorage.removeItem(STORAGE_APPEARANCE_KEY);
    triggerLazyLoadSequence();
    showToast('Data simulasi dan tampilan telah dipulihkan ke awal.');
  };

  const handleUpdateProfile = (updates: Partial<EmployeeProfile>) => {
    if (isGeneralUser) return;
    updateViewedEmployee((emp) => ({
      ...emp,
      ...updates,
    }));
    showToast('Pengaturan profil berhasil diperbarui.');
  };

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const safeTab: NavTabId =
    isGeneralUser && !['ringkasan', 'kpi', 'laporan'].includes(activeTab)
      ? 'ringkasan'
      : activeTab;

  return (
    <div
      ref={shellRef}
      style={rootThemeStyle}
      className="min-h-screen flex flex-col bg-[#F2F4F7] text-[#111318]"
    >
      <HeroHeader
        brandName={appearance.brandName}
        loggedInUser={loggedInUser}
        viewedEmployee={viewedEmployee}
        manageableEmployees={manageableEmployees}
        onSelectViewedEmployee={handleSelectViewedEmployee}
        activeTab={safeTab}
        onChangeTab={handleTabChange}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        notifications={notifications}
        onMarkAllRead={handleMarkAllRead}
        onOpenSubmitModal={() => setSubmitModalOpen(true)}
        onLogout={handleLogout}
      />

      {/* Main Content Container */}
      <main className="flex-1 max-w-[1400px] w-full mx-auto px-4 sm:px-8 py-6 space-y-5">
        {isLazyLoading ? (
          safeTab === 'ringkasan' ? (
            <RingkasanSkeleton isExiting={isSkeletonExiting} />
          ) : (
            <SubViewSkeleton tab={safeTab} isExiting={isSkeletonExiting} />
          )
        ) : (
          <div ref={mainContentRef} className="space-y-5">
            {/* Announcement Banner (Admin-controlled) */}
            {appearance.showAnnouncement && appearance.announcementText.trim() && (
              <div className="rounded-2xl bg-white border border-[#E5E7EB] px-4 py-3 flex items-center gap-3 text-xs text-[#374151] no-print">
                <span className="w-7 h-7 rounded-lg bg-[#EFF6FF] text-brand-accent flex items-center justify-center shrink-0">
                  <Megaphone className="w-3.5 h-3.5" />
                </span>
                <p className="flex-1 leading-snug">{appearance.announcementText}</p>
              </div>
            )}

            {/* Inspecting Team Member Context Banner */}
            {isInspectingTeamMember && (
              <div className="rounded-2xl bg-[#111318] text-white px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs no-print">
                <div>
                  Sedang meninjau &amp; mengelola data kinerja{' '}
                  <span className="font-semibold">{viewedEmployee.fullName}</span> (
                  {viewedEmployee.role} · {viewedEmployee.approvalStatus})
                </div>
                <button
                  type="button"
                  onClick={() => handleSelectViewedEmployee(loggedInUser.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/15 hover:bg-white/25 text-white font-medium"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Kembali ke Profil Saya
                </button>
              </div>
            )}

            {/* General User Scope Banner */}
            {isGeneralUser && safeTab === 'ringkasan' && (
              <div className="rounded-2xl bg-white border border-[#E5E7EB] px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#4B5563]">
                <div className="flex items-center gap-2">
                  <Info className="w-4 h-4 text-brand-accent shrink-0" />
                  <span>
                    Mode <span className="font-semibold text-[#111318]">User / General</span>:
                    Menampilkan ringkasan capaian bulanan dan hasil performa pribadi Anda (
                    {viewedEmployee.fullName}).
                  </span>
                </div>
                <span className="font-medium text-[#111318]">
                  Status Laporan Bulan Ini: {viewedEmployee.approvalStatus}
                </span>
              </div>
            )}

            {safeTab === 'ringkasan' && (
              <div className="space-y-5">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
                  <div className="lg:col-span-5 flex flex-col gap-5">
                    <AchievementCard
                      employee={viewedEmployee}
                      period={period}
                      onPeriodChange={setPeriod}
                      onOpenAddModal={() => setAddModalOpen(true)}
                      onOpenSubmitModal={() => setSubmitModalOpen(true)}
                      onExportCsv={handleExportCsv}
                      onOpenReportTab={() => handleTabChange('laporan')}
                      onResetDemoData={
                        loggedInUser.userRole === 'admin' ? handleResetDemoData : undefined
                      }
                      readOnly={isGeneralUser}
                      lockedMonthlyOnly={isGeneralUser}
                      showHeatmapMatrix={appearance.widgets.heatmapMatrix}
                    />

                    {appearance.widgets.distributionCard && (
                      <ActivityDistributionCard
                        activities={viewedEmployee.activities}
                        dailyTargetMinutes={viewedEmployee.dailyTargetMinutes}
                        selectedCategory={selectedCategory}
                        onSelectCategory={setSelectedCategory}
                      />
                    )}
                  </div>

                  {appearance.widgets.productivityChart && (
                    <div className="lg:col-span-7">
                      <ProductivityOverviewCard employee={viewedEmployee} />
                    </div>
                  )}
                </div>

                {(appearance.widgets.activityTable || appearance.widgets.kpiGoals) && (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
                    {appearance.widgets.activityTable && (
                      <div
                        className={
                          appearance.widgets.kpiGoals ? 'lg:col-span-8' : 'lg:col-span-12'
                        }
                      >
                        <ActivityHistoryCard
                          activities={viewedEmployee.activities}
                          searchQuery={searchQuery}
                          onSearchChange={setSearchQuery}
                          selectedCategory={selectedCategory}
                          onSelectCategory={setSelectedCategory}
                          onSelectActivity={setSelectedActivity}
                          onToggleStatus={handleToggleActivityStatus}
                          onDeleteActivity={handleDeleteActivity}
                          onOpenAddModal={() => setAddModalOpen(true)}
                          maxRows={5}
                          onViewAll={
                            isGeneralUser ? undefined : () => handleTabChange('aktivitas')
                          }
                          readOnly={isGeneralUser}
                        />
                      </div>
                    )}

                    {appearance.widgets.kpiGoals && (
                      <div
                        className={
                          appearance.widgets.activityTable ? 'lg:col-span-4' : 'lg:col-span-12'
                        }
                      >
                        <KpiGoalsCard
                          goals={viewedEmployee.goals}
                          onIncrementGoal={handleIncrementGoal}
                          onOpenAddGoalModal={() => setAddGoalModalOpen(true)}
                          onViewAllKpi={() => handleTabChange('kpi')}
                          readOnly={isGeneralUser}
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {safeTab === 'aktivitas' && !isGeneralUser && (
              <ActivityLogFullView
                activities={viewedEmployee.activities}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                selectedCategory={selectedCategory}
                onSelectCategory={setSelectedCategory}
                onSelectActivity={setSelectedActivity}
                onToggleStatus={handleToggleActivityStatus}
                onDeleteActivity={handleDeleteActivity}
                onOpenAddModal={() => setAddModalOpen(true)}
                readOnly={isGeneralUser}
              />
            )}

            {safeTab === 'kpi' && (
              <KpiFullView
                employee={viewedEmployee}
                onIncrementGoal={handleIncrementGoal}
                onOpenAddGoalModal={() => setAddGoalModalOpen(true)}
                readOnly={isGeneralUser}
              />
            )}

            {safeTab === 'tim' && !isGeneralUser && (
              <TeamView
                loggedInUser={loggedInUser}
                teamMembers={teamMembers}
                viewedEmployeeId={viewedEmployee.id}
                onInspectEmployee={(id) => {
                  triggerLazyLoadSequence(() => {
                    setViewedEmployeeId(id);
                    setActiveTab('ringkasan');
                  });
                  showToast('Membuka dashboard kinerja anggota tim.');
                }}
                onUpdateApproval={handleUpdateApproval}
              />
            )}

            {safeTab === 'laporan' && (
              <OfficialReportView
                employee={viewedEmployee}
                onExportCsv={handleExportCsv}
                onOpenSubmitModal={() => setSubmitModalOpen(true)}
                readOnly={isGeneralUser}
              />
            )}

            {safeTab === 'pengaturan' && !isGeneralUser && (
              <SettingsView
                loggedInUser={loggedInUser}
                viewedEmployee={viewedEmployee}
                allEmployees={employees}
                appearance={appearance}
                onUpdateAppearance={setAppearance}
                onUpdateUserRole={handleUpdateUserRole}
                onUpdateProfile={handleUpdateProfile}
                onResetAll={handleResetDemoData}
              />
            )}
          </div>
        )}
      </main>

      {/* Public-Ready Clean Footer */}
      <footer className="max-w-[1400px] w-full mx-auto px-5 sm:px-8 py-6 border-t border-[#E5E7EB] mt-4 no-print">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#6B7280]">
          <p>
            © 2026 <span className="font-semibold text-[#111318]">{appearance.brandName}</span> ·
            Portal Laporan Kegiatan &amp; Capaian Harian Karyawan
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
        employee={viewedEmployee}
        onConfirmSubmit={handleConfirmSubmitReport}
      />

      <ActivityDetailModal
        activity={selectedActivity}
        onClose={() => setSelectedActivity(null)}
        onUpdateStatus={handleToggleActivityStatus}
        onDelete={handleDeleteActivity}
        readOnly={isGeneralUser}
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
                  ? 'Panduan Hak Akses & Pelaporan'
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
                ? 'Admin mengelola seluruh fitur dan tampilan portal. Superuser dapat memantau serta menyetujui laporan anggota timnya. User General hanya melihat ringkasan capaian bulanan dan hasil performa miliknya sendiri.'
                : footerModal === 'privasi'
                  ? 'Pada mode pratinjau publik ini, seluruh perubahan aktivitas, tema tampilan, dan hak akses disimpan secara lokal di peramban (localStorage) perangkat Anda.'
                  : 'Jika terdapat ketidaksesuaian target KPI, perubahan divisi, atau kendala persetujuan atasan, silakan hubungi tim People Operations internal.'}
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
          ref={toastRef}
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
