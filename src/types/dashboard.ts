export type UserRole = 'admin' | 'superuser' | 'general';

export type NavTabId =
  | 'ringkasan'
  | 'aktivitas'
  | 'kpi'
  | 'tim'
  | 'laporan'
  | 'pengaturan';

export type ActivityCategory =
  | 'Pengembangan & Proyek'
  | 'Rapat & Koordinasi'
  | 'Riset & Dokumentasi'
  | 'Administrasi & Review';

export type ActivityStatus = 'Selesai' | 'Proses' | 'Direview';

export type PeriodScope = 'Hari Ini' | 'Minggu Ini' | 'Bulan Ini';

export type ReportApprovalStatus =
  | 'Belum Dikirim'
  | 'Menunggu Persetujuan'
  | 'Disetujui Atasan'
  | 'Perlu Revisi';

export type AccentThemeKey = 'cobalt' | 'indigo' | 'emerald' | 'obsidian';

export interface AppAppearanceConfig {
  brandName: string;
  accentTheme: AccentThemeKey;
  showAnnouncement: boolean;
  announcementText: string;
  compactMode: boolean;
  widgets: {
    heatmapMatrix: boolean;
    distributionCard: boolean;
    productivityChart: boolean;
    activityTable: boolean;
    kpiGoals: boolean;
  };
}

export interface ActivityEntry {
  id: string;
  title: string;
  project: string;
  dateLabel: string;
  timeRange: string;
  category: ActivityCategory;
  durationMinutes: number;
  outputLabel: string;
  status: ActivityStatus;
  notes: string;
  impactScore: number;
  iconKey: 'code' | 'figma' | 'docs' | 'meeting' | 'ops' | 'qa';
}

export interface KpiGoal {
  id: string;
  title: string;
  cadenceLabel: string;
  current: number;
  target: number;
  unit: string;
  iconKey: 'target' | 'layers' | 'file' | 'users';
}

export interface ChartColumnPoint {
  id: string;
  stageLabel: string;
  value: number;
  displayValue: string;
  rangeLabel: string;
  hoursLabel: string;
  fillRatio: number;
}

export interface NotificationItem {
  id: string;
  title: string;
  detail: string;
  timeAgo: string;
  read: boolean;
  type: 'approval' | 'reminder' | 'target';
}

export interface MonthlyPerformanceMetric {
  label: string;
  value: string;
  target: string;
  percentage: number;
}

export interface EmployeeProfile {
  id: string;
  email: string;
  userRole: UserRole;
  firstName: string;
  fullName: string;
  nip: string;
  role: string;
  division: string;
  teamName: string;
  supervisorId: string | null;
  supervisorName: string;
  avatarUrl: string;
  dailyTargetMinutes: number;
  achievementRates: Record<
    PeriodScope,
    { score: string; points: string; delta: string; caption: string }
  >;
  totalOutputLabel: string;
  outputDelta: string;
  weeklyChart: ChartColumnPoint[];
  monthlyChart: ChartColumnPoint[];
  heatmapBlocks: { day: string; score: number; level: 1 | 2 | 3 | 4 }[][];
  activities: ActivityEntry[];
  goals: KpiGoal[];
  monthlyPerformance: MonthlyPerformanceMetric[];
  lastSubmittedAt: string | null;
  approvalStatus: ReportApprovalStatus;
  supervisorFeedback: string | null;
}
