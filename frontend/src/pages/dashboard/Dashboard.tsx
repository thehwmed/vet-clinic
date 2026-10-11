import React, { useEffect, useState } from 'react';
import { clinicService } from '../../services/clinic.service';
import { DashboardResponse } from '../../types';
import { useAuth } from '../../hooks/useAuth';
import {
  Users,
  Stethoscope,
  PawPrint,
  Calendar,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Plus,
  Sparkles,
  ChevronLeft,
  Syringe,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatShamsi, toPersianDigits } from '../../utils/date';
import { AIAssistantModal } from '../../components/ai/AIAssistantModal';
import { StatBoxSkeleton } from '../../components/common/SkeletonLoader';

export const Dashboard: React.FC = () => {
  const { role } = useAuth();
  const [data, setData] = useState<DashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAIModalOpen, setIsAIModalOpen] = useState(false);

  const fetchStats = async () => {
    try {
      const res = await clinicService.getDashboardStats();
      setData(res);
    } catch (err) {
      console.error('Failed to load dashboard stats', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-amber-100 text-amber-800">در انتظار بررسی</span>;
      case 'confirmed':
        return <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-sky-100 text-sky-800">تأیید شده</span>;
      case 'completed':
        return <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-emerald-100 text-emerald-800">انجام شده</span>;
      case 'cancelled':
        return <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-rose-100 text-rose-800">لغو شده</span>;
      default:
        return <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-slate-100 text-slate-700">{status}</span>;
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-in fade-in duration-200">
        <div className="h-8 w-44 bg-slate-200/80 dark:bg-slate-800 rounded-xl animate-pulse" />
        <StatBoxSkeleton count={5} />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs h-64 animate-pulse" />
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs h-64 animate-pulse" />
        </div>
      </div>
    );
  }

  // -------------------- 1. Admin Dashboard --------------------
  if (role === 'admin' && data?.admin_stats) {
    const stats = data.admin_stats;
    return (
      <div className="space-y-5 sm:space-y-6 lg:space-y-7 animate-in fade-in duration-200">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-800 dark:text-slate-100">نمای اجرایی و آمار کلینیک</h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">مدیریت سامانه و شاخص‌های کلیدی عملکرد در یک نگاه</p>
          </div>
          <button
            type="button"
            onClick={() => setIsAIModalOpen(true)}
            className="neu-btn-primary px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer self-start sm:self-auto shrink-0"
          >
            <Sparkles className="w-4 h-4 animate-pulse" />
            <span>دستیار هوشمند بالینی</span>
          </button>
        </div>

        {/* 5 Counter Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
          <div className="neu-flat p-3.5 sm:p-4 rounded-2xl flex items-center gap-3 transition-transform hover:-translate-y-0.5">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl neu-icon-box text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
              <Users className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] sm:text-xs font-bold text-slate-400 dark:text-slate-500 truncate">کل کاربران</p>
              <h3 className="text-lg sm:text-xl font-bold text-slate-800 dark:text-slate-100 mt-0.5">{toPersianDigits(stats.total_users)}</h3>
            </div>
          </div>

          <div className="neu-flat p-3.5 sm:p-4 rounded-2xl flex items-center gap-3 transition-transform hover:-translate-y-0.5">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl neu-icon-box text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
              <Stethoscope className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] sm:text-xs font-bold text-slate-400 dark:text-slate-500 truncate">دامپزشکان</p>
              <h3 className="text-lg sm:text-xl font-bold text-slate-800 dark:text-slate-100 mt-0.5">{toPersianDigits(stats.total_veterinarians)}</h3>
            </div>
          </div>

          <div className="neu-flat p-3.5 sm:p-4 rounded-2xl flex items-center gap-3 transition-transform hover:-translate-y-0.5">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl neu-icon-box text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
              <Users className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] sm:text-xs font-bold text-slate-400 dark:text-slate-500 truncate">صاحبان حیوانات</p>
              <h3 className="text-lg sm:text-xl font-bold text-slate-800 dark:text-slate-100 mt-0.5">{toPersianDigits(stats.total_pet_owners)}</h3>
            </div>
          </div>

          <div className="neu-flat p-3.5 sm:p-4 rounded-2xl flex items-center gap-3 transition-transform hover:-translate-y-0.5">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl neu-icon-box text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <PawPrint className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] sm:text-xs font-bold text-slate-400 dark:text-slate-500 truncate">حیوانات ثبت‌شده</p>
              <h3 className="text-lg sm:text-xl font-bold text-slate-800 dark:text-slate-100 mt-0.5">{toPersianDigits(stats.total_pets)}</h3>
            </div>
          </div>

          <div className="neu-flat p-3.5 sm:p-4 rounded-2xl flex items-center gap-3 col-span-2 sm:col-span-1 transition-transform hover:-translate-y-0.5">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl neu-icon-box text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">
              <Calendar className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] sm:text-xs font-bold text-slate-400 dark:text-slate-500 truncate">کل نوبت‌ها</p>
              <h3 className="text-lg sm:text-xl font-bold text-slate-800 dark:text-slate-100 mt-0.5">{toPersianDigits(stats.total_appointments)}</h3>
            </div>
          </div>
        </div>

        {/* 12-Column Cohesive Split Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
          {/* Column Left (5 cols): Status Distribution & Quick Shortcuts */}
          <div className="lg:col-span-5 flex flex-col gap-5 sm:gap-6">
            {/* Status Distribution */}
            <div className="neu-flat p-4 sm:p-5 rounded-3xl transition-colors">
              <div className="flex items-center gap-2 mb-3.5">
                <Calendar className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <h2 className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100">تفکیک وضعیت نوبت‌های درمانی</h2>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3.5 rounded-2xl bg-amber-500/5 dark:bg-amber-500/10 border border-amber-500/20 transition-all hover:bg-amber-500/10">
                  <span className="text-[11px] font-bold text-amber-700 dark:text-amber-400">در انتظار بررسی</span>
                  <p className="text-xl sm:text-2xl font-bold text-amber-800 dark:text-amber-300 mt-1">{toPersianDigits(stats.appointments_by_status?.pending || 0)}</p>
                </div>
                <div className="p-3.5 rounded-2xl bg-sky-500/5 dark:bg-sky-500/10 border border-sky-500/20 transition-all hover:bg-sky-500/10">
                  <span className="text-[11px] font-bold text-sky-700 dark:text-sky-400">تأیید شده</span>
                  <p className="text-xl sm:text-2xl font-bold text-sky-800 dark:text-sky-300 mt-1">{toPersianDigits(stats.appointments_by_status?.confirmed || 0)}</p>
                </div>
                <div className="p-3.5 rounded-2xl bg-emerald-500/5 dark:bg-emerald-500/10 border border-emerald-500/20 transition-all hover:bg-emerald-500/10">
                  <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400">انجام شده</span>
                  <p className="text-xl sm:text-2xl font-bold text-emerald-800 dark:text-emerald-300 mt-1">{toPersianDigits(stats.appointments_by_status?.completed || 0)}</p>
                </div>
                <div className="p-3.5 rounded-2xl bg-rose-500/5 dark:bg-rose-500/10 border border-rose-500/20 transition-all hover:bg-rose-500/10">
                  <span className="text-[11px] font-bold text-rose-700 dark:text-rose-400">لغو شده</span>
                  <p className="text-xl sm:text-2xl font-bold text-rose-800 dark:text-rose-300 mt-1">{toPersianDigits(stats.appointments_by_status?.cancelled || 0)}</p>
                </div>
              </div>
            </div>

            {/* Quick Management Shortcuts */}
            <div className="neu-flat p-4 sm:p-5 rounded-3xl transition-colors">
              <h2 className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100 mb-3">دسترسی سریع بخش‌های مدیریتی</h2>
              <div className="grid grid-cols-2 gap-2.5">
                <Link
                  to="/users"
                  className="p-3 rounded-2xl neu-flat-sm flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-200 hover:text-emerald-600 transition-colors"
                >
                  <span className="truncate">کاربران سامانه</span>
                  <ChevronLeft className="w-4 h-4 shrink-0 text-slate-400" />
                </Link>
                <Link
                  to="/veterinarians"
                  className="p-3 rounded-2xl neu-flat-sm flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-200 hover:text-emerald-600 transition-colors"
                >
                  <span className="truncate">دامپزشکان</span>
                  <ChevronLeft className="w-4 h-4 shrink-0 text-slate-400" />
                </Link>
                <Link
                  to="/pet-owners"
                  className="p-3 rounded-2xl neu-flat-sm flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-200 hover:text-emerald-600 transition-colors"
                >
                  <span className="truncate">مالکان مراجعین</span>
                  <ChevronLeft className="w-4 h-4 shrink-0 text-slate-400" />
                </Link>
                <Link
                  to="/settings"
                  className="p-3 rounded-2xl neu-flat-sm flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-200 hover:text-emerald-600 transition-colors"
                >
                  <span className="truncate">تنظیمات هوش ابری</span>
                  <ChevronLeft className="w-4 h-4 shrink-0 text-slate-400" />
                </Link>
              </div>
            </div>
          </div>

          {/* Column Right (7 cols): Recent Appointments */}
          <div className="lg:col-span-7">
            <div className="neu-flat p-4 sm:p-5 lg:p-6 rounded-3xl transition-colors h-full flex flex-col">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <h2 className="text-xs sm:text-sm lg:text-base font-bold text-slate-800 dark:text-slate-100">آخرین نوبت‌های درمانی ثبت‌شده</h2>
                </div>
                <Link to="/appointments" className="neu-btn px-3 py-1.5 rounded-xl text-xs font-bold text-emerald-700 dark:text-emerald-400">
                  مشاهده همه نوبت‌ها
                </Link>
              </div>

              <div className="space-y-2.5 flex-1">
                {stats.recent_appointments.length === 0 ? (
                  <p className="text-xs text-slate-400 dark:text-slate-500 py-8 text-center">نوبتی اخیراً ثبت نشده است.</p>
                ) : (
                  stats.recent_appointments.map((a) => (
                    <div key={a.id} className="p-3 sm:p-3.5 neu-flat-sm rounded-2xl flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-8 h-8 rounded-xl neu-icon-box text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold text-xs shrink-0">
                          #{toPersianDigits(a.id)}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100 truncate">{a.reason}</p>
                          <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5 truncate">
                            {formatShamsi(a.appointment_date, 'long')}، ساعت {toPersianDigits(a.appointment_time)}
                          </p>
                        </div>
                      </div>
                      <div className="shrink-0">
                        {getStatusBadge(a.status)}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>

        <AIAssistantModal
          isOpen={isAIModalOpen}
          onClose={() => setIsAIModalOpen(false)}
        />
      </div>
    );
  }

  // -------------------- 2. Veterinarian Dashboard --------------------
  if (role === 'veterinarian' && data?.vet_stats) {
    const stats = data.vet_stats;
    return (
      <div className="space-y-5 sm:space-y-6 lg:space-y-7 animate-in fade-in duration-200">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-800 dark:text-slate-100">خوش آمدید، دکتر {stats.veterinarian_name}</h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">برنامه نوبت‌های بالینی و صف ویزیت بیماران امروز</p>
          </div>
          <button
            type="button"
            onClick={() => setIsAIModalOpen(true)}
            className="neu-btn-primary px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer self-start sm:self-auto shrink-0"
          >
            <Sparkles className="w-4 h-4 animate-pulse" />
            <span>دستیار هوشمند بالینی</span>
          </button>
        </div>

        {/* AI Clinical Assistant Quick Banner */}
        <div className="neu-flat rounded-3xl p-4 sm:p-5 lg:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-indigo-500/20">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl neu-icon-box text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5 sm:w-6 sm:h-6 animate-pulse" />
            </div>
            <div>
              <h3 className="font-bold text-xs sm:text-sm lg:text-base text-slate-800 dark:text-slate-100">دستیار هوشمند بالینی و استنتاج تشخیصی</h3>
              <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                تحلیل بالینی علائم، تریاژ بیماران، استخراج تشخیص‌های افتراقی و پیشنهاد آزمایش‌های پاراکلینیکی به صورت کاملاً آفلاین
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsAIModalOpen(true)}
            className="neu-btn px-4 py-2.5 rounded-xl text-indigo-700 dark:text-indigo-300 font-bold text-xs shrink-0 flex items-center justify-center gap-2 cursor-pointer self-start sm:self-auto"
          >
            <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <span>مشاوره و تحلیل علائم</span>
          </button>
        </div>

        {/* 12-Column Cohesive Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
          {/* Main Column (7 cols): Today Agenda & Recent Medical Records */}
          <div className="lg:col-span-7 flex flex-col gap-5 sm:gap-6">
            {/* Today's Agenda */}
            <div className="neu-flat p-4 sm:p-5 lg:p-6 rounded-3xl transition-colors">
              <div className="flex items-center gap-2 mb-4">
                <Clock className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-600 dark:text-emerald-400" />
                <h2 className="text-xs sm:text-sm lg:text-base font-bold text-slate-800 dark:text-slate-100">نوبت‌های درمانی امروز</h2>
                <span className="mr-auto text-[11px] font-bold px-2.5 py-1 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 rounded-xl border border-emerald-500/20">
                  {toPersianDigits(stats.today_appointments.length)} نوبت
                </span>
              </div>
              <div className="space-y-3">
                {stats.today_appointments.length === 0 ? (
                  <p className="text-xs text-slate-400 dark:text-slate-500 py-6 text-center">هیچ نوبتی برای امروز ثبت نشده است.</p>
                ) : (
                  stats.today_appointments.map((a) => (
                    <div key={a.id} className="p-3.5 neu-flat-sm rounded-2xl flex justify-between items-center gap-3">
                      <div className="min-w-0">
                        <p className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100 truncate">{a.pet?.name || 'حیوان'}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">{a.reason}</p>
                        <span className="text-[11px] text-slate-400 dark:text-slate-500">ساعت: {toPersianDigits(a.appointment_time)}</span>
                      </div>
                      <div className="shrink-0">
                        {getStatusBadge(a.status)}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Recent Medical Records */}
            <div className="neu-flat p-4 sm:p-5 lg:p-6 rounded-3xl transition-colors">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Stethoscope className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-600 dark:text-emerald-400" />
                  <h2 className="text-xs sm:text-sm lg:text-base font-bold text-slate-800 dark:text-slate-100">آخرین تشخیص‌های پزشکی ثبت‌شده</h2>
                </div>
                <Link to="/medical-records" className="neu-btn px-3 py-1.5 rounded-xl text-xs font-bold text-emerald-700 dark:text-emerald-400">
                  مشاهده همه
                </Link>
              </div>
              <div className="space-y-2.5">
                {stats.recent_medical_records.length === 0 ? (
                  <p className="text-xs text-slate-400 dark:text-slate-500 py-4 text-center">تشخیصی اخیراً ثبت نشده است.</p>
                ) : (
                  stats.recent_medical_records.map((r) => (
                    <div key={r.id} className="p-3 sm:p-3.5 neu-flat-sm rounded-2xl flex justify-between items-start gap-3">
                      <div className="min-w-0">
                        <p className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100 truncate">{r.diagnosis}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">طرح درمان: {r.treatment}</p>
                        <span className="text-[11px] text-slate-400 dark:text-slate-500">تاریخ ویزیت: {formatShamsi(r.visit_date, 'long')}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Side Column (5 cols): Upcoming Schedule */}
          <div className="lg:col-span-5">
            <div className="neu-flat p-4 sm:p-5 lg:p-6 rounded-3xl transition-colors h-full flex flex-col">
              <div className="flex items-center gap-2 mb-4">
                <Calendar className="w-4 h-4 sm:w-5 sm:h-5 text-sky-600 dark:text-sky-400" />
                <h2 className="text-xs sm:text-sm lg:text-base font-bold text-slate-800 dark:text-slate-100">نوبت‌های پیش‌رو</h2>
                <span className="mr-auto text-[11px] font-bold px-2.5 py-1 bg-sky-500/10 text-sky-700 dark:text-sky-400 rounded-xl border border-sky-500/20">
                  {toPersianDigits(stats.upcoming_appointments.length)} مورد
                </span>
              </div>
              <div className="space-y-3 flex-1">
                {stats.upcoming_appointments.length === 0 ? (
                  <p className="text-xs text-slate-400 dark:text-slate-500 py-8 text-center">نوبت آتی ثبت‌نشده است.</p>
                ) : (
                  stats.upcoming_appointments.map((a) => (
                    <div key={a.id} className="p-3.5 neu-flat-sm rounded-2xl flex justify-between items-center gap-3">
                      <div className="min-w-0">
                        <p className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100 truncate">{a.pet?.name || 'حیوان'}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">{a.reason}</p>
                        <span className="text-[11px] text-slate-400 dark:text-slate-500">{formatShamsi(a.appointment_date, 'long')} - {toPersianDigits(a.appointment_time)}</span>
                      </div>
                      <div className="shrink-0">
                        {getStatusBadge(a.status)}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>

        <AIAssistantModal
          isOpen={isAIModalOpen}
          onClose={() => setIsAIModalOpen(false)}
        />
      </div>
    );
  }

  // -------------------- 3. Pet Owner Dashboard --------------------
  if (data?.owner_stats) {
    const stats = data.owner_stats;
    return (
      <div className="space-y-5 sm:space-y-6 lg:space-y-7 animate-in fade-in duration-200">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-800 dark:text-slate-100">خوش آمدید، {stats.owner_name}</h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">سوابق سلامت و تقویم مراجعات درمانی حیوانات خانگی شما</p>
          </div>
          <Link
            to="/appointments"
            className="neu-btn-primary px-4 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-2 self-start sm:self-auto shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>رزرو نوبت جدید</span>
          </Link>
        </div>

        {/* Pet Owner AI Triage Banner */}
        <div className="neu-flat rounded-3xl p-4 sm:p-5 lg:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-indigo-500/20">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl neu-icon-box text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5 sm:w-6 sm:h-6 animate-pulse" />
            </div>
            <div>
              <h3 className="font-bold text-xs sm:text-sm lg:text-base text-slate-800 dark:text-slate-100">بررسی هوشمند علائم و راهنمای تریاژ حیوان خانگی</h3>
              <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                مشاهده علائم نگران‌کننده در حیوان؟ علائم را وارد کنید تا راهنمایی اولیه و فوریت مراجعه را دریافت کنید.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsAIModalOpen(true)}
            className="neu-btn px-4 py-2.5 rounded-xl text-indigo-700 dark:text-indigo-300 font-bold text-xs shrink-0 flex items-center justify-center gap-2 cursor-pointer self-start sm:self-auto"
          >
            <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <span>شروع بررسی هوشمند</span>
          </button>
        </div>

        {/* My Pets Grid */}
        <div className="neu-flat p-4 sm:p-5 lg:p-6 rounded-3xl transition-colors">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <PawPrint className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-600 dark:text-emerald-400" />
              <h2 className="text-xs sm:text-sm lg:text-base font-bold text-slate-800 dark:text-slate-100">
                حیوانات من: {toPersianDigits(stats.my_pets.length)} مورد
              </h2>
            </div>
            <Link to="/pets" className="neu-btn px-3 py-1.5 rounded-xl text-xs font-bold text-emerald-700 dark:text-emerald-400">
              مدیریت و ثبت حیوان
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
            {stats.my_pets.length === 0 ? (
              <p className="text-xs text-slate-400 dark:text-slate-500 py-4 col-span-full text-center">حیوانی ثبت نشده است.</p>
            ) : (
              stats.my_pets.map((p) => (
                <div key={p.id} className="neu-flat-sm p-4 rounded-2xl flex items-center gap-3.5 transition-all hover:-translate-y-0.5">
                  <div className="w-11 h-11 rounded-2xl neu-icon-box text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold shrink-0">
                    <PawPrint className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-bold text-slate-800 dark:text-slate-100 text-xs sm:text-sm truncate">{p.name}</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{p.species} • {p.breed || 'نژاد معمولی'}</p>
                    <span className="text-[11px] font-semibold text-slate-400 dark:text-slate-500">
                      جنسیت: {p.gender === 'male' ? 'نر' : 'ماده'}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* 12-Column Cohesive Layout for Vaccine Summary and Upcoming Appointments */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
          {/* Column Left (5 cols): Vaccine Summary */}
          <div className="lg:col-span-5">
            <div className="neu-flat p-4 sm:p-5 lg:p-6 rounded-3xl transition-colors h-full flex flex-col">
              <div className="flex items-center gap-2 mb-4">
                <Syringe className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-600 dark:text-emerald-400" />
                <h2 className="text-xs sm:text-sm lg:text-base font-bold text-slate-800 dark:text-slate-100">خلاصه وضعیت واکسیناسیون</h2>
              </div>
              <div className="space-y-3 flex-1 flex flex-col justify-around">
                <div className="p-3.5 rounded-2xl bg-emerald-500/5 dark:bg-emerald-500/10 border border-emerald-500/20 flex items-center gap-3.5 transition-all">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">تکمیل‌شده و معتبر</span>
                    <p className="text-xl font-bold text-emerald-800 dark:text-emerald-300 mt-0.5">{toPersianDigits(stats.vaccination_summary.completed)} نوبت</p>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-sky-500/5 dark:bg-sky-500/10 border border-sky-500/20 flex items-center gap-3.5 transition-all">
                  <div className="w-10 h-10 rounded-xl bg-sky-500/10 dark:bg-sky-500/20 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">
                    <Calendar className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-sky-700 dark:text-sky-400">موعد نزدیک</span>
                    <p className="text-xl font-bold text-sky-800 dark:text-sky-300 mt-0.5">{toPersianDigits(stats.vaccination_summary.upcoming)} نوبت</p>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-rose-500/5 dark:bg-rose-500/10 border border-rose-500/20 flex items-center gap-3.5 transition-all">
                  <div className="w-10 h-10 rounded-xl bg-rose-500/10 dark:bg-rose-500/20 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                    <AlertTriangle className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-rose-700 dark:text-rose-400">معوق و منقضی</span>
                    <p className="text-xl font-bold text-rose-800 dark:text-rose-300 mt-0.5">{toPersianDigits(stats.vaccination_summary.overdue)} نوبت</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Column Right (7 cols): Upcoming Appointments */}
          <div className="lg:col-span-7">
            <div className="neu-flat p-4 sm:p-5 lg:p-6 rounded-3xl transition-colors h-full flex flex-col">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-600 dark:text-emerald-400" />
                  <h2 className="text-xs sm:text-sm lg:text-base font-bold text-slate-800 dark:text-slate-100">نوبت‌های درمانی پیش‌رو</h2>
                </div>
                <Link to="/appointments" className="neu-btn px-3 py-1.5 rounded-xl text-xs font-bold text-emerald-700 dark:text-emerald-400">
                  مشاهده همه
                </Link>
              </div>
              <div className="space-y-3 flex-1">
                {stats.my_upcoming_appointments.length === 0 ? (
                  <p className="text-xs text-slate-400 dark:text-slate-500 py-8 text-center">هیچ نوبت رزرو شده‌ای در پیش ندارید.</p>
                ) : (
                  stats.my_upcoming_appointments.map((a) => (
                    <div key={a.id} className="p-3.5 neu-flat-sm rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100 truncate">{a.reason}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                          بیمار: {a.pet?.name} | دامپزشک: دکتر {a.veterinarian?.first_name} {a.veterinarian?.last_name}
                        </p>
                        <span className="text-[11px] text-slate-400 dark:text-slate-500">
                          تاریخ: {formatShamsi(a.appointment_date, 'long')}، ساعت {toPersianDigits(a.appointment_time)}
                        </span>
                      </div>
                      <div className="shrink-0 self-start sm:self-auto">
                        {getStatusBadge(a.status)}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>

        <AIAssistantModal
          isOpen={isAIModalOpen}
          onClose={() => setIsAIModalOpen(false)}
          pets={stats.my_pets}
        />
      </div>
    );
  }

  return (
    <div className="p-8 text-center text-slate-500">
      در حال حاضر اطلاعاتی برای نمایش وجود ندارد.
    </div>
  );
};
