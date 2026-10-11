import React, { useEffect, useState } from 'react';
import { clinicService } from '../../services/clinic.service';
import { PetOwnerProfile } from '../../types';
import { Users, Phone, MapPin, Search } from 'lucide-react';
import { toPersianDigits } from '../../utils/date';

export const OwnerList: React.FC = () => {
  const [owners, setOwners] = useState<PetOwnerProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const loadOwners = async () => {
    try {
      const data = await clinicService.getPetOwners({ search: search || undefined });
      setOwners(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOwners();
  }, []);

  return (
    <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-200">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-800 dark:text-slate-100">مالکان و مراجعین کلینیک</h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">فهرست مشخصات هویتی و راه‌های ارتباطی صاحبان حیوانات ثبت‌شده در کلینیک</p>
      </div>

      {/* Search */}
      <div className="neu-flat p-4 sm:p-5 rounded-3xl flex items-center transition-colors">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="جستجو بر اساس نام یا شماره تماس مراجعه‌کننده..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && loadOwners()}
            className="neu-input w-full pr-10 pl-4 py-2.5 rounded-xl text-xs sm:text-sm text-right text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500"
          />
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center p-12">
          <div className="w-8 h-8 border-3 border-emerald-600 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : owners.length === 0 ? (
        <div className="neu-flat p-12 rounded-3xl text-center transition-colors">
          <div className="w-16 h-16 rounded-2xl neu-icon-box text-amber-600 dark:text-amber-400 flex items-center justify-center mx-auto mb-4">
            <Users className="w-8 h-8" />
          </div>
          <h3 className="font-bold text-slate-800 dark:text-slate-100 text-base mb-1">صاحب حیوانی یافت نشد</h3>
          <p className="text-xs text-slate-400 dark:text-slate-500 max-w-sm mx-auto">هیچ پرونده مالکی با معیارهای جستجوی شما همخوانی ندارد.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {owners.map((o) => (
            <div
              key={o.id}
              className="neu-flat rounded-3xl p-5 sm:p-6 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 rounded-2xl neu-icon-box text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold text-lg shrink-0">
                    <Users className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-800 dark:text-slate-100 text-base leading-tight">
                      {o.first_name} {o.last_name}
                    </h3>
                    <span className="text-xs text-slate-400 dark:text-slate-500">شناسه پرونده #{toPersianDigits(o.id)}</span>
                  </div>
                </div>

                <div className="neu-inset p-3 sm:p-3.5 rounded-2xl space-y-2 text-xs my-3.5">
                  <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                    <Phone className="w-4 h-4 text-slate-400 dark:text-slate-500 shrink-0" />
                    <span>شماره تماس: <strong className="text-slate-800 dark:text-slate-100 dir-ltr inline-block">{toPersianDigits(o.phone)}</strong></span>
                  </div>
                  {o.address && (
                    <div className="flex items-start gap-2 text-slate-600 dark:text-slate-300">
                      <MapPin className="w-4 h-4 text-slate-400 dark:text-slate-500 shrink-0 mt-0.5" />
                      <span>آدرس: {o.address}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
