import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { UserRole } from '../../types';
import { ShieldAlert } from 'lucide-react';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, allowedRoles }) => {
  const { isAuthenticated, role, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-3 border-emerald-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-xs font-medium text-slate-500">در حال بارگذاری اطلاعات سامانه کلینیک...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && role && !allowedRoles.includes(role)) {
    const roleTitle = role === 'admin' ? 'مدیر سیستم' : role === 'veterinarian' ? 'دامپزشک' : 'صاحب حیوان';
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center p-8">
        <div className="w-16 h-16 bg-rose-50 text-rose-500 rounded-2xl flex items-center justify-center mb-4">
          <ShieldAlert className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-slate-800 mb-2">دسترسی غیرمجاز (خطای ۴۰۳)</h2>
        <p className="text-sm text-slate-500 max-w-md mb-6 leading-relaxed">
          حساب کاربری شما با نقش <span className="font-semibold text-slate-800">«{roleTitle}»</span>، مجوز دسترسی به این بخش از سامانه را ندارد.
        </p>
        <button
          onClick={() => window.history.back()}
          className="px-5 py-2 text-xs font-semibold text-white bg-slate-800 hover:bg-slate-700 rounded-xl transition-all shadow"
        >
          بازگشت به صفحه قبل
        </button>
      </div>
    );
  }

  return <>{children}</>;
};
