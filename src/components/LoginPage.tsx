import React, { useState, useRef } from 'react';
import gsap from 'gsap';
import {
  Shield,
  Users,
  UserCheck,
  ArrowRight,
  Lock,
  Mail,
  Eye,
  EyeOff,
} from 'lucide-react';
import { EmployeeProfile, UserRole } from '../types/dashboard';
import { HERO_BACKDROP_PATH, ROLE_META } from '../data/mockData';
import { useGsapScope, animateFadeOut } from '../hooks/useGsapAnimations';

interface LoginPageProps {
  brandName: string;
  employees: EmployeeProfile[];
  onLogin: (employee: EmployeeProfile) => void;
}

const ROLE_ICONS: Record<UserRole, React.ComponentType<{ className?: string }>> = {
  admin: Shield,
  superuser: Users,
  general: UserCheck,
};

export const LoginPage: React.FC<LoginPageProps> = ({
  brandName,
  employees,
  onLogin,
}) => {
  const [email, setEmail] = useState('raka.staff@kinerjaku.id');
  const [password, setPassword] = useState('••••••••••');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isLeaving, setIsLeaving] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useGsapScope(
    containerRef,
    () => {
      const items = containerRef.current?.querySelectorAll('[data-gsap-login-item]');
      if (items && items.length > 0) {
        gsap.killTweensOf(items);
        gsap.fromTo(
          items,
          { opacity: 0, y: 12 },
          {
            opacity: 1,
            y: 0,
            duration: 0.36,
            stagger: 0.045,
            ease: 'power2.out',
            clearProps: 'opacity,transform',
          }
        );
      }
    },
    []
  );

  const triggerLogin = (emp: EmployeeProfile) => {
    if (isLeaving) return;
    setIsLeaving(true);
    animateFadeOut(
      containerRef.current?.querySelector('[data-gsap-login-card]') ?? containerRef.current,
      () => onLogin(emp),
      { duration: 0.2, y: -6 }
    );
  };

  const adminUser = employees.find((e) => e.userRole === 'admin') ?? employees[0];
  const superUser = employees.find((e) => e.userRole === 'superuser') ?? employees[1];
  const generalUser = employees.find((e) => e.userRole === 'general') ?? employees[2];

  const shortcutAccounts: { role: UserRole; user: EmployeeProfile; accentClass: string }[] = [
    {
      role: 'admin',
      user: adminUser,
      accentClass: 'border-[#1470FF]/30 hover:border-[#1470FF] hover:bg-[#F4F8FF]',
    },
    {
      role: 'superuser',
      user: superUser,
      accentClass: 'border-[#7C3AED]/25 hover:border-[#7C3AED] hover:bg-[#FAF5FF]',
    },
    {
      role: 'general',
      user: generalUser,
      accentClass: 'border-[#059669]/25 hover:border-[#059669] hover:bg-[#ECFDF5]',
    },
  ];

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = email.trim().toLowerCase();
    const matched = employees.find((emp) => emp.email.toLowerCase() === cleaned);
    if (!matched) {
      setErrorMsg(
        'Email tidak terdaftar. Gunakan salah satu email akun atau klik tombol pintasan level user di bawah.'
      );
      return;
    }
    if (!password.trim()) {
      setErrorMsg('Kata sandi wajib diisi.');
      return;
    }
    setErrorMsg(null);
    triggerLogin(matched);
  };

  return (
    <div
      ref={containerRef}
      className="min-h-screen bg-[#F2F4F7] flex items-center justify-center p-4 sm:p-8"
    >
      <div
        data-gsap-login-card
        className="w-full max-w-[1120px] bg-white rounded-[28px] border border-[#E5E7EB] shadow-[0_20px_60px_rgba(17,19,24,0.08)] overflow-hidden grid grid-cols-1 lg:grid-cols-12"
      >
        {/* Left Obsidian Visual & Role Architecture Panel */}
        <div className="lg:col-span-5 relative bg-[#05070B] text-white p-7 sm:p-10 flex flex-col justify-between overflow-hidden">
          <img
            src={HERO_BACKDROP_PATH}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover object-right opacity-85 pointer-events-none"
          />
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'linear-gradient(160deg, rgba(5,7,11,0.94) 15%, rgba(5,7,11,0.72) 55%, rgba(5,7,11,0.88) 100%)',
            }}
          />

          <div className="relative z-10">
            <div data-gsap-login-item className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-full bg-brand-accent flex items-center justify-center shadow-[0_4px_16px_rgba(20,112,255,0.45)]">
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
              <span className="text-lg font-semibold tracking-tight">{brandName}</span>
            </div>

            <h1
              data-gsap-login-item
              className="mt-8 text-2xl sm:text-[30px] font-medium leading-[1.2] tracking-tight text-balance"
            >
              Portal Laporan Kegiatan &amp;{' '}
              <span className="font-display-serif italic font-normal">Capaian Karyawan</span>
            </h1>
            <p data-gsap-login-item className="mt-3 text-xs sm:text-sm text-white/75 leading-relaxed">
              Sistem pemantauan produktivitas terstruktur dengan pemisahan hak akses tiga tingkat
              untuk tata kelola kinerja perusahaan.
            </p>
          </div>

          {/* 3-Tier Access Summary */}
          <div className="relative z-10 mt-8 pt-6 border-t border-white/15 space-y-3.5">
            <p data-gsap-login-item className="text-xs font-semibold text-white/90">
              Matriks Hak Akses Pengguna
            </p>
            {(['admin', 'superuser', 'general'] as UserRole[]).map((roleKey) => {
              const IconComp = ROLE_ICONS[roleKey];
              const meta = ROLE_META[roleKey];
              return (
                <div data-gsap-login-item key={roleKey} className="flex items-start gap-3">
                  <span className="w-7 h-7 rounded-lg bg-white/10 border border-white/15 flex items-center justify-center shrink-0 mt-0.5">
                    <IconComp className="w-3.5 h-3.5 text-[#93C5FD]" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-white">
                      {meta.label}{' '}
                      <span className="font-normal text-white/60">· {meta.badgeText}</span>
                    </p>
                    <p className="text-[11px] text-white/70 leading-snug mt-0.5">
                      {meta.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Login Form & Role Shortcut Panel */}
        <div className="lg:col-span-7 p-7 sm:p-10 flex flex-col justify-center">
          <div data-gsap-login-item>
            <h2 className="text-xl sm:text-2xl font-semibold text-[#111318]">
              Masuk ke Ruang Kerja
            </h2>
            <p className="text-xs sm:text-sm text-[#6B7280] mt-1">
              Masukkan kredensial akun Anda atau gunakan tombol pintasan level user untuk pratinjau cepat.
            </p>
          </div>

          {/* Quick-Login Shortcut Buttons */}
          <div className="mt-6">
            <p data-gsap-login-item className="text-xs font-semibold text-[#374151] mb-2.5">
              Pintasan Masuk Cepat Berdasarkan Level User
            </p>
            <div className="grid grid-cols-1 gap-2.5">
              {shortcutAccounts.map(({ role, user, accentClass }) => {
                const IconComp = ROLE_ICONS[role];
                const meta = ROLE_META[role];
                return (
                  <button
                    data-gsap-login-item
                    key={role}
                    type="button"
                    disabled={isLeaving}
                    onClick={() => triggerLogin(user)}
                    className={`w-full p-3 rounded-2xl border bg-white text-left flex items-center gap-3.5 transition-colors duration-150 group ${accentClass}`}
                  >
                    <img
                      src={user.avatarUrl}
                      alt={user.fullName}
                      referrerPolicy="no-referrer"
                      className="w-10 h-10 rounded-full object-cover bg-[#E5E7EB] shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs sm:text-[13px] font-semibold text-[#111318]">
                          Masuk sebagai {meta.label}
                        </span>
                        <span className="text-[11px] text-[#6B7280] truncate">
                          ({user.fullName})
                        </span>
                      </div>
                      <p className="text-[11px] text-[#4B5563] mt-0.5 line-clamp-1">
                        {meta.description}
                      </p>
                    </div>
                    <span className="w-8 h-8 rounded-full bg-[#F7F8FA] group-hover:bg-white border border-[#E5E7EB] flex items-center justify-center text-[#4B5563] group-hover:text-[#111318] shrink-0">
                      <IconComp className="w-3.5 h-3.5" />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div data-gsap-login-item className="relative my-6 flex items-center">
            <div className="flex-1 border-t border-[#E5E7EB]" />
            <span className="px-3 text-[11px] font-medium text-[#6B7280]">
              atau masuk dengan email perusahaan
            </span>
            <div className="flex-1 border-t border-[#E5E7EB]" />
          </div>

          <form data-gsap-login-item onSubmit={handleManualSubmit} className="space-y-4">
            {errorMsg && (
              <div className="rounded-xl bg-[#FEF2F2] border border-[#FECACA] px-3.5 py-2.5 text-xs text-[#DC2626]">
                {errorMsg}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#374151] mb-1.5">
                  Email Karyawan
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#9CA3AF] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@kinerjaku.id"
                    className="w-full h-10 pl-10 pr-3.5 rounded-xl border border-[#D1D5DB] text-xs sm:text-sm focus:outline-none focus:border-[#1470FF]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#374151] mb-1.5">
                  Kata Sandi
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#9CA3AF] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full h-10 pl-10 pr-10 rounded-xl border border-[#D1D5DB] text-xs sm:text-sm focus:outline-none focus:border-[#1470FF]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label="Tampilkan kata sandi"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9CA3AF] hover:text-[#4B5563]"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <p className="text-[11px] text-[#6B7280] font-mono-tabular">
                Akun demo: nadia.admin · budi.lead · raka.staff (@kinerjaku.id)
              </p>
              <button
                type="submit"
                disabled={isLeaving}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-brand-accent text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                <span>Masuk</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
