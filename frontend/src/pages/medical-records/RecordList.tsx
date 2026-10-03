import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { clinicService } from '../../services/clinic.service';
import { MedicalRecord, Pet, Appointment, VeterinarianProfile } from '../../types';
import { useAuth } from '../../hooks/useAuth';
import { FileText, Plus, Calendar, User, Pill, X, AlertCircle, Sparkles } from 'lucide-react';
import { formatShamsi, toPersianDigits } from '../../utils/date';
import { AIAssistantModal } from '../../components/ai/AIAssistantModal';

export const RecordList: React.FC = () => {
  const { role } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [loading, setLoading] = useState(true);

  // متغیرهای فرم مودال
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAIModalOpen, setIsAIModalOpen] = useState(false);
  const [pets, setPets] = useState<Pet[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [vets, setVets] = useState<VeterinarianProfile[]>([]);
  const [selectedPetId, setSelectedPetId] = useState<number | ''>('');
  const [selectedApptId, setSelectedApptId] = useState<number | ''>('');
  const [selectedVetId, setSelectedVetId] = useState<number | ''>('');
  const [symptoms, setSymptoms] = useState('');
  const [diagnosis, setDiagnosis] = useState('');
  const [treatment, setTreatment] = useState('');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const loadRecords = async () => {
    try {
      const data = await clinicService.getMedicalRecords();
      setRecords(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRecords();
  }, []);

  const openCreateModal = async (prePetId?: number, preApptId?: number) => {
    setFormError(null);
    setSelectedPetId('');
    setSelectedApptId('');
    setSelectedVetId('');
    setSymptoms('');
    setDiagnosis('');
    setTreatment('');
    setNotes('');

    try {
      const promises: [Promise<Pet[]>, Promise<Appointment[]>, Promise<VeterinarianProfile[]>?] = [
        clinicService.getPets(),
        clinicService.getAppointments({ status: 'confirmed' }),
      ];
      if (role === 'admin') {
        promises.push(clinicService.getVeterinarians());
      }
      const [fetchedPets, fetchedAppts, fetchedVets] = await Promise.all(promises);
      setPets(fetchedPets);
      setAppointments(fetchedAppts);
      if (fetchedVets) {
        setVets(fetchedVets);
        if (fetchedVets.length > 0) setSelectedVetId(fetchedVets[0].id);
      }

      if (prePetId && fetchedPets.some(p => p.id === prePetId)) {
        setSelectedPetId(prePetId);
      } else if (fetchedPets.length > 0) {
        setSelectedPetId(fetchedPets[0].id);
      }

      if (preApptId) {
        setSelectedApptId(preApptId);
      }

      setIsModalOpen(true);
    } catch (err) {
      console.error(err);
      alert('خطا در بارگذاری فهرست بیماران یا نوبت‌های تأییدشده.');
    }
  };

  useEffect(() => {
    if (searchParams.get('new') === 'true') {
      const pId = searchParams.get('pet_id');
      const aId = searchParams.get('appointment_id');
      openCreateModal(pId ? Number(pId) : undefined, aId ? Number(aId) : undefined);
    }
  }, [searchParams]);

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPetId) {
      setFormError('لطفاً بیمار را انتخاب فرمایید.');
      return;
    }
    if (role === 'admin' && !selectedVetId) {
      setFormError('لطفاً دامپزشک معاینه‌کننده را مشخص فرمایید.');
      return;
    }
    setFormError(null);
    setSaving(true);

    try {
      await clinicService.createMedicalRecord({
        pet_id: Number(selectedPetId),
        veterinarian_id: role === 'admin' && selectedVetId ? Number(selectedVetId) : undefined,
        appointment_id: selectedApptId ? Number(selectedApptId) : null,
        symptoms,
        diagnosis,
        treatment,
        notes: notes || undefined,
      });
      setIsModalOpen(false);
      loadRecords();
    } catch (err: any) {
      setFormError(err.response?.data?.detail || 'ذخیره پرونده درمانی با خطا مواجه شد.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">پرونده‌های پزشکی و بالینی (EMR)</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">شرح‌حال، علائم بالینی، تشخیص‌های قطعی، طرح درمان و سوابق دارویی بیماران</p>
        </div>
        <div className="flex items-center gap-2.5">
          {(role === 'veterinarian' || role === 'admin') && (
            <>
              <button
                onClick={() => setIsAIModalOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-500/20 cursor-pointer transition-all active:scale-[0.98]"
              >
                <Sparkles className="w-4 h-4 animate-pulse" />
                <span>دستیار هوشمند بالینی</span>
              </button>
              <button
                onClick={() => openCreateModal()}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-600/20 cursor-pointer transition-all active:scale-[0.98]"
              >
                <Plus className="w-4 h-4" />
                <span>ثبت پرونده بالینی جدید</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Record cards */}
      {loading ? (
        <div className="flex items-center justify-center p-12">
          <div className="w-8 h-8 border-3 border-emerald-600 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : records.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 p-12 rounded-3xl border border-slate-200/80 dark:border-slate-800 text-center transition-colors">
          <div className="w-16 h-16 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto mb-4">
            <FileText className="w-8 h-8" />
          </div>
          <h3 className="font-bold text-slate-800 dark:text-slate-100 text-base mb-1">پرونده‌ای ثبت نشده است</h3>
          <p className="text-xs text-slate-400 dark:text-slate-500 max-w-sm mx-auto">
            پس از هر ویزیت درمانی، تشخیص‌های بالینی و اقدامات درمانی دامپزشک در این بخش ثبت و نگهداری می‌شوند.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {records.map((rec) => (
            <div
              key={rec.id}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 shadow-xs hover:shadow-md transition-all"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100 dark:border-slate-800 mb-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-1.5">
                    <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">پرونده #{toPersianDigits(rec.id)}</span>
                    {rec.pet && (
                      <span className="text-xs font-bold text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-0.5 rounded-lg border border-emerald-200 dark:border-emerald-800/60">
                        بیمار: {rec.pet.name} ({rec.pet.species} {rec.pet.breed ? `• ${rec.pet.breed}` : ''})
                      </span>
                    )}
                    {rec.appointment_id && (
                      <span className="text-[11px] font-semibold px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-md">
                        متصل به نوبت #{toPersianDigits(rec.appointment_id)}
                      </span>
                    )}
                  </div>
                  <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 mt-1">{rec.diagnosis}</h3>
                </div>

                <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-slate-400 dark:text-slate-500 shrink-0" />
                    <span>تاریخ ویزیت: {formatShamsi(rec.visit_date, 'long')}</span>
                  </div>
                  <div className="flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-300">
                    <User className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span>
                      دکتر {rec.veterinarian?.first_name} {rec.veterinarian?.last_name}
                    </span>
                  </div>
                </div>
              </div>

              {/* Clinical Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4 text-sm">
                <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-100 dark:border-slate-800">
                  <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-1">
                    علائم و مشاهدات بالینی
                  </span>
                  <p className="text-slate-700 dark:text-slate-200 leading-relaxed">{rec.symptoms}</p>
                </div>

                <div className="bg-emerald-50/50 dark:bg-emerald-950/30 p-4 rounded-xl border border-emerald-100 dark:border-emerald-800/40">
                  <span className="text-xs font-bold text-emerald-800 dark:text-emerald-300 uppercase tracking-wider block mb-1">
                    طرح درمان و پروسیجر انجام‌شده
                  </span>
                  <p className="text-emerald-950 dark:text-emerald-200 leading-relaxed">{rec.treatment}</p>
                </div>
              </div>

              {rec.notes && (
                <p className="text-xs text-slate-500 dark:text-slate-400 italic mb-4 bg-slate-50 dark:bg-slate-800/50 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800">
                  توصیه‌های بالینی: «{rec.notes}»
                </p>
              )}

              {/* Linked Prescriptions */}
              {rec.prescriptions && rec.prescriptions.length > 0 && (
                <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-2 mb-2">
                    <Pill className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0" />
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                      اقلام دارویی تجویزی ({toPersianDigits(rec.prescriptions.length)})
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {rec.prescriptions.map((p) => (
                      <div key={p.id} className="p-3 bg-purple-50/40 dark:bg-purple-950/30 border border-purple-100 dark:border-purple-800/40 rounded-xl text-xs">
                        <span className="font-bold text-purple-900 dark:text-purple-300 block">{p.medicine_name} - {p.dosage}</span>
                        <span className="text-slate-600 dark:text-slate-400">{p.frequency} • طول دوره: {p.duration}</span>
                        {p.instructions && <p className="text-slate-500 dark:text-slate-400 mt-1 italic">دستور: {p.instructions}</p>}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {(role === 'veterinarian' || role === 'admin') && (
                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                  <button
                    onClick={() => navigate(`/prescriptions?record_id=${rec.id}&new=true`)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-purple-50 dark:bg-purple-950/40 hover:bg-purple-100 dark:hover:bg-purple-900/60 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800/50 rounded-xl text-xs font-semibold cursor-pointer transition-colors"
                  >
                    <Pill className="w-3.5 h-3.5" />
                    <span>+ صدور داروی جدید برای این پرونده</span>
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 z-50 animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-2xl sm:rounded-3xl max-w-lg w-full p-4 sm:p-6 max-h-[92vh] overflow-y-auto shadow-2xl border border-slate-200/80 dark:border-slate-800 animate-in zoom-in-95 duration-150 text-right transition-colors">
            <div className="flex items-center justify-between pb-3 sm:pb-4 border-b border-slate-100 dark:border-slate-800 mb-4">
              <h2 className="text-base sm:text-lg font-bold text-slate-800 dark:text-slate-100">ثبت پرونده پزشکی و بالینی</h2>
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

            <form onSubmit={handleCreateSubmit} className="space-y-4">
              {role === 'admin' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">دامپزشک معاینه‌کننده *</label>
                  <select
                    required
                    value={selectedVetId}
                    onChange={(e) => setSelectedVetId(e.target.value === '' ? '' : Number(e.target.value))}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-right text-slate-800 dark:text-slate-100"
                  >
                    <option value="">-- انتخاب دامپزشک معالج --</option>
                    {vets.map((v) => (
                      <option key={v.id} value={v.id}>
                        دکتر {v.first_name} {v.last_name} ({v.specialty})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">انتخاب بیمار (حیوان) *</label>
                <select
                  required
                  value={selectedPetId}
                  onChange={(e) => setSelectedPetId(Number(e.target.value))}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-right text-slate-800 dark:text-slate-100"
                >
                  {pets.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.species} {p.breed ? `• ${p.breed}` : ''})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  اتصال به نوبت مراجعه (اختیاری - نوبت را انجام‌شده علامت‌گذاری می‌کند)
                </label>
                <select
                  value={selectedApptId}
                  onChange={(e) => setSelectedApptId(e.target.value === '' ? '' : Number(e.target.value))}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-slate-800 dark:text-slate-100"
                >
                  <option value="">بدون نوبت قبلی (ویزیت اورژانسی یا حضوری)</option>
                  {appointments.map((a) => (
                    <option key={a.id} value={a.id}>
                      نوبت #{toPersianDigits(a.id)} - {a.reason} ({formatShamsi(a.appointment_date, 'short')})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">علائم و شرح‌حال بیمار *</label>
                  <button
                    type="button"
                    onClick={() => setIsAIModalOpen(true)}
                    className="inline-flex items-center gap-1.5 text-xs text-indigo-600 dark:text-indigo-400 hover:underline font-bold cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>دستیار هوشمند برای تشخیص</span>
                  </button>
                </div>
                <textarea
                  rows={2}
                  required
                  value={symptoms}
                  onChange={(e) => setSymptoms(e.target.value)}
                  placeholder="مثال: تب، بی‌حالی، سرفه، ترشحات چشمی..."
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-slate-800 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">تشخیص قطعی / بالینی *</label>
                <input
                  type="text"
                  required
                  value={diagnosis}
                  onChange={(e) => setDiagnosis(e.target.value)}
                  placeholder="مثال: عفونت حاد دستگاه تنفسی فوقانی"
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-slate-800 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">طرح درمان و پروسیجر انجام‌شده *</label>
                <textarea
                  rows={2}
                  required
                  value={treatment}
                  onChange={(e) => setTreatment(e.target.value)}
                  placeholder="مثال: تزریق آنتی‌بیوتیک، سرم‌تراپی، شستشوی موضعی..."
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-slate-800 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">یادداشت پیگیری و توصیه مراقبتی</label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="مثال: ویزیت مجدد پس از ۵ روز در صورت عدم بهبود علائم"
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
                  {saving ? 'در حال ذخیره‌سازی...' : 'ثبت پرونده پزشکی'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* AI Clinical Assistant Modal */}
      <AIAssistantModal
        isOpen={isAIModalOpen}
        onClose={() => setIsAIModalOpen(false)}
        pets={pets}
        selectedPetId={selectedPetId ? Number(selectedPetId) : undefined}
        onApplyToEMR={(findings) => {
          setDiagnosis(findings.diagnosis);
          setTreatment(findings.treatment);
          if (findings.notes) setNotes(findings.notes);
          if (!isModalOpen) {
            setIsModalOpen(true);
          }
        }}
      />
    </div>
  );
};

