import React, { useState, useRef, useEffect } from 'react';
import gsap from 'gsap';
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
  LogOut,
  Shield,
} from 'lucide-react';
import {
  EmployeeProfile,
  NavTabId,
  NotificationItem,
  UserRole,
} from '../types/dashboard';
import { HERO_BACKDROP_PATH, ROLE_META } from '../data/mockData';
import { useGsapScope, animateFadeOut } from '../hooks/useGsapAnimations';

interface HeroHeaderProps {
  brandName: string;
  loggedInUser: EmployeeProfile;
  viewedEmployee: EmployeeProfile;
  manageableEmployees: EmployeeProfile[];
  onSelectViewedEmployee: (employeeId: string) => void;
  activeTab: NavTabId;
  onChangeTab: (tab: NavTabId) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  notifications: NotificationItem[];
  onMarkAllRead: () => void;
  onOpenSubmitModal: () => void;
  onLogout: () => void;
}

export const HeroHeader: React.FC<HeroHeaderProps> = ({
  brandName,
  loggedInUser,
  viewedEmployee,
  manageableEmployees,
  onSelectViewedEmployee,
  activeTab,
  onChangeTab,
  searchQuery,
  onSearchChange,
  notifications,
  onMarkAllRead,
  onOpenSubmitModal,
  onLogout,
}) => {
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const notifPopoverRef = useRef<HTMLDivElement>(null);
  const profilePopoverRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const userRole: UserRole = loggedInUser.userRole;
  const roleInfo = ROLE_META[userRole];
  const isInspectingOther = loggedInUser.id !== viewedEmployee.id;

  useGsapScope(
    headerRef,
    () => {
      const els = headerRef.current?.querySelectorAll('[data-gsap-hero-text]');
      if (els && els.length > 0) {
        gsap.killTweensOf(els);
        gsap.fromTo(
          els,
          { opacity: 0, y: 10 },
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
    [loggedInUser.id, viewedEmployee.id]
  );

  useGsapScope(
    notifPopoverRef,
    () => {
      if (notifOpen && notifPopoverRef.current) {
        gsap.killTweensOf(notifPopoverRef.current);
        gsap.fromTo(
          notifPopoverRef.current,
          { opacity: 0, y: -6, scale: 0.98 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.2,
            ease: 'power2.out',
            clearProps: 'opacity,transform',
          }
        );
      }
    },
    [notifOpen]
  );

  useGsapScope(
    profilePopoverRef,
    () => {
      if (profileOpen && profilePopoverRef.current) {
        gsap.killTweensOf(profilePopoverRef.current);
        gsap.fromTo(
          profilePopoverRef.current,
          { opacity: 0, y: -6, scale: 0.98 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.2,
            ease: 'power2.out',
            clearProps: 'opacity,transform',
          }
        );
      }
    },
    [profileOpen]
  );

  const closeNotif = () => {
    animateFadeOut(notifPopoverRef.current, () => setNotifOpen(false), {
      duration: 0.14,
      y: -4,
    });
  };

  const closeProfile = () => {
    animateFadeOut(profilePopoverRef.current, () => setProfileOpen(false), {
      duration: 0.14,
      y: -4,
    });
  };

  const navItems: {
    id: NavTabId;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] =
    userRole === 'general'
      ? [
          { id: 'ringkasan', label: 'Capaian Bulanan', icon: LayoutGrid },
          { id: 'kpi', label: 'Hasil Performa', icon: Target },
          { id: 'laporan', label: 'Laporan Saya', icon: FileBarChart2 },
        ]
      : [
          { id: 'ringkasan', label: 'Ringkasan', icon: LayoutGrid },
          { id: 'aktivitas', label: 'Log Aktivitas', icon: ClipboardList },
          { id: 'kpi', label: 'Target & KPI', icon: Target },
          {
            id: 'tim',
            label: userRole === 'admin' ? 'Tim & Organisasi' : 'Anggota Tim',
            icon: Users,
          },
          { id: 'laporan', label: 'Laporan', icon: FileBarChart2 },
          {
            id: 'pengaturan',
            label: userRole === 'admin' ? 'Kelola Sistem' : 'Pengaturan',
            icon: Settings,
          },
        ];

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifOpen && notifRef.current && !notifRef.current.contains(e.target as Node)) {
        closeNotif();
      }
      if (profileOpen && profileRef.current && !profileRef.current.contains(e.target as Node)) {
        closeProfile();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [notifOpen, profileOpen]);

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && searchQuery.trim() && activeTab === 'ringkasan') {
      const tableEl = document.getElementById('activity-history-section');
      tableEl?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header ref={headerRef} className="relative bg-[#05070B] text-white overflow-visible no-print">
      {/* Background Art Layer */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <img
          src={HERO_BACKDROP_PATH}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="absolute inset-y-0 right-0 w-full md:w-[68%] h-full object-cover object-center opacity-90"
        />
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
            className="flex items-center gap-2.5 text-left group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA] rounded-lg py-1"
          >
            <span className="w-9 h-9 rounded-full bg-brand-accent flex items-center justify-center shadow-[0_4px_16px_rgba(20,112,255,0.45)] transition-transform duration-150 group-hover:scale-105">
              <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5 text-white" aria-hidden="true">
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
              {brandName}
            </span>
          </button>

          {/* Right Controls: Search + Notifications + Profile Menu */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            {/* Search Pill */}
            <div className="relative hidden sm:flex items-center w-[240px] md:w-[290px] lg:w-[320px]">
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
                  if (notifOpen) {
                    closeNotif();
                  } else {
                    setNotifOpen(true);
                    setProfileOpen(false);
                  }
                }}
                aria-label="Buka notifikasi"
                className="relative w-10 h-10 rounded-full bg-white/10 backdrop-blur-md border border-white/15 hover:bg-white/20 flex items-center justify-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA]"
              >
                <Bell className="w-4 h-4 text-white" />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-brand-accent text-[10px] font-semibold text-white flex items-center justify-center tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div
                  ref={notifPopoverRef}
                  className="absolute right-0 mt-2.5 w-80 sm:w-96 rounded-2xl bg-white text-[#111318] shadow-xl border border-[#E5E7EB] overflow-hidden z-50"
                >
                  <div className="flex items-center justify-between px-4 py-3 border-b border-[#F1F3F5]">
                    <span className="text-sm font-semibold">Notifikasi Kinerja</span>
                    <button
                      type="button"
                      onClick={onMarkAllRead}
                      className="text-xs font-medium text-brand-accent hover:underline flex items-center gap-1"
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
                  {userRole !== 'general' && (
                    <div className="px-4 py-2.5 bg-[#F9FAFB] border-t border-[#F1F3F5] flex justify-between items-center">
                      <span className="text-[11px] text-[#6B7280]">
                        Atasan: {viewedEmployee.supervisorName}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setNotifOpen(false);
                          onOpenSubmitModal();
                        }}
                        className="text-xs font-semibold text-brand-accent hover:underline"
                      >
                        Kirim Laporan
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Profile & Account Switcher Dropdown */}
            <div className="relative" ref={profileRef}>
              <button
                type="button"
                onClick={() => {
                  if (profileOpen) {
                    closeProfile();
                  } else {
                    setProfileOpen(true);
                    setNotifOpen(false);
                  }
                }}
                aria-label="Menu akun pengguna"
                className="flex items-center gap-2 pl-1 pr-2.5 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15 hover:bg-white/20 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA]"
              >
                <img
                  src={loggedInUser.avatarUrl}
                  alt={loggedInUser.fullName}
                  referrerPolicy="no-referrer"
                  className="w-8 h-8 rounded-full object-cover bg-[#1E293B]"
                />
                <span className="hidden md:inline text-xs font-medium text-white/90 whitespace-nowrap">
                  {roleInfo.label}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-white/80 hidden sm:block" />
              </button>

              {profileOpen && (
                <div
                  ref={profilePopoverRef}
                  className="absolute right-0 mt-2.5 w-72 rounded-2xl bg-white text-[#111318] shadow-xl border border-[#E5E7EB] overflow-hidden z-50"
                >
                  <div className="px-4 py-3 border-b border-[#F1F3F5]">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-[#111318] truncate">
                        {loggedInUser.fullName}
                      </p>
                      <span className="text-[11px] font-semibold text-brand-accent">
                        {roleInfo.label}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#6B7280] mt-0.5 truncate">
                      {loggedInUser.email}
                    </p>
                  </div>

                  {/* Admin / Superuser: Manageable Team Selector */}
                  {manageableEmployees.length > 1 && (
                    <div className="py-1.5 border-b border-[#F1F3F5]">
                      <p className="px-4 py-1 text-[11px] font-medium text-[#6B7280]">
                        {userRole === 'admin'
                          ? 'Pantau Data Karyawan (Admin)'
                          : 'Pantau Anggota Tim (Superuser)'}
                      </p>
                      <div className="max-h-52 overflow-y-auto">
                        {manageableEmployees.map((emp) => {
                          const active = emp.id === viewedEmployee.id;
                          return (
                            <button
                              key={emp.id}
                              type="button"
                              onClick={() => {
                                onSelectViewedEmployee(emp.id);
                                setProfileOpen(false);
                              }}
                              className={`w-full px-4 py-2 flex items-center gap-3 text-left transition-colors ${
                                active ? 'bg-[#F4F8FF]' : 'hover:bg-[#F9FAFB]'
                              }`}
                            >
                              <img
                                src={emp.avatarUrl}
                                alt={emp.fullName}
                                referrerPolicy="no-referrer"
                                className="w-7 h-7 rounded-full object-cover shrink-0 bg-[#E5E7EB]"
                              />
                              <div className="min-w-0 flex-1">
                                <p className="text-xs font-semibold text-[#111318] truncate">
                                  {emp.fullName}
                                </p>
                                <p className="text-[11px] text-[#6B7280] truncate">{emp.role}</p>
                              </div>
                              {active && <Check className="w-4 h-4 text-brand-accent shrink-0" />}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div className="p-2 space-y-1">
                    {userRole !== 'general' && (
                      <button
                        type="button"
                        onClick={() => {
                          onChangeTab('pengaturan');
                          setProfileOpen(false);
                        }}
                        className="w-full px-3 py-2 rounded-xl text-xs font-medium text-[#374151] hover:bg-[#F3F4F6] text-left flex items-center gap-2"
                      >
                        <Settings className="w-3.5 h-3.5" />
                        {userRole === 'admin'
                          ? 'Kelola Sistem & Tampilan'
                          : 'Pengaturan Profil'}
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        onLogout();
                      }}
                      className="w-full px-3 py-2 rounded-xl text-xs font-semibold text-[#DC2626] hover:bg-[#FEF2F2] text-left flex items-center gap-2"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Keluar &amp; Ganti Level User
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Date, Role Metadata & Display Greeting */}
        <div className="mt-7 sm:mt-8 mb-6 sm:mb-7">
          <div
            data-gsap-hero-text
            className="flex flex-wrap items-center gap-2 text-xs sm:text-[13px] text-white/75 tracking-wide"
          >
            <span>Rabu, 2 Desember 2026</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 text-white/95 font-medium">
              <Shield className="w-3.5 h-3.5 text-[#93C5FD]" />
              Akses {roleInfo.label}
            </span>
            <span aria-hidden="true">·</span>
            <span>{viewedEmployee.role}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular text-white/65">{viewedEmployee.nip}</span>
          </div>

          <h1
            data-gsap-hero-text
            className="mt-2 text-[28px] sm:text-[38px] font-medium tracking-tight leading-[1.15] text-white"
          >
            {isInspectingOther ? (
              <>
                Meninjau Kinerja,{' '}
                <span className="font-display-serif italic font-normal text-white">
                  {viewedEmployee.firstName}
                </span>
              </>
            ) : (
              <>
                Selamat Pagi,{' '}
                <span className="font-display-serif italic font-normal text-white">
                  {loggedInUser.firstName}
                </span>
              </>
            )}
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

        {/* Horizontal Navigation Bar filtered by UserRole */}
        <nav
          aria-label="Navigasi utama dashboard"
          className="flex items-center gap-2 sm:gap-5 overflow-x-auto no-scrollbar pb-1"
        >
          {navItems.map((item) => {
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
