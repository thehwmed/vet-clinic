import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { clinicService } from '../../services/clinic.service';
import { Prescription, MedicalRecord } from '../../types';
import { useAuth } from '../../hooks/useAuth';
import { Pill, Plus, X, AlertCircle, Trash2 } from 'lucide-react';
import { formatShamsi, toPersianDigits } from '../../utils/date';

export const PrescriptionList: React.FC = () => {
  const { role } = useAuth();
  const [searchParams] = useSearchParams();
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [loading, setLoading] = useState(true);

  // وضعیت و فیلدهای مودال ثبت نسخه
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [selectedRecordId, setSelectedRecordId] = useState<number | ''>('');
  const [medicineName, setMedicineName] = useState('');
  const [dosage, setDosage] = useState('');
  const [frequency, setFrequency] = useState('هر ۱۲ ساعت');
  const [duration, setDuration] = useState('۷ روز');
  const [instructions, setInstructions] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const loadPrescriptions = async () => {
    try {
      const data = await clinicService.getPrescriptions();
      setPrescriptions(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPrescriptions();
  }, []);

  const openCreateModal = async (preRecordId?: number) => {
    setFormError(null);
    setSelectedRecordId('');
    setMedicineName('');
    setDosage('');
    setFrequency('هر ۱۲ ساعت');
    setDuration('۷ روز');
    setInstructions('');

    try {
      const fetchedRecords = await clinicService.getMedicalRecords();
      setRecords(fetchedRecords);
      if (preRecordId && fetchedRecords.some(r => r.id === preRecordId)) {
        setSelectedRecordId(preRecordId);
      } else if (fetchedRecords.length > 0) {
        setSelectedRecordId(fetchedRecords[0].id);
      }
      setIsModalOpen(true);
    } catch (err) {
      console.error(err);
      alert('خطا در دریافت لیست پرونده‌های پزشکی.');
    }
  };

  useEffect(() => {
    if (searchParams.get('new') === 'true') {
      const recId = searchParams.get('record_id');
      openCreateModal(recId ? Number(recId) : undefined);
    }
  }, [searchParams]);

  const handleDelete = async (id: number) => {
    if (!window.confirm('آیا از حذف این نسخه دارویی اطمینان دارید؟')) return;
    try {
      await clinicService.deletePrescription(id);
      loadPrescriptions();
    } catch (err: any) {
      alert(err.response?.data?.detail || 'خطا در حذف نسخه.');
    }
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRecordId) {
      setFormError('لطفاً پرونده بالینی مربوطه را انتخاب فرمایید.');
      return;
    }
    setFormError(null);
    setSaving(true);

    try {
      await clinicService.createPrescription({
        medical_record_id: Number(selectedRecordId),
        medicine_name: medicineName,
        dosage,
        frequency,
        duration,
        instructions: instructions || undefined,
      });
      setIsModalOpen(false);
      loadPrescriptions();
    } catch (err: any) {
      setFormError(err.response?.data?.detail || 'ثبت نسخه دارویی با خطا مواجه شد.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">نسخه‌های دارویی الکترونیک (Rx)</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">تجویز داروها، دوزهای درمانی، دوره‌های مصرف و توصیه‌های داروسازی بالینی</p>
        </div>
        {(role === 'veterinarian' || role === 'admin') && (
          <button
            onClick={() => openCreateModal()}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-600/20 cursor-pointer transition-all active:scale-[0.98]"
          >
            <Plus className="w-4 h-4" />
            <span>صدور نسخه دارویی جدید</span>
          </button>
        )}
      </div>

      {/* Prescriptions Grid */}
      {loading ? (
        <div className="flex items-center justify-center p-12">
          <div className="w-8 h-8 border-3 border-emerald-600 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : prescriptions.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 p-12 rounded-3xl border border-slate-200/80 dark:border-slate-800 text-center transition-colors">
          <div className="w-16 h-16 rounded-2xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center mx-auto mb-4">
            <Pill className="w-8 h-8" />
          </div>
          <h3 className="font-bold text-slate-800 dark:text-slate-100 text-base mb-1">نسخه‌ای صادر نشده است</h3>
          <p className="text-xs text-slate-400 dark:text-slate-500 max-w-sm mx-auto">
            داروهای تجویزشده توسط پزشکان معالج در خلال ویزیت بیماران در این بخش مستند می‌شوند.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {prescriptions.map((p) => (
            <div
              key={p.id}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
                      <Pill className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-800 dark:text-slate-100 text-base leading-tight">{p.medicine_name}</h3>
                      <span className="text-xs font-semibold text-purple-700 dark:text-purple-300 mt-0.5 block">{p.dosage}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md">
                      نسخه #{toPersianDigits(p.id)}
                    </span>
                    {(role === 'admin' || role === 'veterinarian') && (
                      <button
                        onClick={() => handleDelete(p.id)}
                        className="p-1 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 rounded-lg transition-colors cursor-pointer"
                        title="حذف نسخه"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                {p.medical_record?.pet && (
                  <div className="mb-2">
                    <span className="text-xs font-bold text-purple-900 dark:text-purple-200 bg-purple-50 dark:bg-purple-950/60 border border-purple-200 dark:border-purple-800/60 px-2.5 py-0.5 rounded-lg inline-block">
                      بیمار: {p.medical_record.pet.name} ({p.medical_record.pet.species} {p.medical_record.pet.breed ? `• ${p.medical_record.pet.breed}` : ''})
                    </span>
                  </div>
                )}

                <div className="space-y-1.5 text-xs py-3 border-y border-slate-100 dark:border-slate-800 my-3">
                  <div className="flex justify-between text-slate-600 dark:text-slate-300">
                    <span className="text-slate-400 dark:text-slate-500">فواصل مصرف:</span>
                    <span className="font-semibold">{p.frequency}</span>
                  </div>
                  <div className="flex justify-between text-slate-600 dark:text-slate-300">
                    <span className="text-slate-400 dark:text-slate-500">طول دوره درمان:</span>
                    <span className="font-semibold">{p.duration}</span>
                  </div>
                  {p.medical_record && (
                    <div className="flex justify-between text-slate-600 dark:text-slate-300">
                      <span className="text-slate-400 dark:text-slate-500">تشخیص مرتبط:</span>
                      <span className="font-semibold">{p.medical_record.diagnosis}</span>
                    </div>
                  )}
                </div>

                {p.instructions && (
                  <p className="text-xs text-slate-600 dark:text-slate-300 bg-purple-50/50 dark:bg-purple-950/30 p-2.5 rounded-xl border border-purple-100 dark:border-purple-800/40 italic">
                    دستور مصرف: «{p.instructions}»
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 z-50 animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-2xl sm:rounded-3xl max-w-lg w-full p-4 sm:p-6 max-h-[92vh] overflow-y-auto shadow-2xl border border-slate-200/80 dark:border-slate-800 animate-in zoom-in-95 duration-150 text-right transition-colors">
            <div className="flex items-center justify-between pb-3 sm:pb-4 border-b border-slate-100 dark:border-slate-800 mb-4">
              <h2 className="text-base sm:text-lg font-bold text-slate-800 dark:text-slate-100">صدور نسخه الکترونیک جدید</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 cursor-pointer p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="mb-4 p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs rounded-xl flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleCreateSubmit} className="space-y-3.5 sm:space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">انتخاب پرونده بالینی ویزیت *</label>
                <select
                  required
                  value={selectedRecordId}
                  onChange={(e) => setSelectedRecordId(Number(e.target.value))}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-right text-slate-800 dark:text-slate-100"
                >
                  {records.map((r) => (
                    <option key={r.id} value={r.id}>
                      پرونده #{toPersianDigits(r.id)} {r.pet ? `• بیمار: ${r.pet.name} (${r.pet.species})` : ''} - تشخیص: {r.diagnosis} ({formatShamsi(r.visit_date, 'short')})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">نام دارو *</label>
                  <input
                    type="text"
                    required
                    value={medicineName}
                    onChange={(e) => setMedicineName(e.target.value)}
                    placeholder="مثال: قطره ملوکسیکام، آموکسی‌سیلین..."
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-slate-800 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">دوز تجویزی *</label>
                  <input
                    type="text"
                    required
                    value={dosage}
                    onChange={(e) => setDosage(e.target.value)}
                    placeholder="مثال: ۲۵۰ میلی‌گرم، ۱ سیسی..."
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-slate-800 dark:text-slate-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">فواصل مصرف *</label>
                  <input
                    type="text"
                    required
                    value={frequency}
                    onChange={(e) => setFrequency(e.target.value)}
                    placeholder="مثال: هر ۸ ساعت، روزانه با غذا..."
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-slate-800 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">طول دوره درمان *</label>
                  <input
                    type="text"
                    required
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    placeholder="مثال: ۵ روز، ۲ هفته..."
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-slate-800 dark:text-slate-100"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">دستور مصرف برای صاحب حیوان</label>
                <textarea
                  rows={2}
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  placeholder="مثال: همراه با غذای تر صبحگاهی مصرف شود، در یخچال نگهداری شود..."
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-slate-800 dark:text-slate-100"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl cursor-pointer transition-colors"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-600/20 disabled:opacity-50 cursor-pointer transition-all active:scale-[0.98]"
                >
                  {saving ? 'در حال صدور...' : 'تأیید و صدور نسخه'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
