import React, { useState, useEffect } from 'react';
import {
  X,
  Printer,
  ShieldCheck,
  Stethoscope,
  PawPrint,
  Syringe,
} from 'lucide-react';
import { Pet, Vaccination } from '../../types';
import { clinicService } from '../../services/clinic.service';
import { formatShamsi, toPersianDigits } from '../../utils/date';

interface PetPassportModalProps {
  pet: Pet | null;
  isOpen: boolean;
  onClose: () => void;
}

export const PetPassportModal: React.FC<PetPassportModalProps> = ({
  pet,
  isOpen,
  onClose,
}) => {
  const [vaccines, setVaccines] = useState<Vaccination[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isOpen && pet) {
      setLoading(true);
      clinicService
        .getVaccinations({ pet_id: pet.id })
        .then((res) => setVaccines(res))
        .catch((err) => console.error(err))
        .finally(() => setLoading(false));
    }
  }, [isOpen, pet]);

  const handlePrint = () => {
    window.print();
  };

  if (!isOpen || !pet) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-in fade-in">
      <div className="bg-white dark:bg-slate-900 rounded-2xl sm:rounded-3xl max-w-xl w-full p-4 sm:p-6 max-h-[92vh] overflow-y-auto shadow-2xl border border-slate-200/80 dark:border-slate-800 text-right flex flex-col transition-colors">
        {/* Action Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 print:hidden">
          <div className="flex items-center gap-2">
            <h2 className="text-base sm:text-lg font-bold text-slate-800 dark:text-slate-100">شناسنامه دیجیتال سلامت حیوان</h2>
            <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-semibold border border-emerald-200 dark:border-emerald-800/60">رسمی</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-sm transition-all cursor-pointer active:scale-[0.98]"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>چاپ شناسنامه</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl cursor-pointer transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Passport Printable Area */}
        <div className="mt-4 p-4 sm:p-6 rounded-2xl border-2 border-emerald-600/30 bg-gradient-to-b from-emerald-50/30 via-white to-slate-50 dark:from-emerald-950/20 dark:via-slate-900 dark:to-slate-950 print:bg-white print:text-black relative overflow-hidden shadow-xs transition-colors">
          {/* Watermark / Seal */}
          <div className="absolute -left-12 -bottom-12 opacity-5 pointer-events-none">
            <PawPrint className="w-64 h-64 text-emerald-900 dark:text-emerald-400" />
          </div>

          {/* Header of Passport */}
          <div className="flex items-center justify-between pb-4 border-b border-emerald-100 dark:border-emerald-800/40">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white shadow-md shadow-emerald-500/20 shrink-0">
                <Stethoscope className="w-7 h-7" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-800 dark:text-slate-100">کلینیک تخصصی دامپزشکی</h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">شناسنامه بهداشتی و سلامت حیوانات خانگی</p>
              </div>
            </div>
            <div className="text-left dir-ltr">
              <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">PASS-ID</span>
              <span className="text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400">IR-VET-{toPersianDigits(1000 + pet.id)}</span>
            </div>
          </div>

          {/* Pet Profile Details */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 my-5 p-3.5 bg-white dark:bg-slate-800/80 rounded-xl border border-slate-200/80 dark:border-slate-700 shadow-2xs text-xs">
            <div>
              <span className="text-[11px] text-slate-400 dark:text-slate-500 block mb-0.5">نام حیوان:</span>
              <span className="font-bold text-slate-800 dark:text-slate-100 text-sm">{pet.name}</span>
            </div>
            <div>
              <span className="text-[11px] text-slate-400 dark:text-slate-500 block mb-0.5">گونه / نژاد:</span>
              <span className="font-semibold text-slate-700 dark:text-slate-200">{pet.species} {pet.breed ? `(${pet.breed})` : ''}</span>
            </div>
            <div>
              <span className="text-[11px] text-slate-400 dark:text-slate-500 block mb-0.5">جنسیت:</span>
              <span className="font-semibold text-slate-700 dark:text-slate-200">{pet.gender === 'male' ? 'نر (Male)' : 'ماده (Female)'}</span>
            </div>
            <div>
              <span className="text-[11px] text-slate-400 dark:text-slate-500 block mb-0.5">تاریخ تولد:</span>
              <span className="font-semibold text-slate-700 dark:text-slate-200">
                {pet.birth_date ? formatShamsi(pet.birth_date, 'short') : 'نامشخص'}
              </span>
            </div>
            <div>
              <span className="text-[11px] text-slate-400 dark:text-slate-500 block mb-0.5">وزن ثبت‌شده:</span>
              <span className="font-bold text-emerald-700 dark:text-emerald-400">
                {pet.weight ? `${toPersianDigits(pet.weight)} کیلوگرم` : 'نامشخص'}
              </span>
            </div>
            <div>
              <span className="text-[11px] text-slate-400 dark:text-slate-500 block mb-0.5">صاحب حیوان:</span>
              <span className="font-semibold text-slate-700 dark:text-slate-200 truncate block">
                {pet.owner ? `${pet.owner.first_name} ${pet.owner.last_name}` : 'سرپرست رسمی'}
              </span>
            </div>
          </div>

          {/* Vaccines Section */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Syringe className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wider">
                سوابق رسمی واکسیناسیون
              </h4>
            </div>

            {loading ? (
              <p className="text-xs text-slate-400 dark:text-slate-500 py-3 text-center">در حال استعلام واکسن‌ها...</p>
            ) : vaccines.length === 0 ? (
              <p className="text-xs text-slate-400 dark:text-slate-500 p-3 bg-white dark:bg-slate-800/80 rounded-lg border border-slate-100 dark:border-slate-700 text-center">
                هنوز واکسیناسیونی برای این حیوان در سامانه ثبت نشده است.
              </p>
            ) : (
              <div className="space-y-1.5">
                {vaccines.map((v) => (
                  <div
                    key={v.id}
                    className="flex items-center justify-between p-2.5 bg-white dark:bg-slate-800/80 rounded-xl border border-slate-100 dark:border-slate-700 text-xs shadow-2xs"
                  >
                    <div>
                      <span className="font-bold text-slate-800 dark:text-slate-100">{v.vaccine_name}</span>
                      <span className="text-[11px] text-slate-400 dark:text-slate-500 mr-2">
                        تزریق: {formatShamsi(v.vaccination_date, 'short')}
                      </span>
                    </div>
                    <div>
                      {v.status === 'overdue' ? (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 border border-rose-200 dark:border-rose-800/60">
                          سررسید گذشته
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60">
                          معتبر
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Clinic Seal & Validation Footer */}
          <div className="mt-6 pt-4 border-t border-emerald-100 dark:border-emerald-800/40 flex items-center justify-between text-[11px] text-slate-400 dark:text-slate-500">
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>تاییدیه سامانه پرونده الکترونیک سلامت دامپزشکی</span>
            </div>
            <div className="font-mono text-[10px] text-slate-400 dark:text-slate-500">
              VERIFIED-HEALTH-PASS
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
