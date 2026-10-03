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
      <div className="bg-white rounded-2xl sm:rounded-3xl max-w-xl w-full p-4 sm:p-6 max-h-[92vh] overflow-y-auto shadow-2xl border border-slate-200 text-right flex flex-col">
        {/* Action Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 print:hidden">
          <div className="flex items-center gap-2">
            <h2 className="text-base sm:text-lg font-bold text-slate-800">شناسنامه دیجیتال سلامت حیوان</h2>
            <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-semibold">رسمی</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-sm transition-all cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>چاپ شناسنامه</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Passport Printable Area */}
        <div className="mt-4 p-4 sm:p-6 rounded-2xl border-2 border-emerald-600/30 bg-gradient-to-b from-emerald-50/30 via-white to-slate-50 relative overflow-hidden shadow-xs">
          {/* Watermark / Seal */}
          <div className="absolute -left-12 -bottom-12 opacity-5 pointer-events-none">
            <PawPrint className="w-64 h-64 text-emerald-900" />
          </div>

          {/* Header of Passport */}
          <div className="flex items-center justify-between pb-4 border-b border-emerald-100">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white shadow-md shadow-emerald-500/20 shrink-0">
                <Stethoscope className="w-7 h-7" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-800">کلینیک تخصصی دامپزشکی</h3>
                <p className="text-[11px] text-slate-500 font-medium">شناسنامه بهداشتی و سلامت حیوانات خانگی</p>
              </div>
            </div>
            <div className="text-left dir-ltr">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">PASS-ID</span>
              <span className="text-xs font-mono font-bold text-emerald-700">IR-VET-{toPersianDigits(1000 + pet.id)}</span>
            </div>
          </div>

          {/* Pet Profile Details */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 my-5 p-3.5 bg-white rounded-xl border border-slate-200/80 shadow-2xs text-xs">
            <div>
              <span className="text-[11px] text-slate-400 block mb-0.5">نام حیوان:</span>
              <span className="font-bold text-slate-800 text-sm">{pet.name}</span>
            </div>
            <div>
              <span className="text-[11px] text-slate-400 block mb-0.5">گونه / نژاد:</span>
              <span className="font-semibold text-slate-700">{pet.species} {pet.breed ? `(${pet.breed})` : ''}</span>
            </div>
            <div>
              <span className="text-[11px] text-slate-400 block mb-0.5">جنسیت:</span>
              <span className="font-semibold text-slate-700">{pet.gender === 'male' ? 'نر (Male)' : 'ماده (Female)'}</span>
            </div>
            <div>
              <span className="text-[11px] text-slate-400 block mb-0.5">تاریخ تولد:</span>
              <span className="font-semibold text-slate-700">
                {pet.birth_date ? formatShamsi(pet.birth_date, 'short') : 'نامشخص'}
              </span>
            </div>
            <div>
              <span className="text-[11px] text-slate-400 block mb-0.5">وزن ثبت‌شده:</span>
              <span className="font-bold text-emerald-700">
                {pet.weight ? `${toPersianDigits(pet.weight)} کیلوگرم` : 'نامشخص'}
              </span>
            </div>
            <div>
              <span className="text-[11px] text-slate-400 block mb-0.5">صاحب حیوان:</span>
              <span className="font-semibold text-slate-700 truncate block">
                {pet.owner ? `${pet.owner.first_name} ${pet.owner.last_name}` : 'سرپرست رسمی'}
              </span>
            </div>
          </div>

          {/* Vaccines Section */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Syringe className="w-4 h-4 text-emerald-600" />
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                سوابق رسمی واکسیناسیون
              </h4>
            </div>

            {loading ? (
              <p className="text-xs text-slate-400 py-3 text-center">در حال استعلام واکسن‌ها...</p>
            ) : vaccines.length === 0 ? (
              <p className="text-xs text-slate-400 p-3 bg-white rounded-lg border border-slate-100 text-center">
                هنوز واکسیناسیونی برای این حیوان در سامانه ثبت نشده است.
              </p>
            ) : (
              <div className="space-y-1.5">
                {vaccines.map((v) => (
                  <div
                    key={v.id}
                    className="flex items-center justify-between p-2.5 bg-white rounded-xl border border-slate-100 text-xs shadow-2xs"
                  >
                    <div>
                      <span className="font-bold text-slate-800">{v.vaccine_name}</span>
                      <span className="text-[11px] text-slate-400 mr-2">
                        تزریق: {formatShamsi(v.vaccination_date, 'short')}
                      </span>
                    </div>
                    <div>
                      {v.status === 'overdue' ? (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-800">
                          سررسید گذشته
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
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
          <div className="mt-6 pt-4 border-t border-emerald-100 flex items-center justify-between text-[11px] text-slate-400">
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>تاییدیه سامانه پرونده الکترونیک سلامت دامپزشکی</span>
            </div>
            <div className="font-mono text-[10px] text-slate-400">
              VERIFIED-HEALTH-PASS
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
