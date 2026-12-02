import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { Stethoscope, Lock, Mail, User, Phone, MapPin, AlertCircle, ArrowLeft } from 'lucide-react';

export const Register: React.FC = () => {
  const [role, setRole] = useState<'pet_owner' | 'veterinarian'>('pet_owner');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [licenseNumber, setLicenseNumber] = useState('');

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const payload: any = {
      email,
      password,
      role,
      first_name: firstName,
      last_name: lastName,
      phone,
    };

    if (role === 'pet_owner') {
      payload.address = address;
    } else {
      payload.specialty = specialty;
      payload.license_number = licenseNumber;
    }

    try {
      await register(payload);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.detail || 'ثبت‌نام با خطا مواجه شد. لطفاً اطلاعات ورودی را بررسی نمایید.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f4f9f6] dark:bg-[#061317] flex items-center justify-center p-4 py-12 transition-colors">
      <div className="max-w-xl w-full">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex w-16 h-16 rounded-2xl neu-icon-box items-center justify-center text-emerald-600 dark:text-emerald-400 mb-4">
            <Stethoscope className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">ایجاد حساب کاربری</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">عضویت در سامانه جامع کلینیک دامپزشکی</p>
        </div>

        {/* Box */}
        <div className="neu-flat rounded-3xl p-8 transition-colors">
          {error && (
            <div className="mb-6 p-4 rounded-2xl bg-rose-50/80 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 flex items-start gap-3 text-rose-700 dark:text-rose-300 text-xs font-medium">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Role Switcher */}
          <div className="neu-inset p-1.5 rounded-2xl mb-6 flex gap-1 transition-colors">
            <button
              type="button"
              onClick={() => setRole('pet_owner')}
              className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                role === 'pet_owner'
                  ? 'neu-btn text-emerald-700 dark:text-emerald-400'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              صاحب حیوان خانگی
            </button>
            <button
              type="button"
              onClick={() => setRole('veterinarian')}
              className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                role === 'veterinarian'
                  ? 'neu-btn text-emerald-700 dark:text-emerald-400'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              دامپزشک معالج
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5">
                  نام
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-500 dark:text-slate-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="مثال: علی"
                    className="w-full neu-input pr-9 pl-3 py-2.5 rounded-xl text-xs sm:text-sm text-slate-800 dark:text-slate-100 placeholder-slate-500 dark:placeholder-slate-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5">
                  نام خانوادگی
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-500 dark:text-slate-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    required
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="مثال: رضایی"
                    className="w-full neu-input pr-9 pl-3 py-2.5 rounded-xl text-xs sm:text-sm text-slate-800 dark:text-slate-100 placeholder-slate-500 dark:placeholder-slate-500"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5">
                  آدرس ایمیل
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-500 dark:text-slate-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="user@example.com"
                    className="w-full neu-input pr-9 pl-3 py-2.5 rounded-xl text-xs sm:text-sm text-left dir-ltr text-slate-800 dark:text-slate-100 placeholder-slate-500 dark:placeholder-slate-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5">
                  شماره تلفن همراه
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-500 dark:text-slate-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="۰۹۱۲۳۴۵۶۷۸۹"
                    className="w-full neu-input pr-9 pl-3 py-2.5 rounded-xl text-xs sm:text-sm text-left dir-ltr text-slate-800 dark:text-slate-100 placeholder-slate-500 dark:placeholder-slate-500"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5">
                کلمه عبور (حداقل ۶ کاراکتر)
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 dark:text-slate-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full neu-input pr-9 pl-3 py-2.5 rounded-xl text-xs sm:text-sm text-left dir-ltr text-slate-800 dark:text-slate-100 placeholder-slate-500 dark:placeholder-slate-500"
                />
              </div>
            </div>

            {role === 'pet_owner' ? (
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5">
                  آدرس محل سکونت (اختیاری)
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-slate-500 dark:text-slate-500 absolute right-3 top-3 pointer-events-none" />
                  <textarea
                    rows={2}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="تهران، خیابان ولیعصر..."
                    className="w-full neu-input pr-9 pl-3 py-2.5 rounded-xl text-xs sm:text-sm text-slate-800 dark:text-slate-100 placeholder-slate-500 dark:placeholder-slate-500"
                  />
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5">
                    تخصص درمانی
                  </label>
                  <input
                    type="text"
                    required
                    value={specialty}
                    onChange={(e) => setSpecialty(e.target.value)}
                    placeholder="مثال: جراحی بافت نرم و ارتوپدی"
                    className="w-full neu-input px-3 py-2.5 rounded-xl text-xs sm:text-sm text-slate-800 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5">
                    شماره نظام دامپزشکی
                  </label>
                  <input
                    type="text"
                    required
                    value={licenseNumber}
                    onChange={(e) => setLicenseNumber(e.target.value)}
                    placeholder="مثال: VET-9821"
                    className="w-full neu-input px-3 py-2.5 rounded-xl text-xs sm:text-sm text-left dir-ltr text-slate-800 dark:text-slate-100"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-3 px-4 neu-btn-primary disabled:opacity-50 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <span>تکمیل ثبت‌نام و ورود</span>
                  <ArrowLeft className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-slate-500 dark:text-slate-400">
            قبلاً حساب کاربری ایجاد کرده‌اید؟{' '}
            <Link to="/login" className="font-bold text-emerald-600 dark:text-emerald-400 hover:underline">
              ورود به سامانه
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
