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
  fillRatio: number; // 0.1 to 1.0
}

export interface NotificationItem {
  id: string;
  title: string;
  detail: string;
  timeAgo: string;
  read: boolean;
  type: 'approval' | 'reminder' | 'target';
}

export interface EmployeeProfile {
  id: string;
  firstName: string;
  fullName: string;
  nip: string;
  role: string;
  division: string;
  supervisorName: string;
  avatarUrl: string;
  dailyTargetMinutes: number;
  achievementRates: Record<PeriodScope, { score: string; points: string; delta: string; caption: string }>;
  totalOutputLabel: string;
  outputDelta: string;
  weeklyChart: ChartColumnPoint[];
  monthlyChart: ChartColumnPoint[];
  heatmapBlocks: { day: string; score: number; level: 1 | 2 | 3 | 4 }[][];
  activities: ActivityEntry[];
  goals: KpiGoal[];
  lastSubmittedAt: string | null;
}

export interface TeamPeerSummary {
  id: string;
  name: string;
  role: string;
  division: string;
  avatarUrl: string;
  todayHours: string;
  completedTasks: number;
  achievementPct: number;
  reportStatus: 'Sudah Lapor' | 'Dalam Proses' | 'Disetujui Atasan';
  highlightTask: string;
}
