import React, { useState, useEffect } from 'react';
import {
  X,
  Clock,
  Calendar,
  Syringe,
  FileText,
  User,
} from 'lucide-react';
import { Pet } from '../../types';
import { clinicService } from '../../services/clinic.service';
import { formatShamsi } from '../../utils/date';

interface PetTimelineModalProps {
  pet: Pet | null;
  isOpen: boolean;
  onClose: () => void;
}

interface TimelineEvent {
  id: string;
  type: 'record' | 'vaccine' | 'appointment';
  date: string;
  title: string;
  subtitle?: string;
  doctor?: string;
  badge?: { text: string; color: string };
  details?: string;
}

export const PetTimelineModal: React.FC<PetTimelineModalProps> = ({
  pet,
  isOpen,
  onClose,
}) => {
  const [events, setEvents] = useState<TimelineEvent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isOpen && pet) {
      setLoading(true);
      Promise.all([
        clinicService.getMedicalRecords({ pet_id: pet.id }),
        clinicService.getVaccinations({ pet_id: pet.id }),
        clinicService.getAppointments({ pet_id: pet.id }),
      ])
        .then(([records, vaccines, appts]) => {
          const combined: TimelineEvent[] = [];

          // 1. Records
          records.forEach((r) => {
            combined.push({
              id: `rec-${r.id}`,
              type: 'record',
              date: r.visit_date,
              title: `تشخیص بالینی: ${r.diagnosis}`,
              subtitle: r.treatment ? `طرح درمان: ${r.treatment}` : undefined,
              doctor: r.veterinarian ? `دکتر ${r.veterinarian.first_name} ${r.veterinarian.last_name}` : undefined,
              badge: { text: 'پرونده پزشکی EMR', color: 'bg-teal-100 text-teal-800 border-teal-200' },
              details: r.symptoms ? `علائم اولیه: ${r.symptoms}` : undefined,
            });
          });

          // 2. Vaccines
          vaccines.forEach((v) => {
            const isOverdue = v.status === 'overdue';
            combined.push({
              id: `vac-${v.id}`,
              type: 'vaccine',
              date: v.vaccination_date,
              title: `تزریق واکسن: ${v.vaccine_name}`,
              subtitle: v.next_due_date ? `موعد یادآور بعدی: ${formatShamsi(v.next_due_date, 'long')}` : undefined,
              doctor: v.veterinarian ? `دکتر ${v.veterinarian.first_name} ${v.veterinarian.last_name}` : undefined,
              badge: {
                text: isOverdue ? 'واکسن منقضی' : 'واکسیناسیون معتبر',
                color: isOverdue ? 'bg-rose-100 text-rose-800 border-rose-200' : 'bg-emerald-100 text-emerald-800 border-emerald-200',
              },
              details: v.notes ? `اطلاعات بچ: ${v.notes}` : undefined,
            });
          });

          // 3. Appointments
          appts.forEach((a) => {
            combined.push({
              id: `appt-${a.id}`,
              type: 'appointment',
              date: a.appointment_date,
              title: `نوبت ویزیت: ${a.reason}`,
              doctor: a.veterinarian ? `دکتر ${a.veterinarian.first_name} ${a.veterinarian.last_name}` : undefined,
              badge: {
                text: a.status === 'completed' ? 'ویزیت انجام‌شده' : a.status === 'confirmed' ? 'نوبت تاییدشده' : 'در انتظار بررسی',
                color: a.status === 'completed' ? 'bg-sky-100 text-sky-800 border-sky-200' : 'bg-amber-100 text-amber-800 border-amber-200',
              },
              details: a.notes ? `توضیحات: ${a.notes}` : undefined,
            });
          });

          // Sort by date descending
          combined.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
          setEvents(combined);
        })
        .catch((err) => console.error('Failed to load pet timeline', err))
        .finally(() => setLoading(false));
    }
  }, [isOpen, pet]);

  if (!isOpen || !pet) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-in fade-in">
      <div className="bg-white dark:bg-slate-900 rounded-2xl sm:rounded-3xl max-w-2xl w-full p-4 sm:p-6 max-h-[90vh] overflow-hidden flex flex-col shadow-2xl border border-slate-200/80 dark:border-slate-800 text-right transition-colors">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base sm:text-lg font-bold text-slate-800 dark:text-slate-100">
                تایم‌لاین تاریخچه سلامت و بالینی
              </h2>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60">
                {pet.name} ({pet.species})
              </span>
            </div>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
              ترتیب زمانی کلیه معاینات، واکسیناسیون و نوبت‌های ثبت‌شده
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Timeline Body */}
        <div className="flex-1 overflow-y-auto py-4 px-1 sm:px-3">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-16 gap-3">
              <div className="w-8 h-8 border-3 border-emerald-600 border-t-transparent rounded-full animate-spin" />
              <span className="text-xs text-slate-400 dark:text-slate-500">در حال تدوین خط زمانی سلامت...</span>
            </div>
          ) : events.length === 0 ? (
            <div className="text-center py-12 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200/60 dark:border-slate-800 p-6">
              <Clock className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
              <p className="text-sm font-bold text-slate-700 dark:text-slate-200">هیچ سابقه‌ای برای این حیوان یافت نشد</p>
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">پس از ثبت ویزیت یا واکسن، سوابق در این تایم‌لاین لیست خواهند شد.</p>
            </div>
          ) : (
            <div className="relative border-r-2 border-emerald-200/80 dark:border-emerald-800/60 mr-4 sm:mr-6 space-y-6 pr-6 sm:pr-8 py-2">
              {events.map((event) => {
                const isRecord = event.type === 'record';
                const isVaccine = event.type === 'vaccine';

                return (
                  <div key={event.id} className="relative group">
                    {/* Timeline Node Icon */}
                    <div
                      className={`absolute -right-[35px] sm:-right-[43px] top-1.5 w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-white shadow-sm ring-4 ring-white dark:ring-slate-900 ${
                        isRecord
                          ? 'bg-teal-600'
                          : isVaccine
                          ? 'bg-emerald-600'
                          : 'bg-sky-600'
                      }`}
                    >
                      {isRecord ? (
                        <FileText className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                      ) : isVaccine ? (
                        <Syringe className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                      ) : (
                        <Calendar className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                      )}
                    </div>

                    {/* Card Content */}
                    <div className="bg-white dark:bg-slate-800/90 p-4 rounded-2xl border border-slate-200/90 dark:border-slate-700 shadow-2xs hover:shadow-md transition-all">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                        <span className="text-xs font-bold text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
                          {formatShamsi(event.date, 'long')}
                        </span>
                        {event.badge && (
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${event.badge.color}`}
                          >
                            {event.badge.text}
                          </span>
                        )}
                      </div>

                      <h4 className="text-sm sm:text-base font-bold text-slate-800 dark:text-slate-100 leading-snug">
                        {event.title}
                      </h4>

                      {event.subtitle && (
                        <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 font-medium bg-slate-50 dark:bg-slate-900/60 p-2 rounded-lg">
                          {event.subtitle}
                        </p>
                      )}

                      {event.details && (
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 italic">
                          {event.details}
                        </p>
                      )}

                      {event.doctor && (
                        <div className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-700 flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
                          <User className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
                          <span>دامپزشک: {event.doctor}</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-slate-800 dark:bg-slate-700 hover:bg-slate-900 dark:hover:bg-slate-600 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer active:scale-[0.98]"
          >
            بستن
          </button>
        </div>
      </div>
    </div>
  );
};
