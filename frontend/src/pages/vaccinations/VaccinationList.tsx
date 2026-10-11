import React, { useEffect, useState } from 'react';
import { clinicService } from '../../services/clinic.service';
import { Vaccination, Pet } from '../../types';
import { useAuth } from '../../hooks/useAuth';
import {
  Syringe,
  Plus,
  AlertTriangle,
  CheckCircle2,
  Clock,
  X,
  AlertCircle,
  Trash2,
  Edit3,
  Check,
} from 'lucide-react';
import { formatShamsi } from '../../utils/date';
import { CardSkeleton } from '../../components/common/SkeletonLoader';

export const VaccinationList: React.FC = () => {
  const { role } = useAuth();
  const [vaccinations, setVaccinations] = useState<Vaccination[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');

  // متغیرهای فرم ثبت واکسیناسیون جدید
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [pets, setPets] = useState<Pet[]>([]);
  const [selectedPetId, setSelectedPetId] = useState<number | ''>('');
  const [vaccineName, setVaccineName] = useState('');
  const [adminDate, setAdminDate] = useState(new Date().toISOString().split('T')[0]);
  const [nextDueDate, setNextDueDate] = useState('');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // متغیرهای مودال «ثبت تزریق واکسن» (Mark Administered)
  const [administerModalVac, setAdministerModalVac] = useState<Vaccination | null>(null);
  const [administerDate, setAdministerDate] = useState(new Date().toISOString().split('T')[0]);
  const [administerNextDue, setAdministerNextDue] = useState('');
  const [administerNotes, setAdministerNotes] = useState('');
  const [administerSaving, setAdministerSaving] = useState(false);

  // متغیرهای مودال «ویرایش مشخصات واکسن» (Edit Record)
  const [editModalVac, setEditModalVac] = useState<Vaccination | null>(null);
  const [editName, setEditName] = useState('');
  const [editDate, setEditDate] = useState('');
  const [editNextDue, setEditNextDue] = useState('');
  const [editNotes, setEditNotes] = useState('');
  const [editSaving, setEditSaving] = useState(false);

  const loadVaccinations = async () => {
    try {
      const data = await clinicService.getVaccinations({ status: statusFilter || undefined });
      setVaccinations(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadVaccinations();
  }, [statusFilter]);

  // آمارهای کلیدی
  const totalCount = vaccinations.length;
  const overdueCount = vaccinations.filter((v) => v.status === 'overdue').length;
  const upcomingCount = vaccinations.filter((v) => v.status === 'upcoming').length;
  const completedCount = vaccinations.filter((v) => v.status === 'completed').length;

  const openCreateModal = async () => {
    setFormError(null);
    setSelectedPetId('');
    setVaccineName('');
    setAdminDate(new Date().toISOString().split('T')[0]);
    setNextDueDate('');
    setNotes('');

    try {
      const fetchedPets = await clinicService.getPets();
      setPets(fetchedPets);
      if (fetchedPets.length > 0) setSelectedPetId(fetchedPets[0].id);
      setIsCreateModalOpen(true);
    } catch (err) {
      console.error(err);
      alert('خطا در دریافت لیست بیماران.');
    }
  };

  const setQuickDueDate = (months: number, target: 'create' | 'administer' | 'edit') => {
    const base = new Date();
    base.setMonth(base.getMonth() + months);
    const dateStr = base.toISOString().split('T')[0];
    if (target === 'create') setNextDueDate(dateStr);
    if (target === 'administer') setAdministerNextDue(dateStr);
    if (target === 'edit') setEditNextDue(dateStr);
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('آیا از حذف این سابقه واکسیناسیون اطمینان دارید؟')) return;
    try {
      await clinicService.deleteVaccination(id);
      loadVaccinations();
    } catch (err: any) {
      alert(err.response?.data?.detail || 'خطا در حذف سابقه واکسیناسیون.');
    }
  };

  // ثبت واکسیناسیون جدید
  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPetId) {
      setFormError('لطفاً بیمار را انتخاب فرمایید.');
      return;
    }
    setFormError(null);
    setSaving(true);

    try {
      await clinicService.createVaccination({
        pet_id: Number(selectedPetId),
        vaccine_name: vaccineName,
        vaccination_date: adminDate,
        next_due_date: nextDueDate || null,
        notes: notes || undefined,
      });
      setIsCreateModalOpen(false);
      loadVaccinations();
    } catch (err: any) {
      setFormError(err.response?.data?.detail || 'ثبت واکسیناسیون با خطا مواجه شد.');
    } finally {
      setSaving(false);
    }
  };

  // باز کردن مودال «ثبت تزریق واکسن»
  const openAdministerModal = (vac: Vaccination) => {
    setAdministerModalVac(vac);
    setAdministerDate(new Date().toISOString().split('T')[0]);
    // پیش‌فرض یک‌ساله برای نوبت بعدی
    const nextYear = new Date();
    nextYear.setFullYear(nextYear.getFullYear() + 1);
    setAdministerNextDue(nextYear.toISOString().split('T')[0]);
    setAdministerNotes(vac.notes ? `${vac.notes} (تزریق دوز یادآور در ${formatShamsi(new Date().toISOString(), 'short')})` : 'تزریق با موفقیت انجام شد.');
  };

  // ذخیره فرم «تزریق شد»
  const handleAdministerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!administerModalVac) return;
    setAdministerSaving(true);

    try {
      await clinicService.updateVaccination(administerModalVac.id, {
        vaccine_name: administerModalVac.vaccine_name,
        vaccination_date: administerDate,
        next_due_date: administerNextDue || null,
        notes: administerNotes || null,
      });
      setAdministerModalVac(null);
      loadVaccinations();
    } catch (err: any) {
      alert(err.response?.data?.detail || 'خطا در ثبت تزریق واکسن.');
    } finally {
      setAdministerSaving(false);
    }
  };

  // باز کردن مودال «ویرایش»
  const openEditModal = (vac: Vaccination) => {
    setEditModalVac(vac);
    setEditName(vac.vaccine_name);
    setEditDate(vac.vaccination_date);
    setEditNextDue(vac.next_due_date || '');
    setEditNotes(vac.notes || '');
  };

  // ذخیره فرم ویرایش
  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editModalVac) return;
    setEditSaving(true);

    try {
      await clinicService.updateVaccination(editModalVac.id, {
        vaccine_name: editName,
        vaccination_date: editDate,
        next_due_date: editNextDue || null,
        notes: editNotes || null,
      });
      setEditModalVac(null);
      loadVaccinations();
    } catch (err: any) {
      alert(err.response?.data?.detail || 'خطا در ذخیره تغییرات واکسیناسیون.');
    } finally {
      setEditSaving(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>تکمیل‌شده و معتبر</span>
          </span>
        );
      case 'upcoming':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold rounded-full bg-sky-100 dark:bg-sky-950/60 text-sky-800 dark:text-sky-300 border border-sky-200 dark:border-sky-800/60">
            <Clock className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
            <span>موعد نزدیک تزریق</span>
          </span>
        );
      case 'overdue':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold rounded-full bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 border border-rose-200 dark:border-rose-800/60 shadow-xs">
            <span className="relative flex h-2 w-2 ml-0.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
            </span>
            <AlertTriangle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
            <span>معوق و منقضی‌شده</span>
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-800 dark:text-slate-100">دفترچه و سوابق واکسیناسیون</h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            ردگیری ایمن‌سازی دوره‌ای، یادآورهای سررسید و ثبت فرآیند تزریق دوزها
          </p>
        </div>
        {(role === 'veterinarian' || role === 'admin') && (
          <button
            onClick={() => openCreateModal()}
            className="neu-btn-primary px-4 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-2 cursor-pointer self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>ثبت واکسیناسیون جدید</span>
          </button>
        )}
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
        {/* Total Card */}
        <div className="neu-flat p-5 rounded-3xl flex items-center justify-between transition-colors">
          <div>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">کل سوابق واکسن</span>
            <div className="text-2xl font-black text-slate-800 dark:text-slate-100 mt-1">{totalCount}</div>
            <span className="text-[11px] text-slate-400 dark:text-slate-500">
              {completedCount} دوره کامل‌شده
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl neu-icon-box text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <Syringe className="w-6 h-6" />
          </div>
        </div>

        {/* Upcoming Card */}
        <div className="neu-flat p-5 rounded-3xl flex items-center justify-between transition-colors">
          <div>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">نوبت‌های نزدیک یادآور</span>
            <div className="text-2xl font-black text-sky-600 dark:text-sky-400 mt-1">{upcomingCount}</div>
            <span className="text-[11px] text-slate-400 dark:text-slate-500">نیازمند اطلاع‌رسانی</span>
          </div>
          <div className="w-12 h-12 rounded-2xl neu-icon-box text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">
            <Clock className="w-6 h-6" />
          </div>
        </div>

        {/* Overdue Card */}
        <div className="neu-flat p-5 rounded-3xl flex items-center justify-between transition-colors">
          <div>
            <span className="text-xs font-semibold text-rose-600 dark:text-rose-400 flex items-center gap-1.5">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
              </span>
              نیازمند تزریق فوری و معوق
            </span>
            <div className="text-2xl font-black text-rose-600 dark:text-rose-400 mt-1">{overdueCount}</div>
            <span className="text-[11px] text-slate-400 dark:text-slate-500">سررسید منقضی‌شده</span>
          </div>
          <div className="w-12 h-12 rounded-2xl neu-icon-box text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="neu-flat p-2 rounded-2xl flex items-center gap-2 overflow-x-auto w-fit">
        <button
          onClick={() => setStatusFilter('')}
          className={`px-3.5 py-1.5 text-xs font-bold rounded-xl transition-all cursor-pointer shrink-0 ${
            statusFilter === ''
              ? 'neu-pressed text-emerald-700 dark:text-emerald-400'
              : 'neu-btn text-slate-600 dark:text-slate-400'
          }`}
        >
          همه واکسن‌ها ({totalCount})
        </button>
        <button
          onClick={() => setStatusFilter('upcoming')}
          className={`px-3.5 py-1.5 text-xs font-bold rounded-xl transition-all cursor-pointer shrink-0 ${
            statusFilter === 'upcoming'
              ? 'neu-pressed text-sky-700 dark:text-sky-400'
              : 'neu-btn text-slate-600 dark:text-slate-400'
          }`}
        >
          موعد نزدیک ({upcomingCount})
        </button>
        <button
          onClick={() => setStatusFilter('overdue')}
          className={`px-3.5 py-1.5 text-xs font-bold rounded-xl transition-all cursor-pointer shrink-0 ${
            statusFilter === 'overdue'
              ? 'neu-pressed text-rose-700 dark:text-rose-400'
              : 'neu-btn text-slate-600 dark:text-slate-400'
          }`}
        >
          معوق و منقضی ({overdueCount})
        </button>
        <button
          onClick={() => setStatusFilter('completed')}
          className={`px-3.5 py-1.5 text-xs font-bold rounded-xl transition-all cursor-pointer shrink-0 ${
            statusFilter === 'completed'
              ? 'neu-pressed text-emerald-700 dark:text-emerald-400'
              : 'neu-btn text-slate-600 dark:text-slate-400'
          }`}
        >
          تکمیل‌شده ({completedCount})
        </button>
      </div>

      {/* Cards Grid */}
      {loading ? (
        <CardSkeleton count={6} />
      ) : vaccinations.length === 0 ? (
        <div className="neu-flat p-12 rounded-3xl text-center transition-colors">
          <div className="w-16 h-16 rounded-2xl neu-icon-box text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto mb-4">
            <Syringe className="w-8 h-8" />
          </div>
          <h3 className="font-bold text-slate-800 dark:text-slate-100 text-base mb-1">واکسنی در این بخش یافت نشد</h3>
          <p className="text-xs text-slate-400 dark:text-slate-500 max-w-sm mx-auto">
            هیچ سابقه واکسیناسیونی با فیلتر انتخابی شما در پایگاه‌داده کلینیک ثبت نشده است.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {vaccinations.map((vac) => (
            <div
              key={vac.id}
              className="neu-flat rounded-3xl p-5 sm:p-6 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-bold text-slate-800 dark:text-slate-100 text-base leading-tight">
                      {vac.vaccine_name}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      بیمار: <span className="font-semibold text-slate-700 dark:text-slate-200">{vac.pet?.name || 'حیوان'}</span>
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {getStatusBadge(vac.status)}
                    {(role === 'admin' || role === 'veterinarian') && (
                      <div className="flex items-center gap-1 mr-1">
                        <button
                          onClick={() => openEditModal(vac)}
                          className="p-1.5 neu-btn text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-xl transition-colors cursor-pointer"
                          title="ویرایش مشخصات واکسن"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(vac.id)}
                          className="p-1.5 neu-btn text-rose-500 hover:text-rose-600 rounded-xl transition-colors cursor-pointer"
                          title="حذف سابقه واکسیناسیون"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="neu-inset p-3 sm:p-3.5 rounded-2xl space-y-2 text-xs my-3.5">
                  <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
                    <span className="text-slate-400 dark:text-slate-500">تاریخ آخرین تزریق:</span>
                    <span className="font-semibold">{formatShamsi(vac.vaccination_date, 'long')}</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
                    <span className="text-slate-400 dark:text-slate-500">موعد نوبت یادآور بعدی:</span>
                    <span
                      className={`font-semibold ${
                        vac.status === 'overdue' ? 'text-rose-600 dark:text-rose-400 font-bold' : ''
                      }`}
                    >
                      {vac.next_due_date ? formatShamsi(vac.next_due_date, 'long') : 'بدون یادآور (تکمیل دوره)'}
                    </span>
                  </div>
                  {vac.veterinarian && (
                    <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
                      <span className="text-slate-400 dark:text-slate-500">دامپزشک تزریق‌کننده:</span>
                      <span className="font-semibold">
                        دکتر {vac.veterinarian.first_name} {vac.veterinarian.last_name}
                      </span>
                    </div>
                  )}
                </div>

                {vac.notes && (
                  <p className="text-xs text-slate-500 dark:text-slate-400 italic neu-inset p-3 rounded-2xl mb-3.5 leading-relaxed">
                    «{vac.notes}»
                  </p>
                )}
              </div>

              {/* Action: Mark Injected Button */}
              {(role === 'admin' || role === 'veterinarian') && (
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => openAdministerModal(vac)}
                    className="neu-btn-primary w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-bold cursor-pointer"
                  >
                    <Check className="w-4 h-4" />
                    <span>ثبت تزریق واکسن / دوز جدید</span>
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* ----------------- Modal 1: ثبت تزریق واکسن (Mark Administered) ----------------- */}
      {administerModalVac && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 z-50 animate-in fade-in">
          <div className="neu-flat rounded-3xl max-w-lg w-full p-5 sm:p-6 max-h-[92vh] overflow-y-auto text-right animate-in zoom-in-95 duration-150 transition-colors">
            <div className="flex items-center justify-between pb-3 sm:pb-4 border-b border-slate-200/50 dark:border-slate-800 mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl neu-icon-box text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <Syringe className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-800 dark:text-slate-100">ثبت تزریق واکسن بیمار</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    واکسن: {administerModalVac.vaccine_name} | بیمار: {administerModalVac.pet?.name}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setAdministerModalVac(null)}
                className="neu-btn p-1.5 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAdministerSubmit} className="space-y-3.5 sm:space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  تاریخ تزریق انجام‌شده * {administerDate && <span className="text-emerald-600 font-normal">({formatShamsi(administerDate, 'short')})</span>}
                </label>
                <input
                  type="date"
                  required
                  value={administerDate}
                  onChange={(e) => setAdministerDate(e.target.value)}
                  className="neu-input w-full px-3.5 py-2.5 rounded-xl text-xs sm:text-sm dir-ltr text-right text-slate-800 dark:text-slate-100"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    موعد نوبت یادآور بعدی (اختیاری)
                  </label>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => setAdministerNextDue('')}
                      className="neu-btn px-2.5 py-1 text-[10px] font-bold rounded-lg text-slate-600 dark:text-slate-300 cursor-pointer"
                      title="خاتمه دوره (بدون یادآور)"
                    >
                      بدون یادآور
                    </button>
                    <button
                      type="button"
                      onClick={() => setQuickDueDate(6, 'administer')}
                      className="neu-btn px-2.5 py-1 text-[10px] font-bold rounded-lg text-sky-700 dark:text-sky-300 cursor-pointer"
                    >
                      +۶ ماه
                    </button>
                    <button
                      type="button"
                      onClick={() => setQuickDueDate(12, 'administer')}
                      className="neu-btn px-2.5 py-1 text-[10px] font-bold rounded-lg text-emerald-700 dark:text-emerald-300 cursor-pointer"
                    >
                      +۱ سال
                    </button>
                  </div>
                </div>
                <input
                  type="date"
                  value={administerNextDue}
                  onChange={(e) => setAdministerNextDue(e.target.value)}
                  className="neu-input w-full px-3.5 py-2.5 rounded-xl text-xs sm:text-sm dir-ltr text-right text-slate-800 dark:text-slate-100"
                />
                <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1">
                  در صورتی که یادآور بعدی خالی باشد، سابقه واکسن به عنوان «تکمیل‌شده و معتبر» در پرونده درج می‌گردد.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  یادداشت و اطلاعات سری ساخت واکسن
                </label>
                <input
                  type="text"
                  value={administerNotes}
                  onChange={(e) => setAdministerNotes(e.target.value)}
                  placeholder="شماره بچ، کارخانه سازنده، محل تزریق، واکنش حیوان..."
                  className="neu-input w-full px-3.5 py-2.5 rounded-xl text-xs sm:text-sm text-slate-800 dark:text-slate-100"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-200/50 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setAdministerModalVac(null)}
                  className="neu-btn px-4 py-2.5 text-xs font-semibold rounded-xl text-slate-600 dark:text-slate-400 cursor-pointer"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  disabled={administerSaving}
                  className="neu-btn-primary px-5 py-2.5 rounded-xl text-xs font-bold disabled:opacity-50 cursor-pointer"
                >
                  {administerSaving ? 'در حال ثبت...' : 'تأیید و ثبت تزریق واکسن'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ----------------- Modal 2: ویرایش مشخصات واکسن (Edit Record) ----------------- */}
      {editModalVac && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 z-50 animate-in fade-in">
          <div className="neu-flat rounded-3xl max-w-lg w-full p-5 sm:p-6 max-h-[92vh] overflow-y-auto text-right animate-in zoom-in-95 duration-150 transition-colors">
            <div className="flex items-center justify-between pb-3 sm:pb-4 border-b border-slate-200/50 dark:border-slate-800 mb-4">
              <h2 className="text-base font-bold text-slate-800 dark:text-slate-100">ویرایش سابقه واکسیناسیون</h2>
              <button
                onClick={() => setEditModalVac(null)}
                className="neu-btn p-1.5 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="space-y-3.5 sm:space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">نام واکسن *</label>
                <input
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="neu-input w-full px-3.5 py-2.5 rounded-xl text-xs sm:text-sm text-slate-800 dark:text-slate-100"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                    تاریخ تزریق *
                  </label>
                  <input
                    type="date"
                    required
                    value={editDate}
                    onChange={(e) => setEditDate(e.target.value)}
                    className="neu-input w-full px-3.5 py-2.5 rounded-xl text-xs sm:text-sm dir-ltr text-right text-slate-800 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                    موعد یادآور بعدی
                  </label>
                  <input
                    type="date"
                    value={editNextDue}
                    onChange={(e) => setEditNextDue(e.target.value)}
                    className="neu-input w-full px-3.5 py-2.5 rounded-xl text-xs sm:text-sm dir-ltr text-right text-slate-800 dark:text-slate-100"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">یادداشت‌ها</label>
                <input
                  type="text"
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  className="neu-input w-full px-3.5 py-2.5 rounded-xl text-xs sm:text-sm text-slate-800 dark:text-slate-100"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-200/50 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setEditModalVac(null)}
                  className="neu-btn px-4 py-2.5 text-xs font-semibold rounded-xl text-slate-600 dark:text-slate-400 cursor-pointer"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  disabled={editSaving}
                  className="neu-btn-primary px-5 py-2.5 rounded-xl text-xs font-bold disabled:opacity-50 cursor-pointer"
                >
                  {editSaving ? 'در حال ذخیره...' : 'ذخیره تغییرات'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ----------------- Modal 3: ثبت واکسیناسیون جدید (Create Modal) ----------------- */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 z-50 animate-in fade-in">
          <div className="neu-flat rounded-3xl max-w-lg w-full p-5 sm:p-6 max-h-[92vh] overflow-y-auto text-right animate-in zoom-in-95 duration-150 transition-colors">
            <div className="flex items-center justify-between pb-3 sm:pb-4 border-b border-slate-200/50 dark:border-slate-800 mb-4">
              <h2 className="text-base sm:text-lg font-bold text-slate-800 dark:text-slate-100">ثبت سابقه واکسیناسیون جدید</h2>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="neu-btn p-1.5 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="mb-4 p-3 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs rounded-xl flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleCreateSubmit} className="space-y-3.5 sm:space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  انتخاب بیمار (حیوان) *
                </label>
                <select
                  required
                  value={selectedPetId}
                  onChange={(e) => setSelectedPetId(Number(e.target.value))}
                  className="neu-input w-full px-3.5 py-2.5 rounded-xl text-xs sm:text-sm text-right text-slate-800 dark:text-slate-100 cursor-pointer"
                >
                  {pets.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.species} {p.breed ? `• ${p.breed}` : ''})
                      {role !== 'pet_owner' && p.owner ? ` | صاحب: ${p.owner.first_name} ${p.owner.last_name}` : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">نام واکسن *</label>
                <input
                  type="text"
                  required
                  value={vaccineName}
                  onChange={(e) => setVaccineName(e.target.value)}
                  placeholder="مثال: واکسن هاری سه‌ساله (Rabies)، چندگانه سگ (DHPP)..."
                  className="neu-input w-full px-3.5 py-2.5 rounded-xl text-xs sm:text-sm text-slate-800 dark:text-slate-100"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                    تاریخ تزریق * {adminDate && <span className="text-emerald-600 font-normal">({formatShamsi(adminDate, 'short')})</span>}
                  </label>
                  <input
                    type="date"
                    required
                    value={adminDate}
                    onChange={(e) => setAdminDate(e.target.value)}
                    className="neu-input w-full px-3.5 py-2.5 rounded-xl text-xs sm:text-sm dir-ltr text-right text-slate-800 dark:text-slate-100"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                      موعد یادآور بعدی
                    </label>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => setQuickDueDate(1, 'create')}
                        className="neu-btn px-2 py-1 text-[10px] font-bold text-sky-700 dark:text-sky-300 rounded-lg cursor-pointer"
                        title="افزودن ۱ ماه"
                      >
                        +۱ ماه
                      </button>
                      <button
                        type="button"
                        onClick={() => setQuickDueDate(12, 'create')}
                        className="neu-btn px-2 py-1 text-[10px] font-bold text-emerald-700 dark:text-emerald-300 rounded-lg cursor-pointer"
                        title="افزودن ۱ سال"
                      >
                        +۱ سال
                      </button>
                    </div>
                  </div>
                  <input
                    type="date"
                    value={nextDueDate}
                    onChange={(e) => setNextDueDate(e.target.value)}
                    className="neu-input w-full px-3.5 py-2.5 rounded-xl text-xs sm:text-sm dir-ltr text-right text-slate-800 dark:text-slate-100"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  یادداشت و اطلاعات بچ واکسن
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="شماره بچ واکسن، شرکت سازنده، محل تزریق..."
                  className="neu-input w-full px-3.5 py-2.5 rounded-xl text-xs sm:text-sm text-slate-800 dark:text-slate-100"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-200/50 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="neu-btn px-4 py-2.5 text-xs font-semibold rounded-xl text-slate-600 dark:text-slate-400 cursor-pointer"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="neu-btn-primary px-5 py-2.5 rounded-xl text-xs font-bold disabled:opacity-50 cursor-pointer"
                >
                  {saving ? 'در حال ثبت...' : 'ثبت واکسیناسیون'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
