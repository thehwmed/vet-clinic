import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  PawPrint,
  CalendarDays,
  FileText,
  Syringe,
  Pill,
  Users,
  UserCheck,
  Stethoscope,
  LogOut,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen = false, onClose }) => {
  const { user, role, logout } = useAuth();

  const getRoleBadge = () => {
    switch (role) {
      case 'admin':
        return <span className="px-2.5 py-0.5 text-xs font-semibold bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 rounded-full">مدیر سیستم</span>;
      case 'veterinarian':
        return <span className="px-2.5 py-0.5 text-xs font-semibold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 rounded-full">دامپزشک</span>;
      case 'pet_owner':
        return <span className="px-2.5 py-0.5 text-xs font-semibold bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 rounded-full">صاحب حیوان</span>;
      default:
        return null;
    }
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 px-4 py-2.5 rounded-xl font-medium text-sm transition-all duration-150 ${
      isActive
        ? 'bg-emerald-600 dark:bg-emerald-500 text-white shadow-md shadow-emerald-500/20 font-semibold'
        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
    }`;

  const handleLinkClick = () => {
    if (onClose) {
      onClose();
    }
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white dark:bg-slate-900 transition-colors duration-200">
      {/* Clinic Logo & Mobile Close Button */}
      <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white shadow-md shadow-emerald-600/30 shrink-0">
            <Stethoscope className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-bold text-slate-800 dark:text-slate-100 text-base leading-tight">کلینیک دامپزشکی</h1>
            <p className="text-xs text-slate-400 dark:text-slate-500">سامانه جامع سلامت حیوانات</p>
          </div>
        </div>

        {/* Close button only visible on mobile drawer */}
        {onClose && (
          <button
            onClick={onClose}
            className="lg:hidden p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg cursor-pointer"
            aria-label="بستن منو"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Nav items */}
      <nav className="flex-1 px-4 py-5 space-y-1.5 overflow-y-auto">
        <NavLink to="/dashboard" className={navLinkClass} onClick={handleLinkClick}>
          <LayoutDashboard className="w-5 h-5 shrink-0" />
          <span>داشبورد و آمار</span>
        </NavLink>

        <NavLink to="/pets" className={navLinkClass} onClick={handleLinkClick}>
          <PawPrint className="w-5 h-5 shrink-0" />
          <span>{role === 'pet_owner' ? 'حیوانات من' : 'پرونده بیماران'}</span>
        </NavLink>

        <NavLink to="/appointments" className={navLinkClass} onClick={handleLinkClick}>
          <CalendarDays className="w-5 h-5 shrink-0" />
          <span>نوبت‌های درمانی</span>
        </NavLink>

        <NavLink to="/medical-records" className={navLinkClass} onClick={handleLinkClick}>
          <FileText className="w-5 h-5 shrink-0" />
          <span>پرونده‌های بالینی (EMR)</span>
        </NavLink>

        <NavLink to="/vaccinations" className={navLinkClass} onClick={handleLinkClick}>
          <Syringe className="w-5 h-5 shrink-0" />
          <span>دفترچه واکسیناسیون</span>
        </NavLink>

        <NavLink to="/prescriptions" className={navLinkClass} onClick={handleLinkClick}>
          <Pill className="w-5 h-5 shrink-0" />
          <span>نسخه‌های دارویی</span>
        </NavLink>

        <NavLink to="/veterinarians" className={navLinkClass} onClick={handleLinkClick}>
          <UserCheck className="w-5 h-5 shrink-0" />
          <span>کادر دامپزشکی</span>
        </NavLink>

        {(role === 'admin' || role === 'veterinarian') && (
          <NavLink to="/pet-owners" className={navLinkClass} onClick={handleLinkClick}>
            <Users className="w-5 h-5 shrink-0" />
            <span>مالکان و مراجعین</span>
          </NavLink>
        )}

        {role === 'admin' && (
          <>
            <NavLink to="/users" className={navLinkClass} onClick={handleLinkClick}>
              <ShieldCheck className="w-5 h-5 shrink-0" />
              <span>مدیریت کاربران</span>
            </NavLink>
            <NavLink to="/settings/ai" className={navLinkClass} onClick={handleLinkClick}>
              <Sparkles className="w-5 h-5 shrink-0 text-amber-500" />
              <span>تنظیمات هوش مصنوعی</span>
            </NavLink>
          </>
        )}
      </nav>

      {/* User info & logout */}
      <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/90">
        <div className="flex items-center justify-between mb-3">
          <div className="flex flex-col truncate pl-2">
            <span className="text-sm font-semibold text-slate-800 dark:text-slate-100 truncate">
              {user?.pet_owner
                ? `${user.pet_owner.first_name} ${user.pet_owner.last_name}`
                : user?.veterinarian
                ? `دکتر ${user.veterinarian.first_name} ${user.veterinarian.last_name}`
                : user?.email}
            </span>
            <span className="text-xs text-slate-400 dark:text-slate-500 truncate dir-ltr text-right">{user?.email}</span>
          </div>
          {getRoleBadge()}
        </div>

        <button
          onClick={() => {
            if (onClose) onClose();
            logout();
          }}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-900/50 rounded-lg transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>خروج از حساب</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* 1. Desktop Fixed Sidebar (visible only on lg and up) */}
      <aside className="hidden lg:flex w-64 bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 flex-col h-screen sticky top-0 select-none shrink-0 z-20 transition-colors duration-200">
        {sidebarContent}
      </aside>

      {/* 2. Mobile Drawer Backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-slate-900/50 dark:bg-slate-950/70 backdrop-blur-xs z-40 lg:hidden transition-opacity duration-200 animate-in fade-in"
          aria-hidden="true"
        />
      )}

      {/* 3. Mobile Slide-Over Drawer */}
      <aside
        className={`fixed inset-y-0 right-0 z-50 w-72 max-w-[85vw] bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 flex flex-col h-full shadow-2xl select-none transform transition-transform duration-250 ease-out lg:hidden ${
          isOpen ? 'translate-x-0' : 'translate-x-full pointer-events-none'
        }`}
      >
        {sidebarContent}
      </aside>
    </>
  );
};
