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

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all duration-150 ${
      isActive
        ? 'text-emerald-600 dark:text-emerald-400 font-bold'
        : 'text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 font-medium'
    }`;

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-t border-slate-200/80 dark:border-slate-800/80 px-2 py-1 flex items-center justify-around shadow-lg safe-bottom transition-colors duration-200">
      <NavLink to="/dashboard" className={navLinkClass}>
        <LayoutDashboard className="w-5 h-5" />
        <span className="text-[10px] mt-0.5">داشبورد</span>
      </NavLink>

      <NavLink to="/pets" className={navLinkClass}>
        <PawPrint className="w-5 h-5" />
        <span className="text-[10px] mt-0.5">{role === 'pet_owner' ? 'حیوانات' : 'بیماران'}</span>
      </NavLink>

      <NavLink to="/appointments" className={navLinkClass}>
        <CalendarDays className="w-5 h-5" />
        <span className="text-[10px] mt-0.5">نوبت‌ها</span>
      </NavLink>

      <NavLink to="/medical-records" className={navLinkClass}>
        <FileText className="w-5 h-5" />
        <span className="text-[10px] mt-0.5">پرونده‌ها</span>
      </NavLink>

      <button
        type="button"
        onClick={onOpenMenu}
        className="flex flex-col items-center justify-center py-1 px-2.5 rounded-xl text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-all duration-150 cursor-pointer"
        aria-label="سایر بخش‌ها"
      >
        <Menu className="w-5 h-5" />
        <span className="text-[10px] mt-0.5 font-medium">بیشتر</span>
      </button>
    </nav>
  );
};
