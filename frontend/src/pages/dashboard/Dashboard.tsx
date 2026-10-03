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
      <div className="space-y-8 animate-in fade-in duration-200">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">نمای اجرایی و آمار کلینیک</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">مدیریت سامانه و شاخص‌های کلیدی عملکرد در یک نگاه</p>
          </div>
          <button
            onClick={() => setIsAIModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-500/20 cursor-pointer transition-all active:scale-[0.98]"
          >
            <Sparkles className="w-4 h-4 animate-pulse" />
            <span>دستیار هوشمند بالینی</span>
          </button>
        </div>

        {/* Counter Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center gap-4 transition-colors">
            <div className="w-12 h-12 rounded-xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-400 dark:text-slate-500">کل کاربران</p>
              <h3 className="text-2xl font-bold text-slate-800 dark:text-slate-100">{toPersianDigits(stats.total_users)}</h3>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center gap-4 transition-colors">
            <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
              <Stethoscope className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-400 dark:text-slate-500">دامپزشکان</p>
              <h3 className="text-2xl font-bold text-slate-800 dark:text-slate-100">{toPersianDigits(stats.total_veterinarians)}</h3>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center gap-4 transition-colors">
            <div className="w-12 h-12 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-400 dark:text-slate-500">صاحبان حیوانات</p>
              <h3 className="text-2xl font-bold text-slate-800 dark:text-slate-100">{toPersianDigits(stats.total_pet_owners)}</h3>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center gap-4 transition-colors">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <PawPrint className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-400 dark:text-slate-500">حیوانات ثبت‌شده</p>
              <h3 className="text-2xl font-bold text-slate-800 dark:text-slate-100">{toPersianDigits(stats.total_pets)}</h3>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center gap-4 transition-colors">
            <div className="w-12 h-12 rounded-xl bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">
              <Calendar className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-400 dark:text-slate-500">کل نوبت‌ها</p>
              <h3 className="text-2xl font-bold text-slate-800 dark:text-slate-100">{toPersianDigits(stats.total_appointments)}</h3>
            </div>
          </div>
        </div>

        {/* Status Distribution */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs transition-colors">
          <h2 className="text-base font-bold text-slate-800 dark:text-slate-100 mb-4">تفکیک وضعیت نوبت‌های درمانی</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl bg-amber-50/70 dark:bg-amber-950/40 border border-amber-200/60 dark:border-amber-800/60">
              <span className="text-xs font-semibold text-amber-700 dark:text-amber-300">در انتظار بررسی</span>
              <p className="text-2xl font-bold text-amber-800 dark:text-amber-200 mt-1">{toPersianDigits(stats.appointments_by_status?.pending || 0)}</p>
            </div>
            <div className="p-4 rounded-xl bg-sky-50/70 dark:bg-sky-950/40 border border-sky-200/60 dark:border-sky-800/60">
              <span className="text-xs font-semibold text-sky-700 dark:text-sky-300">تأیید شده</span>
              <p className="text-2xl font-bold text-sky-800 dark:text-sky-200 mt-1">{toPersianDigits(stats.appointments_by_status?.confirmed || 0)}</p>
            </div>
            <div className="p-4 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-200/60 dark:border-emerald-800/60">
              <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">انجام شده</span>
              <p className="text-2xl font-bold text-emerald-800 dark:text-emerald-200 mt-1">{toPersianDigits(stats.appointments_by_status?.completed || 0)}</p>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">لغو شده</span>
              <p className="text-2xl font-bold text-slate-700 dark:text-slate-200 mt-1">{toPersianDigits(stats.appointments_by_status?.cancelled || 0)}</p>
            </div>
          </div>
        </div>

        {/* Recent appointments */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs transition-colors">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-800 dark:text-slate-100">آخرین نوبت‌های درمانی ثبت‌شده</h2>
            <Link to="/appointments" className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline">
              مشاهده همه نوبت‌ها
            </Link>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {stats.recent_appointments.length === 0 ? (
              <p className="text-xs text-slate-400 dark:text-slate-500 py-3">نوبتی اخیراً ثبت نشده است.</p>
            ) : (
              stats.recent_appointments.map((a) => (
                <div key={a.id} className="py-3 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold text-xs">
                      #{toPersianDigits(a.id)}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{a.reason}</p>
                      <p className="text-xs text-slate-400 dark:text-slate-500">
                        {formatShamsi(a.appointment_date, 'long')}، ساعت {toPersianDigits(a.appointment_time)}
                      </p>
                    </div>
                  </div>
                  {getStatusBadge(a.status)}
                </div>
              ))
            )}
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
      <div className="space-y-8 animate-in fade-in duration-200">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">خوش آمدید، دکتر {stats.veterinarian_name}</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">برنامه نوبت‌های بالینی و صف ویزیت بیماران امروز</p>
          </div>
          <button
            onClick={() => setIsAIModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-500/20 cursor-pointer transition-all active:scale-[0.98]"
          >
            <Sparkles className="w-4 h-4 animate-pulse" />
            <span>دستیار هوشمند بالینی (CDSS)</span>
          </button>
        </div>

        {/* AI Clinical Assistant Quick Banner */}
        <div className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-blue-900 dark:from-indigo-950 dark:via-indigo-900 dark:to-slate-900 rounded-2xl p-5 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-lg shadow-indigo-900/10 border border-indigo-700/30">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-white/10 backdrop-blur-md flex items-center justify-center text-indigo-300">
              <Sparkles className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h3 className="font-bold text-base">دستیار هوشمند بالینی و استنتاج تشخیصی (CDSS)</h3>
              <p className="text-xs text-indigo-200 mt-0.5">
                تحلیل بالینی علائم، تریاژ بیماران، استخراج تشخیص‌های افتراقی و پیشنهاد آزمایش‌های پاراکلینیکی به صورت کاملاً آفلاین
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsAIModalOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-white text-indigo-900 hover:bg-indigo-50 font-bold text-xs shrink-0 flex items-center justify-center gap-2 cursor-pointer shadow-sm transition-all active:scale-[0.98]"
          >
            <Sparkles className="w-4 h-4 text-indigo-600" />
            <span>مشاوره و تحلیل علائم</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Today's Agenda */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs transition-colors">
            <div className="flex items-center gap-2 mb-4">
              <Clock className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              <h2 className="text-base font-bold text-slate-800 dark:text-slate-100">نوبت‌های درمانی امروز</h2>
              <span className="mr-auto text-xs font-bold px-2 py-0.5 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 rounded-full">
                {toPersianDigits(stats.today_appointments.length)} نوبت
              </span>
            </div>
            <div className="space-y-3">
              {stats.today_appointments.length === 0 ? (
                <p className="text-xs text-slate-400 dark:text-slate-500 py-6 text-center">هیچ نوبتی برای امروز ثبت نشده است.</p>
              ) : (
                stats.today_appointments.map((a) => (
                  <div key={a.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/60 flex justify-between items-center">
                    <div>
                      <p className="text-sm font-bold text-slate-800 dark:text-slate-100">{a.pet?.name || 'حیوان'}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{a.reason}</p>
                      <span className="text-[11px] text-slate-400 dark:text-slate-500">ساعت: {toPersianDigits(a.appointment_time)}</span>
                    </div>
                    {getStatusBadge(a.status)}
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Upcoming Schedule */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs transition-colors">
            <div className="flex items-center gap-2 mb-4">
              <Calendar className="w-5 h-5 text-sky-600 dark:text-sky-400" />
              <h2 className="text-base font-bold text-slate-800 dark:text-slate-100">نوبت‌های پیش‌رو</h2>
              <span className="mr-auto text-xs font-bold px-2 py-0.5 bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 rounded-full">
                {toPersianDigits(stats.upcoming_appointments.length)} مورد
              </span>
            </div>
            <div className="space-y-3">
              {stats.upcoming_appointments.length === 0 ? (
                <p className="text-xs text-slate-400 dark:text-slate-500 py-6 text-center">نوبت آتی ثبت‌نشده است.</p>
              ) : (
                stats.upcoming_appointments.map((a) => (
                  <div key={a.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/60 flex justify-between items-center">
                    <div>
                      <p className="text-sm font-bold text-slate-800 dark:text-slate-100">{a.pet?.name || 'حیوان'}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{a.reason}</p>
                      <span className="text-[11px] text-slate-400 dark:text-slate-500">{formatShamsi(a.appointment_date, 'long')} - {toPersianDigits(a.appointment_time)}</span>
                    </div>
                    {getStatusBadge(a.status)}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Recent Records */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs transition-colors">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-800 dark:text-slate-100">آخرین تشخیص‌های پزشکی ثبت‌شده</h2>
            <Link to="/medical-records" className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline">
              مشاهده تمامی پرونده‌ها
            </Link>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {stats.recent_medical_records.length === 0 ? (
              <p className="text-xs text-slate-400 dark:text-slate-500 py-3">تشخیصی اخیراً ثبت نشده است.</p>
            ) : (
              stats.recent_medical_records.map((r) => (
                <div key={r.id} className="py-3 flex justify-between items-start">
                  <div>
                    <p className="text-sm font-bold text-slate-800 dark:text-slate-100">{r.diagnosis}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">طرح درمان: {r.treatment}</p>
                    <span className="text-[11px] text-slate-400 dark:text-slate-500">تاریخ ویزیت: {formatShamsi(r.visit_date, 'long')}</span>
                  </div>
                </div>
              ))
            )}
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
      <div className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">خوش آمدید، {stats.owner_name}</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">سوابق سلامت و تقویم مراجعات درمانی حیوانات خانگی شما</p>
          </div>
          <Link
            to="/appointments"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-600/20 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>رزرو نوبت جدید</span>
          </Link>
        </div>

        {/* Pet Owner AI Triage Banner */}
        <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 rounded-2xl p-5 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-lg shadow-indigo-900/10 border border-indigo-800/40">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-white/10 backdrop-blur-md flex items-center justify-center text-blue-300">
              <Sparkles className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h3 className="font-bold text-base">بررسی هوشمند علائم و راهنمای تریاژ حیوان خانگی</h3>
              <p className="text-xs text-blue-200 mt-0.5">
                مشاهده علائم نگران‌کننده در حیوان؟ علائم را وارد کنید تا راهنمایی اولیه و فوریت مراجعه را دریافت کنید.
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsAIModalOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-white text-slate-900 hover:bg-slate-100 font-bold text-xs shrink-0 flex items-center justify-center gap-2 cursor-pointer shadow-sm transition-all"
          >
            <Sparkles className="w-4 h-4 text-indigo-600" />
            <span>شروع بررسی هوشمند</span>
          </button>
        </div>

        {/* My Pets Grid */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-800 dark:text-slate-100">حیوانات من ({toPersianDigits(stats.my_pets.length)})</h2>
            <Link to="/pets" className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline">
              مدیریت و ثبت حیوان
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {stats.my_pets.map((p) => (
              <div key={p.id} className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center gap-4 transition-colors">
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold shrink-0">
                  <PawPrint className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-800 dark:text-slate-100 text-base">{p.name}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{p.species} • {p.breed || 'نژاد معمولی'}</p>
                  <span className="text-[11px] font-semibold text-slate-400 dark:text-slate-500">
                    جنسیت: {p.gender === 'male' ? 'نر' : 'ماده'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Vaccine Summary Banner */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs transition-colors">
          <h2 className="text-base font-bold text-slate-800 dark:text-slate-100 mb-4">خلاصه وضعیت واکسیناسیون</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-800/40 flex items-center gap-3">
              <CheckCircle2 className="w-6 h-6 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <div>
                <span className="text-xs font-bold text-emerald-800 dark:text-emerald-300">تکمیل‌شده و معتبر</span>
                <p className="text-xl font-bold text-emerald-700 dark:text-emerald-400 mt-0.5">{toPersianDigits(stats.vaccination_summary.completed)}</p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-sky-50 dark:bg-sky-950/40 border border-sky-100 dark:border-sky-800/40 flex items-center gap-3">
              <Calendar className="w-6 h-6 text-sky-600 dark:text-sky-400 shrink-0" />
              <div>
                <span className="text-xs font-bold text-sky-800 dark:text-sky-300">موعد نزدیک</span>
                <p className="text-xl font-bold text-sky-700 dark:text-sky-400 mt-0.5">{toPersianDigits(stats.vaccination_summary.upcoming)}</p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-100 dark:border-rose-800/40 flex items-center gap-3">
              <AlertTriangle className="w-6 h-6 text-rose-600 dark:text-rose-400 shrink-0" />
              <div>
                <span className="text-xs font-bold text-rose-800 dark:text-rose-300">معوق و منقضی</span>
                <p className="text-xl font-bold text-rose-700 dark:text-rose-400 mt-0.5">{toPersianDigits(stats.vaccination_summary.overdue)}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Upcoming Appointments */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs transition-colors">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-800 dark:text-slate-100">نوبت‌های درمانی پیش‌رو</h2>
            <Link to="/appointments" className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline">
              مشاهده تمامی نوبت‌ها
            </Link>
          </div>
          <div className="space-y-3">
            {stats.my_upcoming_appointments.length === 0 ? (
              <p className="text-xs text-slate-400 dark:text-slate-500 py-3">هیچ نوبت رزرو شده‌ای در پیش ندارید.</p>
            ) : (
              stats.my_upcoming_appointments.map((a) => (
                <div key={a.id} className="p-3.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-slate-800 dark:text-slate-100">{a.reason}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      بیمار: {a.pet?.name} | دامپزشک: دکتر {a.veterinarian?.first_name} {a.veterinarian?.last_name}
                    </p>
                    <span className="text-[11px] text-slate-400 dark:text-slate-500">
                      تاریخ: {formatShamsi(a.appointment_date, 'long')}، ساعت {toPersianDigits(a.appointment_time)}
                    </span>
                  </div>
                  {getStatusBadge(a.status)}
                </div>
              ))
            )}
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
