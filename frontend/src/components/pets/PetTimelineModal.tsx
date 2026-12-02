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
      <div className="neu-flat rounded-3xl max-w-2xl w-full p-5 sm:p-6 max-h-[90vh] overflow-hidden flex flex-col text-right transition-colors">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-200/50 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base sm:text-lg font-bold text-slate-800 dark:text-slate-100">
                خط زمانی تاریخچه سلامت و بالینی
              </h2>
              <span className="px-2.5 py-1 rounded-xl text-xs font-bold bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
                {pet.name} - {pet.species}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-500 mt-1">
              ترتیب زمانی کلیه معاینات، واکسیناسیون و نوبت‌های ثبت‌شده
            </p>
          </div>
          <button
            onClick={onClose}
            className="neu-btn p-1.5 text-slate-500 hover:text-slate-600 dark:hover:text-slate-200 rounded-xl transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Timeline Body */}
        <div className="flex-1 overflow-y-auto py-4 px-1 sm:px-3">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-16 gap-3">
              <div className="w-8 h-8 border-3 border-emerald-600 border-t-transparent rounded-full animate-spin" />
              <span className="text-xs text-slate-500 dark:text-slate-500">در حال تدوین خط زمانی سلامت...</span>
            </div>
          ) : events.length === 0 ? (
            <div className="text-center py-12 bg-slate-500/5 dark:bg-slate-500/10 border border-slate-500/15 rounded-2xl p-6">
              <Clock className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
              <p className="text-sm font-bold text-slate-700 dark:text-slate-200">هیچ سابقه‌ای برای این حیوان یافت نشد</p>
              <p className="text-xs text-slate-500 dark:text-slate-500 mt-1">پس از ثبت ویزیت یا واکسن، سوابق در این تایم‌لاین لیست خواهند شد.</p>
            </div>
          ) : (
            <div className="relative border-r-2 border-emerald-500/30 dark:border-emerald-500/20 mr-4 sm:mr-6 space-y-5 pr-6 sm:pr-8 py-2">
              {events.map((event) => {
                const isRecord = event.type === 'record';
                const isVaccine = event.type === 'vaccine';

                return (
                  <div key={event.id} className="relative group">
                    {/* Timeline Node Icon */}
                    <div
                      className={`absolute -right-[35px] sm:-right-[43px] top-1.5 w-7 h-7 sm:w-8 sm:h-8 rounded-xl flex items-center justify-center text-white neu-icon-box shadow-xs ${
                        isRecord
                          ? 'text-teal-600 dark:text-teal-400'
                          : isVaccine
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-sky-600 dark:text-sky-400'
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
                    <div className="neu-flat-sm p-4 rounded-2xl transition-all">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                        <span className="text-xs font-bold text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-slate-500 dark:text-slate-500" />
                          {formatShamsi(event.date, 'long')}
                        </span>
                        {event.badge && (
                          <span
                            className="neu-inset px-2.5 py-0.5 rounded-xl text-[11px] font-bold text-slate-700 dark:text-slate-300"
                          >
                            {event.badge.text}
                          </span>
                        )}
                      </div>

                      <h4 className="text-sm sm:text-base font-bold text-slate-800 dark:text-slate-100 leading-snug">
                        {event.title}
                      </h4>

                      {event.subtitle && (
                        <p className="text-xs text-slate-600 dark:text-slate-300 mt-2 font-medium neu-inset p-2.5 rounded-xl leading-relaxed">
                          {event.subtitle}
                        </p>
                      )}

                      {event.details && (
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1.5 italic">
                          {event.details}
                        </p>
                      )}

                      {event.doctor && (
                        <div className="mt-2.5 pt-2 border-t border-slate-200/50 dark:border-slate-800 flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
                          <User className="w-3.5 h-3.5 text-slate-500 dark:text-slate-500" />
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
        <div className="pt-3 border-t border-slate-200/50 dark:border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="neu-btn px-5 py-2.5 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300 cursor-pointer"
          >
            بستن
          </button>
        </div>
      </div>
    </div>
  );
};
