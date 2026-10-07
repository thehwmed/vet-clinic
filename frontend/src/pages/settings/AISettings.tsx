import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Key,
  Zap,
  Globe,
  Cpu,
  Eye,
  EyeOff,
  CheckCircle,
  AlertCircle,
  Save,
  HelpCircle,
  Activity,
  Layers,
} from 'lucide-react';
import { clinicService } from '../../services/clinic.service';
import {
  ClinicAISettingResponse,
  ClinicAISettingUpdate,
  TestConnectionResponse,
} from '../../types';

export const AISettings: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [settings, setSettings] = useState<ClinicAISettingResponse | null>(null);

  // فرم تنظیمات
  const [provider, setProvider] = useState<'gemini' | 'openai_compatible'>('gemini');
  const [apiKey, setApiKey] = useState('');
  const [modelName, setModelName] = useState('gemini-1.5-flash');
  const [customApiUrl, setCustomApiUrl] = useState('');
  const [isEnabled, setIsEnabled] = useState(true);
  const [showApiKeyText, setShowApiKeyText] = useState(false);

  // فیدبک‌ها
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [testResult, setTestResult] = useState<TestConnectionResponse | null>(null);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    setLoading(true);
    try {
      const data = await clinicService.getClinicAISettings();
      setSettings(data);
      setProvider(data.provider === 'openai_compatible' ? 'openai_compatible' : 'gemini');
      setModelName(data.model_name || 'gemini-1.5-flash');
      setCustomApiUrl(data.custom_api_url || '');
      setIsEnabled(data.is_enabled);
    } catch (err: any) {
      setSaveError(err?.response?.data?.detail || 'خطا در دریافت تنظیمات هوش مصنوعی از سرور');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaveSuccess(null);
    setSaveError(null);

    const payload: ClinicAISettingUpdate = {
      provider,
      model_name: modelName.trim(),
      custom_api_url: provider === 'openai_compatible' ? customApiUrl.trim() || undefined : undefined,
      is_enabled: isEnabled,
    };

    if (apiKey.trim()) {
      payload.api_key = apiKey.trim();
    }

    try {
      const updated = await clinicService.updateClinicAISettings(payload);
      setSettings(updated);
      setApiKey(''); // پاکسازی فیلد پس از ذخیره موفق
      setSaveSuccess('تنظیمات هوش مصنوعی کلینیک با موفقیت در پایگاه داده ذخیره گردید.');
      setTimeout(() => setSaveSuccess(null), 4000);
    } catch (err: any) {
      setSaveError(err?.response?.data?.detail || 'خطا در ذخیره‌سازی تنظیمات در سرور');
    } finally {
      setSaving(false);
    }
  };

  const handleTestConnection = async () => {
    setTesting(true);
    setTestResult(null);
    setSaveError(null);

    // اگر کلید جدید وارد نشده باشد از کلید ذخیره‌شده دیتابیس استفاده می‌شود
    const keyToTest = apiKey.trim() || (settings?.has_api_key ? 'USE_STORED_KEY' : '');

    if (!keyToTest) {
      setSaveError('لطفاً ابتدا یک کلید API وارد فرمایید تا تست اتصال انجام شود.');
      setTesting(false);
      return;
    }

    try {
      const res = await clinicService.testAIConnection({
        provider,
        api_key: keyToTest,
        model_name: modelName.trim() || undefined,
        custom_api_url: provider === 'openai_compatible' ? customApiUrl.trim() || undefined : undefined,
      });
      setTestResult(res);
    } catch (err: any) {
      setTestResult({
        success: false,
        provider,
        model: modelName,
        message: err?.response?.data?.detail || err.message || 'خطا در برقراری ارتباط با ارائه‌دهنده ابری',
      });
    } finally {
      setTesting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-3">
        <div className="w-8 h-8 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin" />
        <p className="text-sm text-slate-500 dark:text-slate-400">در حال دریافت تنظیمات هوش مصنوعی کلینیک...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-2xl bg-gradient-to-l from-indigo-50/80 via-white to-blue-50/80 dark:from-indigo-950/40 dark:via-slate-900 dark:to-blue-950/40 border border-slate-200/80 dark:border-slate-800 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-indigo-600 to-blue-600 flex items-center justify-center text-white shadow-md shadow-indigo-500/20 shrink-0">
            <Sparkles className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">تنظیمات هوش مصنوعی کلینیک</h1>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800">
                مخصوص مدیر سیستم
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              مدیریت متمرکز کلیدهای API، مدل‌های زبانی ابری و دسترسی پرسنل به دستیار بالینی (CDSS)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div
            className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 ${
              settings?.is_enabled && settings?.has_api_key
                ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800'
                : 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                settings?.is_enabled && settings?.has_api_key
                  ? 'bg-emerald-500 animate-pulse'
                  : 'bg-amber-500'
              }`}
            />
            <span>
              {settings?.is_enabled && settings?.has_api_key ? 'سرویس ابری فعال' : 'نیازمند تنظیم کلید'}
            </span>
          </div>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-2 text-xs">
            <span>وضعیت سرویس</span>
            <Activity className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="text-base font-bold text-slate-800 dark:text-slate-100">
            {isEnabled ? 'فعال (مجاز برای پرسنل)' : 'غیرفعال'}
          </div>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-2 text-xs">
            <span>ارائه‌دهنده فعال</span>
            <Globe className="w-4 h-4 text-blue-500" />
          </div>
          <div className="text-base font-bold text-slate-800 dark:text-slate-100">
            {provider === 'gemini' ? 'Google Gemini' : 'OpenAI-Compatible'}
          </div>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-2 text-xs">
            <span>مدل تحلیلی</span>
            <Cpu className="w-4 h-4 text-purple-500" />
          </div>
          <div className="text-base font-bold text-slate-800 dark:text-slate-100 font-mono text-sm truncate">
            {modelName}
          </div>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-2 text-xs">
            <span>کلید اختصاصی</span>
            <Key className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-sm font-bold text-slate-800 dark:text-slate-100 font-mono">
            {settings?.has_api_key ? (
              <span className="text-emerald-600 dark:text-emerald-400">
                {settings.masked_api_key || 'ثبت شده ✓'}
              </span>
            ) : (
              <span className="text-amber-500">ثبت نشده</span>
            )}
          </div>
        </div>
      </div>

      {/* Main Settings Form */}
      <form onSubmit={handleSave} className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-6 shadow-xs">
        <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Layers className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            پیکربندی هوش مصنوعی ابری
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            این تنظیمات به صورت متمرکز در پایگاه داده سرور ذخیره شده و تمامی پزشکان و مراجعین کلینیک به صورت خودکار از آن استفاده می‌کنند.
          </p>
        </div>

        {/* Feedback alerts */}
        {saveSuccess && (
          <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-semibold flex items-center gap-2">
            <CheckCircle className="w-5 h-5 shrink-0" />
            <span>{saveSuccess}</span>
          </div>
        )}

        {saveError && (
          <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-300 text-xs font-semibold flex items-center gap-2">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>{saveError}</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Provider Select */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-2">
              ارائه‌دهنده سرویس (Provider)
            </label>
            <select
              value={provider}
              onChange={(e) => {
                const val = e.target.value as 'gemini' | 'openai_compatible';
                setProvider(val);
                if (val === 'gemini') {
                  setModelName('gemini-1.5-flash');
                } else {
                  setModelName('deepseek-chat');
                  if (!customApiUrl) setCustomApiUrl('https://api.deepseek.com/v1');
                }
              }}
              className="w-full text-sm rounded-xl border border-slate-300 dark:border-slate-700 p-2.5 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            >
              <option value="gemini">Google Gemini (پیشنهادی - سرعت و دقت بالا، سازگار با منطقه)</option>
              <option value="openai_compatible">OpenAI-Compatible (DeepSeek, Groq, OpenRouter, OpenAI)</option>
            </select>
            <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1.5">
              {provider === 'gemini'
                ? 'اتصال مستقیم با کلید اختصاصی Google AI Studio به مدل‌های خانواده Gemini.'
                : 'پشتیبانی از هر ارائه‌دهنده‌ای که ساختار سازگار با OpenAI ChatCompletions را ارائه می‌دهد.'}
            </p>
          </div>

          {/* Model Name */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-2">
              نام مدل هوش مصنوعی (Model Name)
            </label>
            <input
              type="text"
              value={modelName}
              onChange={(e) => setModelName(e.target.value)}
              placeholder={provider === 'gemini' ? 'gemini-1.5-flash' : 'deepseek-chat'}
              className="w-full text-sm rounded-xl border border-slate-300 dark:border-slate-700 p-2.5 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 font-mono focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            />
            <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1.5">
              {provider === 'gemini'
                ? 'مدل‌های پیشنهادی: gemini-1.5-flash یا gemini-2.0-flash'
                : 'مدل‌های پیشنهادی: deepseek-chat یا gpt-4o-mini یا llama-3.3-70b-versatile'}
            </p>
          </div>

          {/* API Key */}
          <div className={provider === 'openai_compatible' ? 'md:col-span-1' : 'md:col-span-2'}>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-2">
              کلید API اختصاصی کلینیک {settings?.has_api_key && <span className="text-emerald-500 font-normal">(کلید قبلاً ثبت شده است)</span>}
            </label>
            <div className="relative">
              <input
                type={showApiKeyText ? 'text' : 'password'}
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder={settings?.has_api_key ? 'جهت جایگزینی کلید قبلی، کلید جدید را وارد فرمایید...' : (provider === 'gemini' ? 'AIzaSy...' : 'sk-...')}
                className="w-full text-sm rounded-xl border border-slate-300 dark:border-slate-700 pl-10 pr-3 p-2.5 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 font-mono focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowApiKeyText(!showApiKeyText)}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                {showApiKeyText ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1.5">
              این کلید منحصراً در سرور کلینیک نگهداری می‌شود و هیچ کاربری امکان مشاهده کامل آن را نخواهد داشت.
            </p>
          </div>

          {/* Custom Base URL (For OpenAI Compatible) */}
          {provider === 'openai_compatible' && (
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-2">
                آدرس سرور API (Base URL)
              </label>
              <input
                type="text"
                value={customApiUrl}
                onChange={(e) => setCustomApiUrl(e.target.value)}
                placeholder="https://api.deepseek.com/v1"
                className="w-full text-sm rounded-xl border border-slate-300 dark:border-slate-700 p-2.5 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 font-mono focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
              <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1.5">
                مثال: https://api.deepseek.com/v1 یا https://api.groq.com/openai/v1
              </p>
            </div>
          )}
        </div>

        {/* Enable / Disable Toggle */}
        <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 dark:bg-slate-850 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/70">
          <div>
            <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block">
              فعال‌سازی هوش مصنوعی ابری برای پزشکان کلینیک
            </span>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              در صورت غیرفعال بودن، سیستم تمامی درخواست‌های دستیار بالینی را با موتور بومی آفلاین پردازش خواهد کرد.
            </span>
          </div>

          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={isEnabled}
              onChange={(e) => setIsEnabled(e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:right-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-slate-600 peer-checked:bg-indigo-600" />
          </label>
        </div>

        {/* Live Test Feedback */}
        {testResult && (
          <div
            className={`p-4 rounded-xl border text-xs flex items-center justify-between gap-3 ${
              testResult.success
                ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
                : 'bg-rose-50 dark:bg-rose-950/50 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200'
            }`}
          >
            <div className="flex items-center gap-2">
              {testResult.success ? (
                <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
              ) : (
                <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
              )}
              <span className="font-semibold">{testResult.message}</span>
            </div>
            {testResult.latency_ms !== undefined && (
              <span className="px-2 py-0.5 rounded bg-white/80 dark:bg-slate-900 font-mono text-[11px] shrink-0">
                پینگ: {testResult.latency_ms}ms
              </span>
            )}
          </div>
        )}

        {/* Form Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
          <button
            type="button"
            onClick={handleTestConnection}
            disabled={testing || (!apiKey.trim() && !settings?.has_api_key)}
            className="px-4 py-2.5 rounded-xl border border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 bg-indigo-50/70 dark:bg-indigo-950/50 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 text-xs font-bold flex items-center gap-2 transition-colors disabled:opacity-50 cursor-pointer"
          >
            {testing ? (
              <>
                <div className="w-4 h-4 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
                <span>در حال تست اتصال با سرور...</span>
              </>
            ) : (
              <>
                <Zap className="w-4 h-4 text-amber-500" />
                <span>تست زنده اتصال با ارائه‌دهنده</span>
              </>
            )}
          </button>

          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white text-xs font-bold shadow-md shadow-indigo-500/20 flex items-center gap-2 transition-all disabled:opacity-50 cursor-pointer"
          >
            {saving ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>در حال ذخیره‌سازی در سرور...</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>ذخیره پیکربندی هوش مصنوعی</span>
              </>
            )}
          </button>
        </div>
      </form>

      {/* Guide & Help Section */}
      <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-850 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800 text-xs space-y-3">
        <h3 className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2 text-sm">
          <HelpCircle className="w-4 h-4 text-indigo-500" />
          راهنمای دریافت کلید API برای مدیریت کلینیک
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-slate-600 dark:text-slate-300 leading-relaxed">
          <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700">
            <h4 className="font-bold text-slate-800 dark:text-slate-200 mb-1 flex items-center gap-1.5">
              <span>Google Gemini (رایگان و پرسرعت)</span>
            </h4>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              با مراجعه به پرتال <b>Google AI Studio</b> به آدرس <span className="font-mono text-indigo-600 dark:text-indigo-400">aistudio.google.com</span> وارد شده و در بخش «Get API key» کلید اختصاصی بسازید. سهمیه رایگان گوگل معمولاً پاسخگوی تمام مراجعات روزانه کلینیک خواهد بود.
            </p>
          </div>

          <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700">
            <h4 className="font-bold text-slate-800 dark:text-slate-200 mb-1 flex items-center gap-1.5">
              <span>DeepSeek یا ارائه‌دهندگان ارزان‌قیمت</span>
            </h4>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              در صورت تمایل به استفاده از DeepSeek، به پنل توسعه‌دهندگان آن به نشانی <span className="font-mono text-indigo-600 dark:text-indigo-400">platform.deepseek.com</span> مراجعه نموده و کلید API بسازید. آدرس پایه را روی <span className="font-mono">https://api.deepseek.com/v1</span> قرار دهید.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
