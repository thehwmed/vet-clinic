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
    `relative flex-1 min-h-[44px] flex flex-col items-center justify-center py-1.5 px-0.5 rounded-xl transition-all duration-200 select-none active:scale-95 ${
      isActive
        ? 'bg-white/95 dark:bg-emerald-400/[0.14] text-slate-800 dark:text-emerald-300 font-bold border border-white dark:border-emerald-400/20 shadow-xs'
        : 'text-slate-600 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 font-medium hover:bg-slate-300/30 dark:hover:bg-slate-800/40'
    }`;

  return (
    <aside className="lg:hidden fixed bottom-2.5 inset-x-3 sm:bottom-3 max-w-sm mx-auto z-40 pointer-events-none">
      <nav
        aria-label="ناوبری اصلی همراه"
        className="pointer-events-auto bg-[#ebf3ee]/90 dark:bg-[#08181d]/90 backdrop-blur-xl rounded-2xl p-1 flex items-center justify-between border border-emerald-900/10 dark:border-teal-400/15 shadow-[0_8px_24px_-4px_rgba(6,78,59,0.08)] ring-1 ring-emerald-950/[0.03] dark:ring-white/[0.05] transition-all duration-200"
      >
        <NavLink
          to="/dashboard"
          className={({ isActive }) => getNavLinkClass(isActive)}
        >
          {({ isActive }) => (
            <>
              <LayoutDashboard className={`w-4 h-4 transition-transform duration-200 ${isActive ? 'scale-110 text-emerald-700 dark:text-emerald-300' : ''}`} />
              <span className="text-[11px] mt-0.5 leading-none">داشبورد</span>
              {isActive && (
                <span className="w-1 h-1 rounded-full bg-emerald-600 dark:bg-emerald-400 mt-0.5 shadow-xs" />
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
              <PawPrint className={`w-4 h-4 transition-transform duration-200 ${isActive ? 'scale-110 text-emerald-700 dark:text-emerald-300' : ''}`} />
              <span className="text-[11px] mt-0.5 leading-none">{role === 'pet_owner' ? 'حیوانات' : 'بیماران'}</span>
              {isActive && (
                <span className="w-1 h-1 rounded-full bg-emerald-600 dark:bg-emerald-400 mt-0.5 shadow-xs" />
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
              <CalendarDays className={`w-4 h-4 transition-transform duration-200 ${isActive ? 'scale-110 text-emerald-700 dark:text-emerald-300' : ''}`} />
              <span className="text-[11px] mt-0.5 leading-none">نوبت‌ها</span>
              {isActive && (
                <span className="w-1 h-1 rounded-full bg-emerald-600 dark:bg-emerald-400 mt-0.5 shadow-xs" />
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
              <FileText className={`w-4 h-4 transition-transform duration-200 ${isActive ? 'scale-110 text-emerald-700 dark:text-emerald-300' : ''}`} />
              <span className="text-[11px] mt-0.5 leading-none">پرونده‌ها</span>
              {isActive && (
                <span className="w-1 h-1 rounded-full bg-emerald-600 dark:bg-emerald-400 mt-0.5 shadow-xs" />
              )}
            </>
          )}
        </NavLink>

        <button
          type="button"
          onClick={onOpenMenu}
          className="relative flex-1 min-h-[44px] flex flex-col items-center justify-center py-1.5 px-0.5 rounded-xl text-slate-600 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 font-medium hover:bg-slate-300/30 dark:hover:bg-slate-800/40 transition-all duration-200 select-none active:scale-95 cursor-pointer"
          aria-label="سایر بخش‌های منو"
        >
          <Menu className="w-4 h-4" />
          <span className="text-[11px] mt-0.5 leading-none">بیشتر</span>
        </button>
      </nav>
    </aside>
  );
};
