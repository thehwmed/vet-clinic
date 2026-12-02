import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import {
  Sparkles,
  AlertTriangle,
  CheckCircle,
  Activity,
  X,
  Stethoscope,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  FileText,
  ShieldCheck,
  Key,
  Cpu,
  ShieldAlert,
  Zap,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { clinicService } from '../../services/clinic.service';
import {
  Pet,
  SymptomAnalysisRequest,
  SymptomAnalysisResponse,
  CommonSymptomsResponse,
  PublicAIStatusResponse,
} from '../../types';

interface AIAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
  pets?: Pet[];
  selectedPetId?: number;
  onApplyToEMR?: (findings: { diagnosis: string; treatment: string; notes: string }) => void;
}

export const AIAssistantModal: React.FC<AIAssistantModalProps> = ({
  isOpen,
  onClose,
  pets = [],
  selectedPetId,
  onApplyToEMR,
}) => {
  const { role } = useAuth();
  const navigate = useNavigate();

  const [selectedPet, setSelectedPet] = useState<number | ''>(selectedPetId || '');
  const [species, setSpecies] = useState('سگ');
  const [breed, setBreed] = useState('');
  const [ageMonths, setAgeMonths] = useState<string>('');
  const [weightKg, setWeightKg] = useState<string>('');
  const [gender, setGender] = useState<'male' | 'female'>('male');
  
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [customSymptomInput, setCustomSymptomInput] = useState('');
  const [additionalNotes, setAdditionalNotes] = useState('');
  const [durationDays, setDurationDays] = useState<string>('');
  
  // Vital signs
  const [showVitals, setShowVitals] = useState(false);
  const [tempCelsius, setTempCelsius] = useState<string>('');
  const [heartRate, setHeartRate] = useState<string>('');
  const [respRate, setRespRate] = useState<string>('');

  // Engine mode and clinic cloud AI status
  const [engineMode, setEngineMode] = useState<'local' | 'cloud'>('local');
  const [aiStatus, setAiStatus] = useState<PublicAIStatusResponse | null>(null);

  const [commonSymptoms, setCommonSymptoms] = useState<CommonSymptomsResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SymptomAnalysisResponse | null>(null);
  const [copied, setCopied] = useState(false);

  // Get common symptoms and clinic AI status
  useEffect(() => {
    if (isOpen) {
      clinicService.getCommonSymptoms()
        .then((data) => setCommonSymptoms(data))
        .catch(() => {
          setCommonSymptoms({
            general: ['استفراغ', 'اسهال', 'بی‌حالی', 'بی‌اشتهایی', 'تب', 'کاهش وزن'],
            by_species: {
              'سگ': ['اسهال خونی', 'استفراغ مکرر', 'اتساع شکم', 'سرفه خشک', 'خارش گوش'],
              'گربه': ['عدم دفع ادرار', 'زور زدن در خاک', 'ترشحات چشم', 'زخم دهان'],
            }
          });
        });

      clinicService.getPublicAIStatus()
        .then((status) => {
          setAiStatus(status);
          if (status.is_configured && status.is_enabled) {
            setEngineMode('cloud');
          }
        })
        .catch(() => {});
    }
  }, [isOpen]);

  // Fill pet info after picking from the dropdown
  useEffect(() => {
    if (selectedPet && pets.length > 0) {
      const pet = pets.find((p) => p.id === Number(selectedPet));
      if (pet) {
        setSpecies(pet.species || 'سگ');
        setBreed(pet.breed || '');
        setGender(pet.gender || 'male');
        if (pet.weight) setWeightKg(String(pet.weight));
        if (pet.birth_date) {
          const birth = new Date(pet.birth_date);
          const now = new Date();
          const months = (now.getFullYear() - birth.getFullYear()) * 12 + (now.getMonth() - birth.getMonth());
          setAgeMonths(String(Math.max(0, months)));
        }
      }
    }
  }, [selectedPet, pets]);

  if (!isOpen) return null;

  const handleToggleSymptom = (sym: string) => {
    if (selectedSymptoms.includes(sym)) {
      setSelectedSymptoms(selectedSymptoms.filter((s) => s !== sym));
    } else {
      setSelectedSymptoms([...selectedSymptoms, sym]);
    }
  };

  const handleAddCustomSymptom = (e: React.KeyboardEvent | React.MouseEvent) => {
    if ('key' in e && e.key !== 'Enter') return;
    e.preventDefault();
    const val = customSymptomInput.trim();
    if (val && !selectedSymptoms.includes(val)) {
      setSelectedSymptoms([...selectedSymptoms, val]);
      setCustomSymptomInput('');
    }
  };

  const handleAnalyze = async () => {
    if (selectedSymptoms.length === 0 && !additionalNotes.trim()) {
      setError('لطفاً حداقل یک علامت بالینی را انتخاب یا شرح حال را وارد نمایید.');
      return;
    }

    setLoading(true);
    setError(null);

    const payload: SymptomAnalysisRequest = {
      pet_id: selectedPet ? Number(selectedPet) : undefined,
      species,
      breed: breed.trim() || undefined,
      gender,
      age_months: ageMonths ? Number(ageMonths) : undefined,
      weight_kg: weightKg ? Number(weightKg) : undefined,
      symptoms: selectedSymptoms.length > 0 ? selectedSymptoms : ['بررسی بالینی عمومی'],
      additional_notes: additionalNotes.trim() || undefined,
      duration_days: durationDays ? Number(durationDays) : undefined,
      vital_signs: (tempCelsius || heartRate || respRate) ? {
        temperature_celsius: tempCelsius ? Number(tempCelsius) : undefined,
        heart_rate_bpm: heartRate ? Number(heartRate) : undefined,
        respiratory_rate: respRate ? Number(respRate) : undefined,
      } : undefined,
      provider: engineMode === 'cloud' ? 'cloud' : 'local',
    };

    try {
      const response = await clinicService.analyzeSymptoms(payload);
      setResult(response);
    } catch (err: any) {
      setError(err?.response?.data?.detail || 'خطا در ارتباط با موتور استنتاج بالینی');
    } finally {
      setLoading(false);
    }
  };

  const handleCopySummary = () => {
    if (!result) return;
    let summary = `--- نتیجه دستیار هوشمند بالینی دامپزشکی ---
موتور تحلیل: ${result.engine_used === 'local' ? 'مدل آفلاین' : 'مدل آنلاین'}
گونه: ${species} ${breed ? `(نژاد: ${breed})` : ''}
سطح تریاژ: ${result.triage_level} - ${result.triage_reason}

تشخیص‌های افتراقی:
${result.differential_diagnoses.map((d, i) => `${i + 1}. ${d.condition_fa} (${d.condition_en}) - احتمال: ${d.likelihood} (${Math.round(d.confidence_score * 100)}%)`).join('\n')}

آزمایش‌های پیشنهادی:
${result.recommended_diagnostic_tests.map((t) => `- ${t}`).join('\n')}

اقدامات اولیه و پایدارسازی:
${result.immediate_actions.map((a) => `- ${a}`).join('\n')}
`;

    if (result.vital_signs_evaluation) {
      summary += `\nارزیابی علائم حیاتی:\n- ${result.vital_signs_evaluation}\n`;
    }

    if (result.contraindications_warnings && result.contraindications_warnings.length > 0) {
      summary += `\nهشدار منع مصرف داروها:\n${result.contraindications_warnings.map((c) => `⚠️ ${c}`).join('\n')}\n`;
    }

    if (result.deep_clinical_analysis) {
      summary += `\nتحلیل عمیق بالینی:\n${result.deep_clinical_analysis}\n`;
    }

    navigator.clipboard.writeText(summary);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleApply = () => {
    if (!result || !onApplyToEMR) return;
    const topDiagnosis = result.differential_diagnoses[0]?.condition_fa || 'بررسی بالینی تکمیلی';
    let treatmentPlan = `اقدامات اولیه پیشنهادی:
${result.immediate_actions.join(' | ')}

آزمایش‌های درخواستی:
${result.recommended_diagnostic_tests.join(' | ')}`;

    if (result.contraindications_warnings && result.contraindications_warnings.length > 0) {
      treatmentPlan += `\n\nمنع مصرف و احتیاطات دارویی: ${result.contraindications_warnings.join(' | ')}`;
    }

    let notes = `سطح تریاژ: ${result.triage_level}. ${result.triage_reason}. علائم: ${selectedSymptoms.join('، ')}.`;
    if (result.vital_signs_evaluation) {
      notes += ` علائم حیاتی: ${result.vital_signs_evaluation}.`;
    }
    if (result.deep_clinical_analysis) {
      notes += ` تحلیل عمیق: ${result.deep_clinical_analysis}`;
    }

    onApplyToEMR({
      diagnosis: topDiagnosis,
      treatment: treatmentPlan,
      notes: notes,
    });
    onClose();
  };

  // Find symptom suggestions by animal species
  const currentSpeciesSuggestions = commonSymptoms?.by_species[species] || [];
  const generalSuggestions = commonSymptoms?.general || [];

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-5 bg-slate-900/60 backdrop-blur-sm overflow-y-auto animate-in fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-4xl neu-flat rounded-3xl border border-white/80 dark:border-white/5 flex flex-col max-h-[92vh] overflow-hidden text-right transition-colors shadow-2xl">
        
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200/60 dark:border-slate-800/80">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl neu-icon-box text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-sm sm:text-base font-extrabold text-slate-800 dark:text-slate-100 truncate">
                  دستیار هوشمند بالینی دامپزشکی
                </h3>
                <span className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold neu-inset ${
                  engineMode === 'cloud' && aiStatus?.is_configured
                    ? 'text-amber-700 dark:text-amber-400 border border-amber-500/20'
                    : 'text-emerald-700 dark:text-emerald-400 border border-emerald-500/20'
                }`}>
                  {engineMode === 'cloud' && aiStatus?.is_configured ? (
                    <>
                      <Zap className="w-3.5 h-3.5 text-amber-500" />
                      مدل آنلاین
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      مدل آفلاین
                    </>
                  )}
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate sm:text-wrap">
                سامانه پشتیبان تصمیم‌گیری بالینی جهت تریاژ، تشخیص‌های افتراقی و اقدامات تشخیصی
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن پنجره دستیار هوشمند"
            className="neu-btn min-w-[40px] min-h-[40px] p-2 text-slate-600 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 rounded-xl cursor-pointer shrink-0 flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          {error && (
            <div className="p-4 rounded-2xl neu-inset border border-rose-500/30 text-rose-700 dark:text-rose-400 text-xs sm:text-sm flex items-center gap-2.5">
              <AlertTriangle className="w-5 h-5 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {!result ? (
            /* STEP 1: INPUT FORM */
            <div className="space-y-5">
              {/* Engine Mode Switcher Bar */}
              <div className="neu-flat-sm p-4 rounded-2xl border border-white/60 dark:border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                    <Cpu className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    موتور استنتاج و تحلیل بالینی:
                  </span>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                    {engineMode === 'local'
                      ? 'موتور قوانین و پروتکل‌های بالینی داخلی با بیش از ۳۳ بیماری شایع و عملکرد کاملاً آفلاین'
                      : aiStatus?.is_configured
                      ? `مدل آنلاین فعال است - ${aiStatus.model_name}`
                      : 'سرویس آنلاین توسط مدیریت هنوز فعال نشده است و سیستم از مدل آفلاین استفاده خواهد کرد.'}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <div className="inline-flex p-1 neu-inset rounded-xl text-xs font-semibold">
                    <button
                      type="button"
                      onClick={() => setEngineMode('local')}
                      className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
                        engineMode === 'local'
                          ? 'neu-flat-sm text-emerald-700 dark:text-emerald-300 font-bold'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                      }`}
                    >
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      مدل آفلاین
                    </button>

                    <button
                      type="button"
                      onClick={() => setEngineMode('cloud')}
                      className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
                        engineMode === 'cloud'
                          ? 'neu-flat-sm text-indigo-700 dark:text-indigo-300 font-bold'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                      }`}
                    >
                      <Zap className="w-3.5 h-3.5 text-amber-500" />
                      مدل آنلاین
                      {aiStatus?.is_configured && (
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block" />
                      )}
                    </button>
                  </div>

                  {role === 'admin' && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        navigate('/settings/ai');
                      }}
                      title="تنظیمات متمرکز هوش مصنوعی کلینیک"
                      className="neu-btn px-3 py-2 rounded-xl text-purple-700 dark:text-purple-300 cursor-pointer text-xs flex items-center gap-1.5 font-bold"
                    >
                      <Key className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">تنظیمات کلینیک</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Pet Selection & Species */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 sm:p-5 rounded-2xl neu-flat-sm border border-white/60 dark:border-white/5">
                {pets.length > 0 && (
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                      انتخاب از بیماران سامانه
                    </label>
                    <select
                      value={selectedPet}
                      onChange={(e) => setSelectedPet(e.target.value ? Number(e.target.value) : '')}
                      className="neu-input w-full text-xs sm:text-sm rounded-xl px-3.5 py-2.5 text-slate-800 dark:text-slate-100"
                    >
                      <option value="">-- انتخاب دستی بیمار --</option>
                      {pets.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} - {p.species} {p.breed ? `- ${p.breed}` : ''}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    گونه حیوان <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={species}
                    onChange={(e) => setSpecies(e.target.value)}
                    className="neu-input w-full text-xs sm:text-sm rounded-xl px-3.5 py-2.5 text-slate-800 dark:text-slate-100"
                  >
                    <option value="سگ">سگ</option>
                    <option value="گربه">گربه</option>
                    <option value="پرنده">پرنده</option>
                    <option value="خرگوش">خرگوش و جوندگان</option>
                    <option value="سایر">سایر گونه‌ها</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">نژاد</label>
                  <input
                    type="text"
                    value={breed}
                    onChange={(e) => setBreed(e.target.value)}
                    placeholder="مثال: ژرمن شپرد، پرشین..."
                    className="neu-input w-full text-xs sm:text-sm rounded-xl px-3.5 py-2.5 text-slate-800 dark:text-slate-100 placeholder-slate-500 dark:placeholder-slate-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">سن به ماه</label>
                  <input
                    type="number"
                    min="0"
                    value={ageMonths}
                    onChange={(e) => setAgeMonths(e.target.value)}
                    placeholder="مثال: ۴ برای توله چهار ماهه"
                    className="neu-input w-full text-xs sm:text-sm rounded-xl px-3.5 py-2.5 text-slate-800 dark:text-slate-100 placeholder-slate-500 dark:placeholder-slate-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">وزن به کیلوگرم</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    value={weightKg}
                    onChange={(e) => setWeightKg(e.target.value)}
                    placeholder="مثال: ۵.۲"
                    className="neu-input w-full text-xs sm:text-sm rounded-xl px-3.5 py-2.5 text-slate-800 dark:text-slate-100 placeholder-slate-500 dark:placeholder-slate-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">مدت بروز علائم به روز</label>
                  <input
                    type="number"
                    min="1"
                    value={durationDays}
                    onChange={(e) => setDurationDays(e.target.value)}
                    placeholder="مثال: ۲"
                    className="neu-input w-full text-xs sm:text-sm rounded-xl px-3.5 py-2.5 text-slate-800 dark:text-slate-100 placeholder-slate-500 dark:placeholder-slate-500"
                  />
                </div>
              </div>

              {/* Symptom Selection Tags */}
              <div className="space-y-3.5 neu-flat-sm p-4 sm:p-5 rounded-2xl border border-white/60 dark:border-white/5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                    <Activity className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                    انتخاب علائم بالینی مشاهده‌شده
                  </label>
                  <span className="text-xs text-slate-500 dark:text-slate-500 font-semibold">
                    {selectedSymptoms.length} علامت انتخاب شده
                  </span>
                </div>

                {/* Common Species Specific Symptoms */}
                {currentSpeciesSuggestions.length > 0 && (
                  <div>
                    <span className="text-[11px] text-indigo-700 dark:text-indigo-400 font-bold mb-2 block">
                      علائم شایع گونه {species}:
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {currentSpeciesSuggestions.map((sym) => {
                        const isSelected = selectedSymptoms.includes(sym);
                        return (
                          <button
                            key={sym}
                            type="button"
                            onClick={() => handleToggleSymptom(sym)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                              isSelected
                                ? 'neu-pressed bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-500/40 font-bold'
                                : 'neu-btn text-slate-700 dark:text-slate-300'
                            }`}
                          >
                            {sym} {isSelected && '✓'}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* General Symptoms */}
                <div>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 font-bold mb-2 block">
                    علائم بالینی عمومی:
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {generalSuggestions.map((sym) => {
                      const isSelected = selectedSymptoms.includes(sym);
                      return (
                        <button
                          key={sym}
                          type="button"
                          onClick={() => handleToggleSymptom(sym)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                            isSelected
                              ? 'neu-pressed bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-500/40 font-bold'
                              : 'neu-btn text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          {sym} {isSelected && '✓'}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Custom Symptom Input */}
                <div className="flex gap-2 pt-1">
                  <input
                    type="text"
                    value={customSymptomInput}
                    onChange={(e) => setCustomSymptomInput(e.target.value)}
                    onKeyDown={handleAddCustomSymptom}
                    placeholder="افزودن علامت بالینی دیگر و فشردن دکمه ثبت..."
                    className="flex-1 neu-input text-xs sm:text-sm rounded-xl px-3.5 py-2.5 text-slate-800 dark:text-slate-100 placeholder-slate-500 dark:placeholder-slate-500"
                  />
                  <button
                    type="button"
                    onClick={handleAddCustomSymptom}
                    className="neu-btn px-4 py-2 text-slate-700 dark:text-slate-200 text-xs font-bold rounded-xl cursor-pointer"
                  >
                    افزودن
                  </button>
                </div>
              </div>

              {/* Additional Clinical Notes */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  شرح حال تکمیلی و مشاهدات بالینی اختیاری
                </label>
                <textarea
                  rows={3}
                  value={additionalNotes}
                  onChange={(e) => setAdditionalNotes(e.target.value)}
                  placeholder="سیر بیماری، تغییر رفتار، داروی مصرفی یا وضعیت اشتها را در صورت نیاز یادداشت فرمایید..."
                  className="w-full neu-input p-3.5 rounded-2xl text-xs sm:text-sm text-slate-800 dark:text-slate-100 placeholder-slate-500 dark:placeholder-slate-500"
                />
              </div>

              {/* Vital Signs Accordion */}
              <div className="neu-flat-sm rounded-2xl overflow-hidden border border-white/60 dark:border-white/5">
                <button
                  type="button"
                  onClick={() => setShowVitals(!showVitals)}
                  className="w-full flex items-center justify-between p-3.5 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  <span className="flex items-center gap-1.5">
                    <Stethoscope className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                    علائم حیاتی و پارامترهای معاینه فیزیکی اختیاری
                  </span>
                  {showVitals ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>

                {showVitals && (
                  <div className="p-4 pt-1 grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                        دمای بدن به سانتی‌گراد
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        value={tempCelsius}
                        onChange={(e) => setTempCelsius(e.target.value)}
                        placeholder="طبیعی: ۳۸.۵"
                        className="neu-input w-full p-2.5 rounded-xl text-xs sm:text-sm text-slate-800 dark:text-slate-100"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                        ضربان قلب در دقیقه
                      </label>
                      <input
                        type="number"
                        value={heartRate}
                        onChange={(e) => setHeartRate(e.target.value)}
                        placeholder="مثال: ۱۲۰"
                        className="neu-input w-full p-2.5 rounded-xl text-xs sm:text-sm text-slate-800 dark:text-slate-100"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                        تعداد تنفس در دقیقه
                      </label>
                      <input
                        type="number"
                        value={respRate}
                        onChange={(e) => setRespRate(e.target.value)}
                        placeholder="مثال: ۲۵"
                        className="neu-input w-full p-2.5 rounded-xl text-xs sm:text-sm text-slate-800 dark:text-slate-100"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* STEP 2: STRUCTURED DIAGNOSTIC RESULTS */
            <div className="space-y-5">
              {/* Engine Source Badge & Fallback Info */}
              <div className="flex flex-wrap items-center justify-between gap-2 p-3.5 rounded-2xl neu-flat-sm border border-white/60 dark:border-white/5">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300">موتور تحلیلگر:</span>
                  <span className="text-xs font-bold px-3 py-1 rounded-xl bg-indigo-500/10 text-indigo-800 dark:text-indigo-300 border border-indigo-500/20 flex items-center gap-1.5">
                    {result.engine_used === 'gemini' || result.engine_used === 'openai_compatible' ? (
                      <Zap className="w-3.5 h-3.5 text-amber-500" />
                    ) : (
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    )}
                    {result.engine_used === 'local' ? 'مدل آفلاین' : 'مدل آنلاین'}
                  </span>
                </div>
                {engineMode === 'cloud' && result.engine_used === 'local' && (
                  <span className="text-[11px] text-amber-800 dark:text-amber-300 font-bold bg-amber-500/10 px-2.5 py-1 rounded-xl border border-amber-500/20 flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                    انتقال خودکار به مدل آفلاین به دلیل عدم دسترسی به شبکه
                  </span>
                )}
              </div>

              {/* Drug Contraindications & Toxicity Alerts */}
              {result.contraindications_warnings && result.contraindications_warnings.length > 0 && (
                <div className="p-4 sm:p-5 rounded-2xl neu-flat-sm border-2 border-amber-500/40 text-amber-900 dark:text-amber-200">
                  <div className="flex items-center gap-2.5 mb-3">
                    <div className="w-8 h-8 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-sm">
                      <ShieldAlert className="w-4 h-4" />
                    </div>
                    <div>
                      <h5 className="text-xs font-extrabold text-amber-900 dark:text-amber-200">
                        ملاحظات حیاتی منع مصرف دارویی و مسمومیت گونه‌ای
                      </h5>
                      <span className="text-[11px] text-amber-700 dark:text-amber-300 font-medium">
                        داروها و مواردی که تجویز آنها در گونه {species} ممنوع و پرخطر است:
                      </span>
                    </div>
                  </div>
                  <ul className="space-y-2 text-xs font-semibold">
                    {result.contraindications_warnings.map((warn, idx) => (
                      <li key={idx} className="flex items-start gap-2 bg-amber-500/10 dark:bg-amber-500/15 p-3 rounded-xl border border-amber-500/20">
                        <span className="text-amber-600 dark:text-amber-400 font-bold shrink-0">⚠️</span>
                        <span>{warn}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Physiological Vitals Evaluation */}
              {result.vital_signs_evaluation && (
                <div className="p-4 sm:p-5 rounded-2xl neu-flat-sm border border-sky-500/30 text-sky-950 dark:text-sky-200">
                  <h5 className="text-xs font-bold flex items-center gap-2 mb-2.5 text-sky-900 dark:text-sky-300">
                    <Stethoscope className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                    ارزیابی فیزیولوژیک علائم حیاتی بر اساس محدوده نرمال گونه {species}
                  </h5>
                  <div className="p-3.5 rounded-xl bg-sky-500/10 dark:bg-sky-500/15 border border-sky-500/20 text-xs text-slate-800 dark:text-slate-200 font-medium flex items-center gap-2">
                    <Activity className="w-4 h-4 text-sky-500 shrink-0" />
                    <span>{result.vital_signs_evaluation}</span>
                  </div>
                </div>
              )}

              {/* Triage Banner */}
              <div
                className={`p-5 rounded-3xl neu-flat-sm border flex items-start gap-4 transition-all ${
                  result.triage_level === 'اورژانسی'
                    ? 'border-rose-500/40 text-rose-900 dark:text-rose-200'
                    : result.triage_level === 'فوری'
                    ? 'border-amber-500/40 text-amber-900 dark:text-amber-200'
                    : 'border-emerald-500/40 text-emerald-900 dark:text-emerald-200'
                }`}
              >
                <div
                  className={`w-12 h-12 rounded-2xl neu-icon-box flex items-center justify-center flex-shrink-0 text-white ${
                    result.triage_level === 'اورژانسی'
                      ? 'bg-rose-600'
                      : result.triage_level === 'فوری'
                      ? 'bg-amber-600'
                      : 'bg-emerald-600'
                  }`}
                >
                  {result.triage_level === 'اورژانسی' ? (
                    <AlertTriangle className="w-6 h-6 animate-pulse" />
                  ) : result.triage_level === 'فوری' ? (
                    <Activity className="w-6 h-6" />
                  ) : (
                    <CheckCircle className="w-6 h-6" />
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold px-3 py-1 rounded-full bg-white/90 dark:bg-slate-900/90 shadow-2xs border border-slate-200/50 dark:border-slate-700/50 text-slate-800 dark:text-slate-200">
                      سطح تریاژ: {result.triage_level}
                    </span>
                  </div>
                  <h4 className="text-sm sm:text-base font-extrabold mt-1.5 text-slate-900 dark:text-slate-100">{result.triage_reason}</h4>
                </div>
              </div>

              {/* Red Flags Alert if present */}
              {result.red_flags && result.red_flags.length > 0 && (
                <div className="p-4 sm:p-5 rounded-2xl neu-flat-sm border border-rose-500/40 text-rose-900 dark:text-rose-200">
                  <h5 className="text-xs font-extrabold flex items-center gap-1.5 mb-2.5 text-rose-800 dark:text-rose-300">
                    <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                    علائم خط قرمز و تهدیدکننده حیات شناسایی شده:
                  </h5>
                  <ul className="space-y-1.5 text-xs font-semibold mr-1">
                    {result.red_flags.map((rf, idx) => (
                      <li key={idx} className="flex items-center gap-2 bg-rose-500/10 dark:bg-rose-500/15 p-2.5 rounded-xl border border-rose-500/20">
                        <span className="w-1.5 h-1.5 rounded-full bg-rose-500 shrink-0" />
                        <span>{rf}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Differential Diagnoses */}
              <div>
                <h4 className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100 mb-3 flex items-center gap-2">
                  <Activity className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  تشخیص‌های افتراقی بالینی بر اساس اولویت احتمال
                </h4>
                <div className="space-y-3">
                  {result.differential_diagnoses.map((diag, index) => {
                    const likelihoodColor =
                      diag.likelihood === 'بالا'
                        ? 'text-rose-700 dark:text-rose-300 border-rose-500/30'
                        : diag.likelihood === 'متوسط'
                        ? 'text-amber-700 dark:text-amber-300 border-amber-500/30'
                        : 'text-slate-700 dark:text-slate-300 border-slate-500/20';

                    const percent = Math.round(diag.confidence_score * 100);

                    return (
                      <div
                        key={index}
                        className="p-4 sm:p-5 rounded-2xl neu-flat-sm border border-white/60 dark:border-white/5 hover:border-indigo-500/30 transition-all"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <span className="w-6 h-6 rounded-lg bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border border-indigo-500/20 flex items-center justify-center text-xs font-bold">
                              {index + 1}
                            </span>
                            <span className="text-sm font-bold text-slate-800 dark:text-slate-100">{diag.condition_fa}</span>
                            {diag.condition_en && (
                              <span className="text-xs text-slate-500 dark:text-slate-500 font-mono">- {diag.condition_en}</span>
                            )}
                          </div>
                          <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold bg-white/80 dark:bg-slate-900/80 border ${likelihoodColor}`}>
                            احتمال {diag.likelihood} - {percent}٪
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed pr-8">
                          {diag.description}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Recommended Diagnostic Tests & Immediate Actions */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Paraclinical Tests */}
                <div className="p-4 sm:p-5 rounded-2xl neu-flat-sm border border-blue-500/20">
                  <h5 className="text-xs font-bold text-blue-900 dark:text-blue-300 mb-3 flex items-center gap-1.5">
                    <Stethoscope className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                    آزمایش‌ها و تصویربرداری‌های پیشنهادی
                  </h5>
                  <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-300">
                    {result.recommended_diagnostic_tests.map((test, i) => (
                      <li key={i} className="flex items-start gap-2 bg-blue-500/5 dark:bg-blue-500/10 p-2.5 rounded-xl border border-blue-500/15">
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 flex-shrink-0" />
                        <span>{test}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Immediate Care Actions */}
                <div className="p-4 sm:p-5 rounded-2xl neu-flat-sm border border-emerald-500/20">
                  <h5 className="text-xs font-bold text-emerald-900 dark:text-emerald-300 mb-3 flex items-center gap-1.5">
                    <CheckCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    اقدامات بالینی و پایدارسازی فوری
                  </h5>
                  <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-300">
                    {result.immediate_actions.map((act, i) => (
                      <li key={i} className="flex items-start gap-2 bg-emerald-500/5 dark:bg-emerald-500/10 p-2.5 rounded-xl border border-emerald-500/15">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 flex-shrink-0" />
                        <span>{act}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Deep Clinical Analysis */}
              {result.deep_clinical_analysis && (
                <div className="p-4 sm:p-5 rounded-2xl neu-flat-sm border border-indigo-500/30">
                  <h5 className="text-xs font-bold text-indigo-900 dark:text-indigo-300 mb-2.5 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                    تحلیل عمیق بالینی و استدلال پاتوفیزیولوژی
                  </h5>
                  <div className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line bg-indigo-500/5 dark:bg-indigo-500/10 border border-indigo-500/15 p-4 rounded-xl font-normal">
                    {result.deep_clinical_analysis}
                  </div>
                </div>
              )}

              {/* Disclaimer */}
              <div className="p-3.5 bg-slate-500/5 dark:bg-slate-500/10 rounded-2xl border border-slate-300/40 dark:border-slate-800/60 text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                {result.disclaimer}
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-5 py-4 border-t border-slate-200/60 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
          {!result ? (
            <>
              <button
                type="button"
                onClick={onClose}
                className="neu-btn px-4 py-2.5 text-xs font-semibold text-slate-600 dark:text-slate-300 rounded-xl cursor-pointer order-2 sm:order-1"
              >
                انصراف
              </button>
              <button
                type="button"
                onClick={handleAnalyze}
                disabled={loading}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl neu-btn-primary text-xs font-bold flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer order-1 sm:order-2"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>در حال تحلیل علائم بالینی...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>اجرای تحلیل و استخراج تشخیص‌های افتراقی</span>
                  </>
                )}
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setResult(null)}
                className="neu-btn px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 rounded-xl cursor-pointer w-full sm:w-auto text-center"
              >
                اصلاح علائم و تحلیل مجدد
              </button>
              <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto justify-end">
                <button
                  type="button"
                  onClick={handleCopySummary}
                  className="neu-btn px-3.5 py-2 rounded-xl text-slate-700 dark:text-slate-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                  <span>{copied ? 'کپی شد!' : 'کپی نتایج'}</span>
                </button>

                {onApplyToEMR && (
                  <button
                    type="button"
                    onClick={handleApply}
                    className="neu-btn-primary px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <FileText className="w-4 h-4" />
                    <span>انتقال به پرونده سلامت</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  className="neu-btn px-4 py-2 rounded-xl text-xs font-bold cursor-pointer"
                >
                  بستن
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};
