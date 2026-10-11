import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { clinicService } from '../../services/clinic.service';
import { VeterinarianProfile } from '../../types';
import { useAuth } from '../../hooks/useAuth';
import { Stethoscope, Plus, Phone, Award, Search, X, AlertCircle, Calendar } from 'lucide-react';
import { toPersianDigits } from '../../utils/date';

export const VetList: React.FC = () => {
  const { role } = useAuth();
  const navigate = useNavigate();
  const [vets, setVets] = useState<VeterinarianProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // متغیرهای فرم ثبت دامپزشک (مخصوص ادمین)
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [licenseNumber, setLicenseNumber] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const loadVets = async () => {
    try {
      const data = await clinicService.getVeterinarians({ search: search || undefined });
      setVets(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadVets();
  }, []);

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSaving(true);

    try {
      await clinicService.createVeterinarian({
        email,
        password,
        first_name: firstName,
        last_name: lastName,
        phone,
        specialty,
        license_number: licenseNumber,
      });
      setIsModalOpen(false);
      loadVets();
    } catch (err: any) {
      setFormError(err.response?.data?.detail || 'ثبت حساب دامپزشک با خطا مواجه شد.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-800 dark:text-slate-100">کادر و متخصصین دامپزشکی</h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">پزشکان دارای پروانه طبابت و تخصص‌های بالینی فعال در کلینیک</p>
        </div>
        {role === 'admin' && (
          <button
            onClick={() => {
              setFormError(null);
              setEmail('');
              setPassword('');
              setFirstName('');
              setLastName('');
              setPhone('');
              setSpecialty('');
              setLicenseNumber('');
              setIsModalOpen(true);
            }}
            className="neu-btn-primary px-4 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-2 cursor-pointer self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>ثبت دامپزشک جدید</span>
          </button>
        )}
      </div>

      {/* Search */}
      <div className="neu-flat p-4 sm:p-5 rounded-3xl flex items-center transition-colors">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="جستجو بر اساس نام، تخصص یا شماره نظام دامپزشکی..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && loadVets()}
            className="neu-input w-full pr-10 pl-4 py-2.5 rounded-xl text-xs sm:text-sm text-right text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500"
          />
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="flex items-center justify-center p-12">
          <div className="w-8 h-8 border-3 border-emerald-600 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : vets.length === 0 ? (
        <div className="neu-flat p-12 rounded-3xl text-center transition-colors">
          <div className="w-16 h-16 rounded-2xl neu-icon-box text-sky-600 dark:text-sky-400 flex items-center justify-center mx-auto mb-4">
            <Stethoscope className="w-8 h-8" />
          </div>
          <h3 className="font-bold text-slate-800 dark:text-slate-100 text-base mb-1">دامپزشکی یافت نشد</h3>
          <p className="text-xs text-slate-400 dark:text-slate-500 max-w-sm mx-auto">هیچ پزشکی با مشخصات جستجوشده تطابق ندارد.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {vets.map((v) => (
            <div
              key={v.id}
              className="neu-flat rounded-3xl p-5 sm:p-6 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-14 h-14 rounded-2xl neu-icon-box text-sky-600 dark:text-sky-400 flex items-center justify-center font-bold text-xl shrink-0">
                    <Stethoscope className="w-7 h-7" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-800 dark:text-slate-100 text-base sm:text-lg leading-tight">
                      دکتر {v.first_name} {v.last_name}
                    </h3>
                    <span className="inline-block mt-1.5 px-2.5 py-1 rounded-xl text-xs font-bold neu-inset text-sky-700 dark:text-sky-300 border border-sky-500/20">
                      {v.specialty}
                    </span>
                  </div>
                </div>

                <div className="neu-inset p-3 sm:p-3.5 rounded-2xl space-y-2 text-xs my-3.5">
                  <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                    <Award className="w-4 h-4 text-slate-400 dark:text-slate-500 shrink-0" />
                    <span>شماره نظام دامپزشکی: <strong className="text-slate-800 dark:text-slate-100 dir-ltr inline-block">{v.license_number}</strong></span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                    <Phone className="w-4 h-4 text-slate-400 dark:text-slate-500 shrink-0" />
                    <span>شماره تماس: <span className="dir-ltr inline-block text-slate-800 dark:text-slate-200">{toPersianDigits(v.phone)}</span></span>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200/50 dark:border-slate-800 flex justify-end">
                <button
                  onClick={() => navigate(`/appointments?vet_id=${v.id}&new=true`)}
                  className="neu-btn inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-emerald-700 dark:text-emerald-300 cursor-pointer"
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>رزرو نوبت با این پزشک</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 z-50 animate-in fade-in">
          <div className="neu-flat rounded-3xl max-w-lg w-full p-5 sm:p-6 animate-in zoom-in-95 duration-150 text-right transition-colors max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 sm:pb-4 border-b border-slate-200/50 dark:border-slate-800 mb-4">
              <h2 className="text-base sm:text-lg font-bold text-slate-800 dark:text-slate-100">ثبت مشخصات دامپزشک جدید</h2>
              <button onClick={() => setIsModalOpen(false)} className="neu-btn p-1.5 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer">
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
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">نام *</label>
                  <input
                    type="text"
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="مثال: حمید"
                    className="neu-input w-full px-3.5 py-2.5 rounded-xl text-xs sm:text-sm text-slate-800 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">نام خانوادگی *</label>
                  <input
                    type="text"
                    required
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="مثال: رادمنش"
                    className="neu-input w-full px-3.5 py-2.5 rounded-xl text-xs sm:text-sm text-slate-800 dark:text-slate-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">آدرس ایمیل *</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="vet@clinic.com"
                    className="neu-input w-full px-3.5 py-2.5 rounded-xl text-xs sm:text-sm text-left dir-ltr text-slate-800 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">کلمه عبور *</label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="neu-input w-full px-3.5 py-2.5 rounded-xl text-xs sm:text-sm text-left dir-ltr text-slate-800 dark:text-slate-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">تخصص درمانی *</label>
                  <input
                    type="text"
                    required
                    value={specialty}
                    onChange={(e) => setSpecialty(e.target.value)}
                    placeholder="مثال: جراحی بافت نرم، طب پرندگان..."
                    className="neu-input w-full px-3.5 py-2.5 rounded-xl text-xs sm:text-sm text-slate-800 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">شماره پروانه نظام *</label>
                  <input
                    type="text"
                    required
                    value={licenseNumber}
                    onChange={(e) => setLicenseNumber(e.target.value)}
                    placeholder="مثال: VET-1403"
                    className="neu-input w-full px-3.5 py-2.5 rounded-xl text-xs sm:text-sm text-left dir-ltr text-slate-800 dark:text-slate-100"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">شماره تلفن همراه *</label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="۰۹۱۲۳۴۵۶۷۸۹"
                  className="neu-input w-full px-3.5 py-2.5 rounded-xl text-xs sm:text-sm text-left dir-ltr text-slate-800 dark:text-slate-100"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-200/50 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="neu-btn px-4 py-2.5 text-xs font-semibold rounded-xl text-slate-600 dark:text-slate-400 cursor-pointer"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="neu-btn-primary px-5 py-2.5 rounded-xl text-xs font-bold disabled:opacity-50 cursor-pointer"
                >
                  {saving ? 'در حال ثبت...' : 'ثبت پزشک در سامانه'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
