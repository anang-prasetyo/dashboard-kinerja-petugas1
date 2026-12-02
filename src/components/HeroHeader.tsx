import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  Bell,
  LayoutGrid,
  ClipboardList,
  Target,
  Users,
  FileBarChart2,
  Settings,
  X,
  CheckCheck,
  ChevronDown,
  Check,
} from 'lucide-react';
import { EmployeeProfile, NavTabId, NotificationItem } from '../types/dashboard';
import { HERO_BACKDROP_PATH } from '../data/mockData';

interface HeroHeaderProps {
  employees: EmployeeProfile[];
  currentEmployee: EmployeeProfile;
  onSelectEmployee: (employeeId: string) => void;
  activeTab: NavTabId;
  onChangeTab: (tab: NavTabId) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  notifications: NotificationItem[];
  onMarkAllRead: () => void;
  onOpenSubmitModal: () => void;
}

const NAV_ITEMS: { id: NavTabId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'ringkasan', label: 'Ringkasan', icon: LayoutGrid },
  { id: 'aktivitas', label: 'Log Aktivitas', icon: ClipboardList },
  { id: 'kpi', label: 'Target & KPI', icon: Target },
  { id: 'tim', label: 'Tim & Rekan', icon: Users },
  { id: 'laporan', label: 'Laporan', icon: FileBarChart2 },
  { id: 'pengaturan', label: 'Pengaturan', icon: Settings },
];

