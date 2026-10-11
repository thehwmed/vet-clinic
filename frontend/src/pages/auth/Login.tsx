import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { Stethoscope, Lock, Mail, AlertCircle, ArrowLeft } from 'lucide-react';

export const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.detail || 'آدرس ایمیل یا رمز عبور اشتباه است.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-[#edf2f7] dark:bg-[#0b1120] flex items-center justify-center p-4 transition-colors">
      <div className="max-w-md w-full">
        {/* Logo Card */}
        <div className="text-center mb-8">
          <div className="inline-flex w-16 h-16 rounded-2xl neu-icon-box items-center justify-center text-emerald-600 dark:text-emerald-400 mb-4">
            <Stethoscope className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">کلینیک دامپزشکی</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">سامانه جامع پرونده الکترونیک و مدیریت بالینی</p>
        </div>

        {/* Login Box */}
        <div className="neu-flat rounded-3xl p-8 transition-colors">
          <h2 className="text-base font-bold text-slate-800 dark:text-slate-100 mb-6">ورود به حساب کاربری</h2>

          {error && (
            <div className="mb-6 p-4 rounded-2xl bg-rose-50/80 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 flex items-start gap-3 text-rose-700 dark:text-rose-300 text-xs font-medium">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5 uppercase tracking-wider">
                آدرس ایمیل
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full neu-input pr-11 pl-4 py-2.5 rounded-xl text-xs sm:text-sm text-left dir-ltr text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5 uppercase tracking-wider">
                کلمه عبور
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full neu-input pr-11 pl-4 py-2.5 rounded-xl text-xs sm:text-sm text-left dir-ltr text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-3 px-4 neu-btn-primary disabled:opacity-50 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <span>ورود به سامانه</span>
                  <ArrowLeft className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Quick Demo Fill Buttons */}
          <div className="mt-6 pt-6 border-t border-slate-200/60 dark:border-slate-800">
            <span className="block text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2.5 text-center">
              حساب‌های آزمایشی آماده جهت ارزیابی
            </span>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => fillDemo('admin@vetclinic.com', 'Admin123!')}
                className="py-2 px-2 neu-btn text-purple-700 dark:text-purple-300 rounded-xl text-xs font-bold text-center cursor-pointer"
              >
                مدیر سیستم
              </button>
              <button
                type="button"
                onClick={() => fillDemo('vet@vetclinic.com', 'Vet123!')}
                className="py-2 px-2 neu-btn text-emerald-700 dark:text-emerald-300 rounded-xl text-xs font-bold text-center cursor-pointer"
              >
                دامپزشک
              </button>
              <button
                type="button"
                onClick={() => fillDemo('owner@vetclinic.com', 'Owner123!')}
                className="py-2 px-2 neu-btn text-blue-700 dark:text-blue-300 rounded-xl text-xs font-bold text-center cursor-pointer"
              >
                صاحب پت
              </button>
            </div>
          </div>

          <p className="mt-6 text-center text-xs text-slate-500 dark:text-slate-400">
            حساب کاربری ندارید؟{' '}
            <Link to="/register" className="font-bold text-emerald-600 dark:text-emerald-400 hover:underline">
              ثبت‌نام صاحب حیوان جدید
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
