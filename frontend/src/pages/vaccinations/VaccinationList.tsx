import React, { useEffect, useState } from 'react';
import { clinicService } from '../../services/clinic.service';
import { Vaccination, Pet } from '../../types';
import { useAuth } from '../../hooks/useAuth';
import { Syringe, Plus, AlertTriangle, CheckCircle2, Clock, X, AlertCircle, Trash2 } from 'lucide-react';
import { formatShamsi } from '../../utils/date';

export const VaccinationList: React.FC = () => {
  const { role } = useAuth();
  const [vaccinations, setVaccinations] = useState<Vaccination[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');

  // متغیرهای فرم ثبت واکسیناسیون
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [pets, setPets] = useState<Pet[]>([]);
  const [selectedPetId, setSelectedPetId] = useState<number | ''>('');
  const [vaccineName, setVaccineName] = useState('');
  const [adminDate, setAdminDate] = useState(new Date().toISOString().split('T')[0]);
  const [nextDueDate, setNextDueDate] = useState('');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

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
      setIsModalOpen(true);
    } catch (err) {
      console.error(err);
      alert('خطا در دریافت لیست بیماران.');
    }
  };

  const setQuickDueDate = (months: number) => {
    const base = adminDate ? new Date(adminDate) : new Date();
    base.setMonth(base.getMonth() + months);
    setNextDueDate(base.toISOString().split('T')[0]);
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
      setIsModalOpen(false);
      loadVaccinations();
    } catch (err: any) {
      setFormError(err.response?.data?.detail || 'ثبت واکسیناسیون با خطا مواجه شد.');
    } finally {
      setSaving(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold rounded-full bg-emerald-100 text-emerald-800">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>تکمیل‌شده و معتبر</span>
          </span>
        );
      case 'upcoming':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold rounded-full bg-sky-100 text-sky-800">
            <Clock className="w-3.5 h-3.5" />
            <span>موعد نزدیک تزریق</span>
          </span>
        );
      case 'overdue':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold rounded-full bg-rose-100 text-rose-800">
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>معوق و منقضی‌شده</span>
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">دفترچه و سوابق واکسیناسیون</h1>
          <p className="text-sm text-slate-500 mt-0.5">ردگیری ایمن‌سازی دوره‌ای، هشدارهای نوبت یادآور و مراقبت‌های پیشگیرانه</p>
        </div>
        {(role === 'veterinarian' || role === 'admin') && (
          <button
            onClick={() => openCreateModal()}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-600/20 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>ثبت واکسیناسیون جدید</span>
          </button>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="flex bg-white p-1 rounded-2xl border border-slate-200 shadow-sm w-fit">
        <button
          onClick={() => setStatusFilter('')}
          className={`px-4 py-1.5 text-xs font-bold rounded-xl transition-all cursor-pointer ${
            statusFilter === '' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          همه واکسن‌ها
        </button>
        <button
          onClick={() => setStatusFilter('upcoming')}
          className={`px-4 py-1.5 text-xs font-bold rounded-xl transition-all cursor-pointer ${
            statusFilter === 'upcoming' ? 'bg-sky-600 text-white shadow-sm' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          موعد نزدیک
        </button>
        <button
          onClick={() => setStatusFilter('overdue')}
          className={`px-4 py-1.5 text-xs font-bold rounded-xl transition-all cursor-pointer ${
            statusFilter === 'overdue' ? 'bg-rose-600 text-white shadow-sm' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          معوق و منقضی
        </button>
        <button
          onClick={() => setStatusFilter('completed')}
          className={`px-4 py-1.5 text-xs font-bold rounded-xl transition-all cursor-pointer ${
            statusFilter === 'completed' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          تکمیل‌شده
        </button>
      </div>

      {/* Cards Grid */}
      {loading ? (
        <div className="flex items-center justify-center p-12">
          <div className="w-8 h-8 border-3 border-emerald-600 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : vaccinations.length === 0 ? (
        <div className="bg-white p-12 rounded-3xl border border-slate-200 text-center">
          <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-4">
            <Syringe className="w-8 h-8" />
          </div>
          <h3 className="font-bold text-slate-800 text-base mb-1">واکسنی ثبت نشده است</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            سابقه تزریق واکسن‌ها به همراه موعد نوبت یادآور بعدی پس از ثبت در این بخش قابل پیگیری خواهد بود.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {vaccinations.map((vac) => (
            <div
              key={vac.id}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-bold text-slate-800 text-base leading-tight">{vac.vaccine_name}</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    بیمار: <span className="font-semibold text-slate-700">{vac.pet?.name || 'حیوان'}</span>
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {getStatusBadge(vac.status)}
                  {(role === 'admin' || role === 'veterinarian') && (
                    <button
                      onClick={() => handleDelete(vac.id)}
                      className="p-1 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-lg transition-colors cursor-pointer"
                      title="حذف سابقه واکسیناسیون"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              <div className="space-y-2 text-xs py-3 border-y border-slate-100 my-3">
                <div className="flex items-center justify-between text-slate-600">
                  <span className="text-slate-400">تاریخ تزریق:</span>
                  <span className="font-semibold">{formatShamsi(vac.vaccination_date, 'long')}</span>
                </div>
                <div className="flex items-center justify-between text-slate-600">
                  <span className="text-slate-400">موعد یادآور بعدی:</span>
                  <span className={`font-semibold ${vac.status === 'overdue' ? 'text-rose-600 font-bold' : ''}`}>
                    {vac.next_due_date ? formatShamsi(vac.next_due_date, 'long') : 'ندارد'}
                  </span>
                </div>
                {vac.veterinarian && (
                  <div className="flex items-center justify-between text-slate-600">
                    <span className="text-slate-400">دامپزشک تزریق‌کننده:</span>
                    <span className="font-semibold">
                      دکتر {vac.veterinarian.first_name} {vac.veterinarian.last_name}
                    </span>
                  </div>
                )}
              </div>

              {vac.notes && <p className="text-xs text-slate-500 italic">یادداشت: «{vac.notes}»</p>}
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 z-50">
          <div className="bg-white rounded-2xl sm:rounded-3xl max-w-lg w-full p-4 sm:p-6 max-h-[92vh] overflow-y-auto shadow-2xl border border-slate-100 animate-in fade-in zoom-in-95 duration-150 text-right">
            <div className="flex items-center justify-between pb-3 sm:pb-4 border-b border-slate-100 mb-4">
              <h2 className="text-base sm:text-lg font-bold text-slate-800">ثبت سابقه واکسیناسیون</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="mb-4 p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleCreateSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">انتخاب بیمار (حیوان) *</label>
                <select
                  required
                  value={selectedPetId}
                  onChange={(e) => setSelectedPetId(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-200 px-3 py-2 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-right"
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
                <label className="block text-xs font-semibold text-slate-600 mb-1">نام واکسن *</label>
                <input
                  type="text"
                  required
                  value={vaccineName}
                  onChange={(e) => setVaccineName(e.target.value)}
                  placeholder="مثال: واکسن هاری سه‌ساله (Rabies)، چندگانه سگ (DHPP)..."
                  className="w-full bg-slate-50 border border-slate-200 px-3 py-2 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    تاریخ تزریق * {adminDate && <span className="text-emerald-600 font-normal">({formatShamsi(adminDate, 'short')})</span>}
                  </label>
                  <input
                    type="date"
                    required
                    value={adminDate}
                    onChange={(e) => setAdminDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 px-3 py-2 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dir-ltr text-right"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-semibold text-slate-600">
                      موعد یادآور بعدی
                    </label>
                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={() => setQuickDueDate(1)}
                        className="px-1.5 py-0.5 text-[10px] font-semibold bg-sky-50 text-sky-700 hover:bg-sky-100 rounded cursor-pointer"
                        title="افزودن ۱ ماه"
                      >
                        +۱ ماه
                      </button>
                      <button
                        type="button"
                        onClick={() => setQuickDueDate(12)}
                        className="px-1.5 py-0.5 text-[10px] font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded cursor-pointer"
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
                    className="w-full bg-slate-50 border border-slate-200 px-3 py-2 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dir-ltr text-right"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">یادداشت و اطلاعات بچ واکسن</label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="شماره بچ واکسن، شرکت سازنده، محل تزریق..."
                  className="w-full bg-slate-50 border border-slate-200 px-3 py-2 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-600/20 disabled:opacity-50 cursor-pointer"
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
