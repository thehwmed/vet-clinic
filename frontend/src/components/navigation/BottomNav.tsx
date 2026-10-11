import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  PawPrint,
  CalendarDays,
  FileText,
  Menu,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

interface BottomNavProps {
  onOpenMenu: () => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ onOpenMenu }) => {
  const { role } = useAuth();

  const getNavLinkClass = (isActive: boolean) =>
    `relative flex-1 flex flex-col items-center justify-center py-2 px-1 rounded-xl sm:rounded-2xl transition-all duration-200 select-none active:scale-95 ${
      isActive
        ? 'bg-emerald-600/[0.08] dark:bg-emerald-400/[0.12] text-emerald-800 dark:text-emerald-300 font-semibold border border-emerald-600/15 dark:border-emerald-400/20 shadow-[0_2px_8px_-2px_rgba(5,150,105,0.12)]'
        : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 font-medium hover:bg-slate-100/50 dark:hover:bg-slate-800/40'
    }`;

  return (
    <aside className="lg:hidden fixed bottom-3 inset-x-3 sm:bottom-4 sm:inset-x-6 max-w-md mx-auto z-40 pointer-events-none">
      <nav
        aria-label="ناوبری اصلی همراه"
        className="pointer-events-auto bg-white/80 dark:bg-slate-900/85 backdrop-blur-2xl rounded-2xl sm:rounded-3xl p-1.5 flex items-center justify-between border border-white/90 dark:border-white/10 shadow-[0_12px_32px_-4px_rgba(15,23,42,0.08),0_4px_12px_-2px_rgba(15,23,42,0.03)] dark:shadow-[0_12px_36px_-4px_rgba(0,0,0,0.5)] ring-1 ring-slate-900/[0.03] dark:ring-white/[0.05] transition-all duration-200"
      >
        <NavLink
          to="/dashboard"
          className={({ isActive }) => getNavLinkClass(isActive)}
        >
          {({ isActive }) => (
            <>
              <LayoutDashboard className={`w-4 h-4 transition-transform duration-200 ${isActive ? 'scale-110' : ''}`} />
              <span className="text-[10px] sm:text-[11px] mt-1 leading-none">داشبورد</span>
              {isActive && (
                <span className="w-1 h-1 rounded-full bg-emerald-700 dark:bg-emerald-400 mt-1 shadow-sm" />
              )}
            </>
          )}
        </NavLink>

        <NavLink
          to="/pets"
          className={({ isActive }) => getNavLinkClass(isActive)}
        >
          {({ isActive }) => (
            <>
              <PawPrint className={`w-4 h-4 transition-transform duration-200 ${isActive ? 'scale-110' : ''}`} />
              <span className="text-[10px] sm:text-[11px] mt-1 leading-none">{role === 'pet_owner' ? 'حیوانات' : 'بیماران'}</span>
              {isActive && (
                <span className="w-1 h-1 rounded-full bg-emerald-700 dark:bg-emerald-400 mt-1 shadow-sm" />
              )}
            </>
          )}
        </NavLink>

        <NavLink
          to="/appointments"
          className={({ isActive }) => getNavLinkClass(isActive)}
        >
          {({ isActive }) => (
            <>
              <CalendarDays className={`w-4 h-4 transition-transform duration-200 ${isActive ? 'scale-110' : ''}`} />
              <span className="text-[10px] sm:text-[11px] mt-1 leading-none">نوبت‌ها</span>
              {isActive && (
                <span className="w-1 h-1 rounded-full bg-emerald-700 dark:bg-emerald-400 mt-1 shadow-sm" />
              )}
            </>
          )}
        </NavLink>

        <NavLink
          to="/medical-records"
          className={({ isActive }) => getNavLinkClass(isActive)}
        >
          {({ isActive }) => (
            <>
              <FileText className={`w-4 h-4 transition-transform duration-200 ${isActive ? 'scale-110' : ''}`} />
              <span className="text-[10px] sm:text-[11px] mt-1 leading-none">پرونده‌ها</span>
              {isActive && (
                <span className="w-1 h-1 rounded-full bg-emerald-700 dark:bg-emerald-400 mt-1 shadow-sm" />
              )}
            </>
          )}
        </NavLink>

        <button
          type="button"
          onClick={onOpenMenu}
          className="relative flex-1 flex flex-col items-center justify-center py-2 px-1 rounded-xl sm:rounded-2xl text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 font-medium hover:bg-slate-100/50 dark:hover:bg-slate-800/40 transition-all duration-200 select-none active:scale-95 cursor-pointer"
          aria-label="سایر بخش‌های منو"
        >
          <Menu className="w-4 h-4" />
          <span className="text-[10px] sm:text-[11px] mt-1 leading-none">بیشتر</span>
        </button>
      </nav>
    </aside>
  );
};
