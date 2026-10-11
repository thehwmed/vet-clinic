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
      <div className="neu-flat rounded-3xl max-w-xl w-full p-4 sm:p-6 max-h-[92vh] overflow-y-auto text-right flex flex-col transition-colors border border-white/80 dark:border-white/5">
        {/* Action Header */}
        <div className="flex items-center justify-between pb-3.5 border-b border-slate-200/60 dark:border-slate-800/80 print:hidden">
          <div className="flex items-center gap-2">
            <h2 className="text-base sm:text-lg font-bold text-slate-800 dark:text-slate-100">شناسنامه دیجیتال سلامت حیوان</h2>
            <span className="text-[11px] px-2.5 py-0.5 rounded-full neu-inset text-emerald-700 dark:text-emerald-400 font-bold border border-emerald-500/20">رسمی</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="neu-btn-primary inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>چاپ شناسنامه</span>
            </button>
            <button
              onClick={onClose}
              className="neu-btn p-2 rounded-xl text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Passport Printable Area */}
        <div className="mt-4 p-4 sm:p-6 rounded-3xl neu-flat-sm border-2 border-emerald-600/30 print:bg-white print:text-black print:shadow-none print:border-emerald-600 relative overflow-hidden transition-colors">
          {/* Watermark / Seal */}
          <div className="absolute -left-12 -bottom-12 opacity-5 pointer-events-none">
            <PawPrint className="w-64 h-64 text-emerald-900 dark:text-emerald-400" />
          </div>

          {/* Header of Passport */}
          <div className="flex items-center justify-between pb-4 border-b border-emerald-500/20">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl neu-icon-box text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                <Stethoscope className="w-6 h-6" />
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
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 my-5 p-4 bg-emerald-500/5 dark:bg-emerald-500/10 border border-emerald-500/15 rounded-2xl text-xs">
            <div>
              <span className="text-[11px] text-slate-400 dark:text-slate-500 block mb-0.5">نام حیوان:</span>
              <span className="font-bold text-slate-800 dark:text-slate-100 text-sm">{pet.name}</span>
            </div>
            <div>
              <span className="text-[11px] text-slate-400 dark:text-slate-500 block mb-0.5">گونه و نژاد:</span>
              <span className="font-semibold text-slate-700 dark:text-slate-200">{pet.species} {pet.breed ? `- ${pet.breed}` : ''}</span>
            </div>
            <div>
              <span className="text-[11px] text-slate-400 dark:text-slate-500 block mb-0.5">جنسیت:</span>
              <span className="font-semibold text-slate-700 dark:text-slate-200">{pet.gender === 'male' ? 'نر' : 'ماده'}</span>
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
            <div className="flex items-center gap-2 mb-2.5">
              <Syringe className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wider">
                سوابق رسمی واکسیناسیون
              </h4>
            </div>

            {loading ? (
              <p className="text-xs text-slate-400 dark:text-slate-500 py-4 text-center bg-slate-500/5 rounded-xl border border-slate-500/10">در حال استعلام واکسن‌ها...</p>
            ) : vaccines.length === 0 ? (
              <p className="text-xs text-slate-400 dark:text-slate-500 p-3.5 bg-slate-500/5 rounded-xl border border-slate-500/10 text-center">
                هنوز واکسیناسیونی برای این حیوان در سامانه ثبت نشده است.
              </p>
            ) : (
              <div className="space-y-2">
                {vaccines.map((v) => (
                  <div
                    key={v.id}
                    className="flex items-center justify-between p-3 neu-flat-sm rounded-xl text-xs border border-white/60 dark:border-white/5"
                  >
                    <div>
                      <span className="font-bold text-slate-800 dark:text-slate-100">{v.vaccine_name}</span>
                      <span className="text-[11px] text-slate-400 dark:text-slate-500 mr-2">
                        تزریق: {formatShamsi(v.vaccination_date, 'short')}
                      </span>
                    </div>
                    <div>
                      {v.status === 'overdue' ? (
                        <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-rose-500/10 text-rose-700 dark:text-rose-400 border border-rose-500/20">
                          سررسید گذشته
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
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
          <div className="mt-6 pt-4 border-t border-emerald-500/20 flex items-center justify-between text-[11px] text-slate-400 dark:text-slate-500">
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
