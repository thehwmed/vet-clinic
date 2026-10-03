import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { clinicService } from '../../services/clinic.service';
import { Appointment, Pet, VeterinarianProfile } from '../../types';
import { useAuth } from '../../hooks/useAuth';
import {
  CalendarDays,
  Plus,
  Clock,
  User,
  CheckCircle,
  XCircle,
  X,
  AlertCircle,
  Search,
  FileText,
} from 'lucide-react';
import { formatShamsi, toPersianDigits } from '../../utils/date';
import { CardSkeleton } from '../../components/common/SkeletonLoader';

export const AppointmentList: React.FC = () => {
  const { role } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  // متغیرهای فرم رزرو نوبت جدید
  const [isBookModalOpen, setIsBookModalOpen] = useState(false);
  const [pets, setPets] = useState<Pet[]>([]);
  const [vets, setVets] = useState<VeterinarianProfile[]>([]);
  const [selectedPetId, setSelectedPetId] = useState<number | ''>('');
  const [selectedVetId, setSelectedVetId] = useState<number | ''>('');
  const [apptDate, setApptDate] = useState('');
  const [apptTime, setApptTime] = useState('10:00');
  const [reason, setReason] = useState('');
  const [notes, setNotes] = useState('');
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const loadAppointments = async () => {
    try {
      const data = await clinicService.getAppointments({
        status: statusFilter || undefined,
        search: searchTerm || undefined,
      });
      setAppointments(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAppointments();
  }, [statusFilter]);

  const openBookModal = async (preVetId?: number, prePetId?: number) => {
    setBookingError(null);
    setSelectedPetId('');
    setSelectedVetId('');
    setApptDate(new Date().toISOString().split('T')[0]);
    setApptTime('10:00');
    setReason('');
    setNotes('');

    try {
      const [fetchedPets, fetchedVets] = await Promise.all([
        clinicService.getPets(),
        clinicService.getVeterinarians(),
      ]);
      setPets(fetchedPets);
      setVets(fetchedVets);

      if (prePetId && fetchedPets.some(p => p.id === prePetId)) {
        setSelectedPetId(prePetId);
      } else if (fetchedPets.length > 0) {
        setSelectedPetId(fetchedPets[0].id);
      }

      if (preVetId && fetchedVets.some(v => v.id === preVetId)) {
        setSelectedVetId(preVetId);
      } else if (fetchedVets.length > 0) {
        setSelectedVetId(fetchedVets[0].id);
      }

      setIsBookModalOpen(true);
    } catch (err) {
      console.error(err);
      alert('خطا در دریافت لیست بیماران یا دامپزشکان.');
    }
  };

  useEffect(() => {
    if (searchParams.get('new') === 'true') {
      const paramVetId = searchParams.get('vet_id');
      const paramPetId = searchParams.get('pet_id');
      openBookModal(
        paramVetId ? Number(paramVetId) : undefined,
        paramPetId ? Number(paramPetId) : undefined
      );
    }
  }, [searchParams]);

  const handleBookSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPetId || !selectedVetId) {
      setBookingError('لطفاً بیمار و دامپزشک معالج را مشخص فرمایید.');
      return;
    }
    setBookingError(null);
    setSubmitting(true);

    try {
      const formattedTime = apptTime.length === 5 ? `${apptTime}:00` : apptTime;
      await clinicService.bookAppointment({
        pet_id: Number(selectedPetId),
        veterinarian_id: Number(selectedVetId),
        appointment_date: apptDate,
        appointment_time: formattedTime,
        reason,
        notes: notes || undefined,
      });
      setIsBookModalOpen(false);
      loadAppointments();
    } catch (err: any) {
      setBookingError(err.response?.data?.detail || 'این اسلات زمانی توسط مراجعه‌کننده دیگری رزرو شده است. لطفاً زمان دیگری انتخاب فرمایید.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (id: number, newStatus: string) => {
    try {
      await clinicService.updateAppointmentStatus(id, newStatus);
      loadAppointments();
    } catch (err: any) {
      alert(err.response?.data?.detail || 'خطا در به‌روزرسانی وضعیت نوبت.');
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'confirmed':
        return <span className="px-2.5 py-1 text-xs font-bold rounded-full bg-sky-100 dark:bg-sky-950/60 text-sky-800 dark:text-sky-300 border border-sky-200 dark:border-sky-800/50">تأیید شده</span>;
      case 'completed':
        return <span className="px-2.5 py-1 text-xs font-bold rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/50">انجام شده</span>;
      case 'cancelled':
        return <span className="px-2.5 py-1 text-xs font-bold rounded-full bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 border border-rose-200 dark:border-rose-800/50">لغو شده</span>;
      default:
        return <span className="px-2.5 py-1 text-xs font-bold rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800/50">در انتظار بررسی</span>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">نوبت‌های درمانی کلینیک</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">تقویم مراجعات، رزرو نوبت بدون تداخل زمانی و پیگیری وضعیت ویزیت‌ها</p>
        </div>
        <button
          onClick={() => openBookModal()}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-600/20 cursor-pointer transition-all active:scale-[0.98]"
        >
          <Plus className="w-4 h-4" />
          <span>رزرو نوبت جدید</span>
        </button>
      </div>

      {/* Filter / Search Bar */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-3 transition-colors">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="جستجو بر اساس علت ویزیت، نام بیمار یا دامپزشک..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && loadAppointments()}
              className="w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 pr-10 pl-4 py-2 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-right text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 transition-colors"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="sm:hidden bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-right text-slate-800 dark:text-slate-100"
          >
            <option value="">همه وضعیت‌ها</option>
            <option value="pending">در انتظار بررسی</option>
            <option value="confirmed">تأیید شده</option>
            <option value="completed">انجام شده</option>
            <option value="cancelled">لغو شده</option>
          </select>
        </div>

        {/* Quick Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none text-xs">
          {[
            { label: 'همه نوبت‌ها', value: '' },
            { label: 'در انتظار', value: 'pending' },
            { label: 'تأیید شده', value: 'confirmed' },
            { label: 'انجام شده', value: 'completed' },
            { label: 'لغو شده', value: 'cancelled' },
          ].map((tab) => {
            const isActive = statusFilter === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => setStatusFilter(tab.value)}
                className={`px-3 py-1.5 rounded-xl font-medium transition-all shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-slate-900 dark:bg-emerald-600 text-white shadow-xs font-bold'
                    : 'bg-slate-100 dark:bg-slate-800/90 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Appointments List */}
      {loading ? (
        <CardSkeleton count={4} />
      ) : appointments.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 p-12 rounded-3xl border border-slate-200/80 dark:border-slate-800 text-center transition-colors">
          <div className="w-16 h-16 rounded-2xl bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400 flex items-center justify-center mx-auto mb-4">
            <CalendarDays className="w-8 h-8" />
          </div>
          <h3 className="font-bold text-slate-800 dark:text-slate-100 text-base mb-1">نوبتی یافت نشد</h3>
          <p className="text-xs text-slate-400 dark:text-slate-500 max-w-sm mx-auto mb-6">
            در حال حاضر هیچ نوبتی با فیلترهای انتخابی شما در سامانه ثبت نشده است.
          </p>
          <button
            onClick={() => openBookModal()}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold cursor-pointer transition-all"
          >
            ثبت اولین نوبت
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {appointments.map((appt) => (
            <div
              key={appt.id}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
                      نوبت #{toPersianDigits(appt.id)}
                    </span>
                    <h3 className="text-base font-bold text-slate-800 dark:text-slate-100 leading-snug mt-0.5">{appt.reason}</h3>
                  </div>
                  {getStatusBadge(appt.status)}
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs py-2.5 border-y border-slate-100 dark:border-slate-800 my-3">
                  <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                    <Clock className="w-4 h-4 text-slate-400 dark:text-slate-500 shrink-0" />
                    <span>{formatShamsi(appt.appointment_date, 'long')} - ساعت {toPersianDigits(appt.appointment_time)}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                    <User className="w-4 h-4 text-slate-400 dark:text-slate-500 shrink-0" />
                    <span>
                      دکتر {appt.veterinarian?.first_name} {appt.veterinarian?.last_name}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300 col-span-2">
                    <span className="text-slate-400 dark:text-slate-500">بیمار:</span>
                    <span className="font-bold text-slate-700 dark:text-slate-200">
                      {appt.pet?.name} ({appt.pet?.species})
                    </span>
                  </div>
                </div>

                {appt.notes && (
                  <p className="text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800 italic mb-3">
                    توضیحات: {appt.notes}
                  </p>
                )}
              </div>

              {/* Status Action Buttons */}
              <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                {(role === 'veterinarian' || role === 'admin') && (appt.status === 'confirmed' || appt.status === 'pending') && (
                  <button
                    onClick={() => navigate(`/medical-records?pet_id=${appt.pet_id}&appointment_id=${appt.id}&new=true`)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white rounded-xl text-xs font-bold shadow-xs cursor-pointer transition-all active:scale-[0.98]"
                    title="ثبت شرح‌حال و معاینه در پرونده الکترونیک سلامت"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>شروع معاینه و ثبت پرونده</span>
                  </button>
                )}

                {(role === 'veterinarian' || role === 'admin') && appt.status === 'pending' && (
                  <button
                    onClick={() => handleStatusChange(appt.id, 'confirmed')}
                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-sky-50 dark:bg-sky-950/40 hover:bg-sky-100 dark:hover:bg-sky-900/60 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-800/50 rounded-xl text-xs font-semibold cursor-pointer transition-colors"
                  >
                    <CheckCircle className="w-3.5 h-3.5" />
                    <span>تأیید نوبت</span>
                  </button>
                )}

                {(role === 'veterinarian' || role === 'admin') && appt.status === 'confirmed' && (
                  <button
                    onClick={() => handleStatusChange(appt.id, 'completed')}
                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/50 rounded-xl text-xs font-semibold cursor-pointer transition-colors"
                  >
                    <CheckCircle className="w-3.5 h-3.5" />
                    <span>ثبت اتمام ویزیت</span>
                  </button>
                )}

                {appt.status !== 'cancelled' && appt.status !== 'completed' && (
                  <button
                    onClick={() => handleStatusChange(appt.id, 'cancelled')}
                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-900/60 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800/50 rounded-xl text-xs font-semibold cursor-pointer transition-colors"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    <span>لغو نوبت</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Booking Modal */}
      {isBookModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 z-50 animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-2xl sm:rounded-3xl max-w-lg w-full p-4 sm:p-6 max-h-[92vh] overflow-y-auto shadow-2xl border border-slate-200/80 dark:border-slate-800 animate-in zoom-in-95 duration-150 text-right transition-colors">
            <div className="flex items-center justify-between pb-3 sm:pb-4 border-b border-slate-100 dark:border-slate-800 mb-4">
              <h2 className="text-base sm:text-lg font-bold text-slate-800 dark:text-slate-100">رزرو نوبت ویزیت بالینی</h2>
              <button onClick={() => setIsBookModalOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 cursor-pointer p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            {bookingError && (
              <div className="mb-4 p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs rounded-xl flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{bookingError}</span>
              </div>
            )}

            <form onSubmit={handleBookSubmit} className="space-y-3.5 sm:space-y-4">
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
                      {role !== 'pet_owner' && p.owner ? ` | صاحب: ${p.owner.first_name} ${p.owner.last_name}` : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">انتخاب دامپزشک معالج *</label>
                <select
                  required
                  value={selectedVetId}
                  onChange={(e) => setSelectedVetId(Number(e.target.value))}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-slate-800 dark:text-slate-100"
                >
                  {vets.map((v) => (
                    <option key={v.id} value={v.id}>
                      دکتر {v.first_name} {v.last_name} ({v.specialty})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    تاریخ نوبت * {apptDate && <span className="text-emerald-600 dark:text-emerald-400 font-normal">({formatShamsi(apptDate, 'short')})</span>}
                  </label>
                  <input
                    type="date"
                    required
                    value={apptDate}
                    onChange={(e) => setApptDate(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dir-ltr text-right text-slate-800 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">ساعت ویزیت *</label>
                  <select
                    value={apptTime}
                    onChange={(e) => setApptTime(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dir-ltr text-right text-slate-800 dark:text-slate-100"
                  >
                    <option value="09:00">۰۹:۰۰ صبح</option>
                    <option value="09:30">۰۹:۳۰ صبح</option>
                    <option value="10:00">۱۰:۰۰ صبح</option>
                    <option value="10:30">۱۰:۳۰ صبح</option>
                    <option value="11:00">۱۱:۰۰ صبح</option>
                    <option value="11:30">۱۱:۳۰ صبح</option>
                    <option value="14:00">۱۴:۰۰ بعدازظهر</option>
                    <option value="14:30">۱۴:۳۰ بعدازظهر</option>
                    <option value="15:00">۱۵:۰۰ بعدازظهر</option>
                    <option value="15:30">۱۵:۳۰ بعدازظهر</option>
                    <option value="16:00">۱۶:۰۰ بعدازظهر</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">علت مراجعه و علائم بالینی *</label>
                <input
                  type="text"
                  required
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="مثال: چکاپ سالیانه، واکسیناسیون، لنگش پای چپ..."
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-slate-800 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">یادداشت و توضیحات تکمیلی</label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="هرگونه شرح حال یا حساسیت دارویی..."
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-slate-800 dark:text-slate-100"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsBookModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl cursor-pointer transition-colors"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-600/20 disabled:opacity-50 cursor-pointer transition-all active:scale-[0.98]"
                >
                  {submitting ? 'در حال ثبت نوبت...' : 'تأیید و ثبت نهایی نوبت'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