export const HeroHeader: React.FC<HeroHeaderProps> = ({
  employees,
  currentEmployee,
  onSelectEmployee,
  activeTab,
  onChangeTab,
  searchQuery,
  onSearchChange,
  notifications,
  onMarkAllRead,
  onOpenSubmitModal,
}) => {
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && searchQuery.trim() && activeTab === 'ringkasan') {
      const tableEl = document.getElementById('activity-history-section');
      tableEl?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header className="relative bg-[#05070B] text-white overflow-visible no-print">
      {/* Background Art Layer */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <img
          src={HERO_BACKDROP_PATH}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="absolute inset-y-0 right-0 w-full md:w-[68%] h-full object-cover object-center opacity-90"
        />
        {/* Seamless obsidian-to-glass scrim ensuring AA+ contrast for text */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, #05070B 0%, #05070B 34%, rgba(5,7,11,0.86) 54%, rgba(5,7,11,0.28) 82%, rgba(5,7,11,0.5) 100%)',
          }}
        />
        <div
          className="absolute inset-x-0 bottom-0 h-20"
          style={{
            background: 'linear-gradient(to top, rgba(5,7,11,0.88), transparent)',
          }}
        />
      </div>

      {/* Main Header Content */}
      <div className="relative z-10 max-w-[1400px] mx-auto px-5 sm:px-8 pt-5 pb-6">
        {/* Top Utility Row */}
        <div className="flex items-center justify-between gap-4">
          {/* Brand Logo */}
          <button
            type="button"
            onClick={() => onChangeTab('ringkasan')}
            className="flex items-center gap-2.5 text-left group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1470FF] rounded-lg py-1"
          >
            <span className="w-9 h-9 rounded-full bg-[#1470FF] flex items-center justify-center shadow-[0_4px_16px_rgba(20,112,255,0.45)] transition-transform duration-150 group-hover:scale-105">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="w-5 h-5 text-white"
                aria-hidden="true"
              >
                <path
                  d="M4 13.5L10.2 18L20 6"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M4 8.5L8.5 11.8"
                  stroke="rgba(255,255,255,0.72)"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
              </svg>
            </span>
            <span className="text-[17px] font-semibold tracking-tight text-white whitespace-nowrap shrink-0">
              KinerjaKu
            </span>
          </button>

          {/* Right Controls: Search + Notifications + Profile Switcher */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            {/* Search Pill */}
            <div className="relative hidden sm:flex items-center w-[240px] md:w-[300px] lg:w-[330px]">
              <Search className="w-4 h-4 text-white/65 absolute left-3.5 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                onKeyDown={handleSearchKeyDown}
                placeholder="Cari kegiatan, proyek, atau status..."
                aria-label="Cari kegiatan atau proyek"
                className="w-full h-10 pl-10 pr-9 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-xs sm:text-sm text-white placeholder:text-white/55 focus:outline-none focus:bg-white/15 focus:border-[#60A5FA] transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Hapus pencarian"
                  className="absolute right-3 text-white/60 hover:text-white p-0.5"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Notification Bell Dropdown */}
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((prev) => !prev);
                  setProfileOpen(false);
                }}
                aria-label="Buka notifikasi"
                className="relative w-10 h-10 rounded-full bg-white/10 backdrop-blur-md border border-white/15 hover:bg-white/20 flex items-center justify-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA]"
              >
                <Bell className="w-4 h-4 text-white" />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#1470FF] text-[10px] font-semibold text-white flex items-center justify-center tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2.5 w-80 sm:w-96 rounded-2xl bg-white text-[#111318] shadow-xl border border-[#E5E7EB] overflow-hidden z-50">
                  <div className="flex items-center justify-between px-4 py-3 border-b border-[#F1F3F5]">
                    <span className="text-sm font-semibold">Notifikasi Kinerja</span>
                    <button
                      type="button"
                      onClick={onMarkAllRead}
                      className="text-xs font-medium text-[#1470FF] hover:text-[#0F5EE0] flex items-center gap-1"
                    >
                      <CheckCheck className="w-3.5 h-3.5" />
                      Tandai dibaca
                    </button>
                  </div>
                  <div className="divide-y divide-[#F1F3F5] max-h-72 overflow-y-auto">
                    {notifications.map((item) => (
                      <div
                        key={item.id}
                        className={`px-4 py-3 transition-colors ${
                          item.read ? 'bg-white' : 'bg-[#F4F8FF]'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-xs font-semibold text-[#111318]">{item.title}</p>
                          <span className="text-[11px] text-[#6B7280] whitespace-nowrap">
                            {item.timeAgo}
                          </span>
                        </div>
                        <p className="text-xs text-[#4B5563] mt-1 leading-relaxed">{item.detail}</p>
                      </div>
                    ))}
                  </div>
                  <div className="px-4 py-2.5 bg-[#F9FAFB] border-t border-[#F1F3F5] flex justify-between items-center">
                    <span className="text-[11px] text-[#6B7280]">
                      Atasan: {currentEmployee.supervisorName}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setNotifOpen(false);
                        onOpenSubmitModal();
                      }}
                      className="text-xs font-semibold text-[#1470FF] hover:underline"
                    >
                      Kirim Laporan
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Profile / Employee Switcher Dropdown */}
            <div className="relative" ref={profileRef}>
              <button
                type="button"
                onClick={() => {
                  setProfileOpen((prev) => !prev);
                  setNotifOpen(false);
                }}
                aria-label="Pilih profil karyawan"
                className="flex items-center gap-2 pl-1 pr-2.5 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15 hover:bg-white/20 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA]"
              >
                <img
                  src={currentEmployee.avatarUrl}
                  alt={currentEmployee.fullName}
                  referrerPolicy="no-referrer"
                  className="w-8 h-8 rounded-full object-cover bg-[#1E293B]"
                />
                <ChevronDown className="w-3.5 h-3.5 text-white/80 hidden sm:block" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2.5 w-72 rounded-2xl bg-white text-[#111318] shadow-xl border border-[#E5E7EB] overflow-hidden z-50">
                  <div className="px-4 py-3 border-b border-[#F1F3F5]">
                    <p className="text-xs text-[#6B7280]">Ganti Simulasi Karyawan</p>
                    <p className="text-sm font-semibold text-[#111318] mt-0.5">
                      {currentEmployee.fullName}
                    </p>
                  </div>
                  <div className="py-1.5">
                    {employees.map((emp) => {
                      const active = emp.id === currentEmployee.id;
                      return (
                        <button
                          key={emp.id}
                          type="button"
                          onClick={() => {
                            onSelectEmployee(emp.id);
                            setProfileOpen(false);
                          }}
                          className={`w-full px-4 py-2.5 flex items-center gap-3 text-left transition-colors ${
                            active ? 'bg-[#F4F8FF]' : 'hover:bg-[#F9FAFB]'
                          }`}
                        >
                          <img
                            src={emp.avatarUrl}
                            alt={emp.fullName}
                            referrerPolicy="no-referrer"
                            className="w-8 h-8 rounded-full object-cover shrink-0 bg-[#E5E7EB]"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-semibold text-[#111318] truncate">
                              {emp.fullName}
                            </p>
                            <p className="text-[11px] text-[#6B7280] truncate">{emp.role}</p>
                          </div>
                          {active && <Check className="w-4 h-4 text-[#1470FF] shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                  <div className="border-t border-[#F1F3F5] p-2">
                    <button
                      type="button"
                      onClick={() => {
                        onChangeTab('pengaturan');
                        setProfileOpen(false);
                      }}
                      className="w-full px-3 py-2 rounded-xl text-xs font-medium text-[#374151] hover:bg-[#F3F4F6] text-left flex items-center gap-2"
                    >
                      <Settings className="w-3.5 h-3.5" />
                      Pengaturan Profil & Target
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Date & Display Greeting */}
        <div className="mt-7 sm:mt-8 mb-6 sm:mb-7">
          <div className="flex flex-wrap items-center gap-2 text-xs sm:text-[13px] text-white/75 tracking-wide">
            <span>Selasa, 1 Desember 2026</span>
            <span aria-hidden="true">·</span>
            <span>{currentEmployee.role}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular text-white/65">{currentEmployee.nip}</span>
          </div>
          <h1 className="mt-2 text-[28px] sm:text-[38px] font-medium tracking-tight leading-[1.15] text-white">
            Selamat Pagi,{' '}
            <span className="font-display-serif italic font-normal text-white">
              {currentEmployee.firstName}
            </span>
          </h1>
        </div>

        {/* Mobile Search Bar */}
        <div className="relative flex sm:hidden items-center mb-4">
          <Search className="w-4 h-4 text-white/65 absolute left-3.5 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Cari kegiatan, proyek..."
            aria-label="Cari kegiatan"
            className="w-full h-10 pl-10 pr-8 rounded-full bg-white/10 border border-white/15 text-sm text-white placeholder:text-white/55 focus:outline-none focus:border-[#60A5FA]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Hapus pencarian"
              className="absolute right-3 text-white/60 hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Horizontal Navigation Bar matching Reference */}
        <nav
          aria-label="Navigasi utama dashboard"
          className="flex items-center gap-2 sm:gap-5 overflow-x-auto no-scrollbar pb-1"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeTab(item.id)}
                className={`flex items-center gap-2 text-xs sm:text-[13px] font-medium whitespace-nowrap shrink-0 transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA] ${
                  isActive
                    ? 'bg-white text-[#111318] px-4 py-2 rounded-full shadow-sm font-semibold'
                    : 'text-white/75 hover:text-white px-2.5 py-2 rounded-full hover:bg-white/10'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-[#111318]' : 'text-white/75'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
