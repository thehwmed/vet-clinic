import React, { useState, useEffect } from 'react';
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
} from 'lucide-react';
import { clinicService } from '../../services/clinic.service';
import {
  Pet,
  SymptomAnalysisRequest,
  SymptomAnalysisResponse,
  CommonSymptomsResponse,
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
  
  // علائم حیاتی
  const [showVitals, setShowVitals] = useState(false);
  const [tempCelsius, setTempCelsius] = useState<string>('');
  const [heartRate, setHeartRate] = useState<string>('');
  const [respRate, setRespRate] = useState<string>('');

  const [commonSymptoms, setCommonSymptoms] = useState<CommonSymptomsResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SymptomAnalysisResponse | null>(null);
  const [copied, setCopied] = useState(false);

  // گرفتن لیست علائم شایع
  useEffect(() => {
    if (isOpen) {
      clinicService.getCommonSymptoms()
        .then((data) => setCommonSymptoms(data))
        .catch(() => {
          // در صورت بروز خطا از علائم پیش‌فرض استفاده می‌شود
          setCommonSymptoms({
            general: ['استفراغ', 'اسهال', 'بی‌حالی', 'بی‌اشتهایی', 'تب', 'کاهش وزن'],
            by_species: {
              'سگ': ['اسهال خونی', 'استفراغ مکرر', 'اتساع شکم', 'سرفه خشک', 'خارش گوش'],
              'گربه': ['عدم دفع ادرار', 'زور زدن در خاک', 'ترشحات چشم', 'زخم دهان'],
            }
          });
        });
    }
  }, [isOpen]);

  // پر کردن مشخصات پت پس از انتخاب از دراپ‌داون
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
    const summary = `--- نتیجه دستیار هوشمند بالینی ---
گونه: ${species} ${breed ? `(نژاد: ${breed})` : ''}
سطح تریاژ: ${result.triage_level} - ${result.triage_reason}
تشخیص‌های افتراقی:
${result.differential_diagnoses.map((d, i) => `${i + 1}. ${d.condition_fa} (${d.condition_en}) - احتمال: ${d.likelihood}`).join('\n')}

آزمایش‌های پیشنهادی:
${result.recommended_diagnostic_tests.map((t) => `- ${t}`).join('\n')}

اقدامات اولیه:
${result.immediate_actions.map((a) => `- ${a}`).join('\n')}
`;
    navigator.clipboard.writeText(summary);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleApply = () => {
    if (!result || !onApplyToEMR) return;
    const topDiagnosis = result.differential_diagnoses[0]?.condition_fa || 'بررسی بالینی تکمیلی';
    const treatmentPlan = `اقدامات اولیه پیشنهادی:
${result.immediate_actions.join(' | ')}

آزمایش‌های درخواستی:
${result.recommended_diagnostic_tests.join(' | ')}`;

    const notes = `سطح تریاژ: ${result.triage_level}. ${result.triage_reason}. علائم ارزیابی شده: ${selectedSymptoms.join('، ')}.`;

    onApplyToEMR({
      diagnosis: topDiagnosis,
      treatment: treatmentPlan,
      notes: notes,
    });
    onClose();
  };

  // پیدا کردن پیشنهادات علائم بر اساس گونه حیوان
  const currentSpeciesSuggestions = commonSymptoms?.by_species[species] || [];
  const generalSuggestions = commonSymptoms?.general || [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-4xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-100 dark:border-slate-800 flex flex-col max-h-[92vh] overflow-hidden text-right transition-colors">
        
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 sm:px-6 sm:py-4 border-b border-slate-100 dark:border-slate-800 bg-gradient-to-l from-indigo-50/70 via-white to-blue-50/70 dark:from-indigo-950/40 dark:via-slate-900 dark:to-blue-950/40">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-blue-600 flex items-center justify-center text-white shadow-md shadow-indigo-200 dark:shadow-none shrink-0">
              <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 animate-pulse" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-sm sm:text-lg font-bold text-slate-800 dark:text-slate-100 truncate">
                  دستیار هوشمند بالینی دامپزشکی
                </h3>
                <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60">
                  <ShieldCheck className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                  موتور بومی آفلاین
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate sm:text-wrap">
                سیستم پشتیبان تصمیم‌گیری بالینی (CDSS) جهت تریاژ، تشخیص‌های افتراقی و تجویز پاراکلینیکی
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 sm:p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-3.5 sm:p-6 space-y-4 sm:space-y-6">
          {error && (
            <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-rose-700 dark:text-rose-300 text-sm flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {!result ? (
            /* STEP 1: INPUT FORM */
            <div className="space-y-5">
              {/* Pet Selection & Species */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 rounded-xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-700/60">
                {pets.length > 0 && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                      انتخاب از بیماران سامانه
                    </label>
                    <select
                      value={selectedPet}
                      onChange={(e) => setSelectedPet(e.target.value ? Number(e.target.value) : '')}
                      className="w-full text-sm rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    >
                      <option value="">-- انتخاب دستی بیمار --</option>
                      {pets.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} ({p.species} {p.breed ? `- ${p.breed}` : ''})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                    گونه حیوان <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={species}
                    onChange={(e) => setSpecies(e.target.value)}
                    className="w-full text-sm rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  >
                    <option value="سگ">سگ (Canine)</option>
                    <option value="گربه">گربه (Feline)</option>
                    <option value="پرنده">پرنده (Avian)</option>
                    <option value="خرگوش">خرگوش / جونده (Rabbit/Rodent)</option>
                    <option value="سایر">سایر گونه‌ها</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">نژاد</label>
                  <input
                    type="text"
                    value={breed}
                    onChange={(e) => setBreed(e.target.value)}
                    placeholder="مثال: ژرمن شپرد، پرشین..."
                    className="w-full text-sm rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">سن (به ماه)</label>
                  <input
                    type="number"
                    min="0"
                    value={ageMonths}
                    onChange={(e) => setAgeMonths(e.target.value)}
                    placeholder="مثال: ۴ (برای توله ۴ ماهه)"
                    className="w-full text-sm rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">وزن (کیلوگرم)</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    value={weightKg}
                    onChange={(e) => setWeightKg(e.target.value)}
                    placeholder="مثال: ۵.۲"
                    className="w-full text-sm rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">مدت بروز علائم (روز)</label>
                  <input
                    type="number"
                    min="1"
                    value={durationDays}
                    onChange={(e) => setDurationDays(e.target.value)}
                    placeholder="مثال: ۲"
                    className="w-full text-sm rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Symptom Selection Tags */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                    <Activity className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                    انتخاب علائم بالینی مشاهده‌شده
                  </label>
                  <span className="text-xs text-slate-400 dark:text-slate-500">
                    {selectedSymptoms.length} علامت انتخاب شده
                  </span>
                </div>

                {/* Common Species Specific Symptoms */}
                {currentSpeciesSuggestions.length > 0 && (
                  <div>
                    <span className="text-[11px] text-indigo-700 dark:text-indigo-400 font-semibold mb-1.5 block">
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
                            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                              isSelected
                                ? 'bg-indigo-600 text-white shadow-sm ring-2 ring-indigo-300 dark:ring-indigo-900'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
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
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold mb-1.5 block">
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
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-blue-600 text-white shadow-sm ring-2 ring-blue-300 dark:ring-blue-900'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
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
                    placeholder="افزودن علامت بالینی دیگر و فشردن Enter..."
                    className="flex-1 text-sm rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddCustomSymptom}
                    className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                  >
                    افزودن
                  </button>
                </div>
              </div>

              {/* Additional Clinical Notes */}
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  شرح حال تکمیلی و مشاهدات بالینی (اختیاری)
                </label>
                <textarea
                  rows={3}
                  value={additionalNotes}
                  onChange={(e) => setAdditionalNotes(e.target.value)}
                  placeholder="سیر بیماری، تغییر رفتار، داروی مصرفی یا وضعیت اشتها را در صورت نیاز یادداشت فرمایید..."
                  className="w-full text-sm rounded-lg border border-slate-300 dark:border-slate-700 p-3 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              {/* Vital Signs Accordion (Veterinarian / Advanced) */}
              <div className="border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => setShowVitals(!showVitals)}
                  className="w-full flex items-center justify-between px-4 py-2.5 bg-slate-50/70 dark:bg-slate-800/70 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-1.5">
                    <Stethoscope className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                    علائم حیاتی و پارامترهای معاینه فیزیکی (اختیاری)
                  </span>
                  {showVitals ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>

                {showVitals && (
                  <div className="p-4 grid grid-cols-1 md:grid-cols-3 gap-3 bg-white dark:bg-slate-850 dark:bg-slate-800/40">
                    <div>
                      <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
                        دمای بدن (سانتی‌گراد)
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        value={tempCelsius}
                        onChange={(e) => setTempCelsius(e.target.value)}
                        placeholder="نرمال: ۳۸.۵"
                        className="w-full text-sm rounded-lg border border-slate-200 dark:border-slate-700 p-2 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
                        ضربان قلب (BPM)
                      </label>
                      <input
                        type="number"
                        value={heartRate}
                        onChange={(e) => setHeartRate(e.target.value)}
                        placeholder="مثال: ۱۲۰"
                        className="w-full text-sm rounded-lg border border-slate-200 dark:border-slate-700 p-2 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
                        تعداد تنفس در دقیقه
                      </label>
                      <input
                        type="number"
                        value={respRate}
                        onChange={(e) => setRespRate(e.target.value)}
                        placeholder="مثال: ۲۵"
                        className="w-full text-sm rounded-lg border border-slate-200 dark:border-slate-700 p-2 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* STEP 2: STRUCTURED DIAGNOSTIC RESULTS */
            <div className="space-y-6">
              {/* Triage Banner */}
              <div
                className={`p-5 rounded-2xl border flex items-start gap-4 transition-all ${
                  result.triage_level === 'اورژانسی'
                    ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-300 dark:border-rose-900/60 text-rose-900 dark:text-rose-200 shadow-sm'
                    : result.triage_level === 'فوری'
                    ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-900/60 text-amber-900 dark:text-amber-200 shadow-sm'
                    : 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-900/60 text-emerald-900 dark:text-emerald-200'
                }`}
              >
                <div
                  className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 text-white shadow-md ${
                    result.triage_level === 'اورژانسی'
                      ? 'bg-rose-600 animate-pulse'
                      : result.triage_level === 'فوری'
                      ? 'bg-amber-600'
                      : 'bg-emerald-600'
                  }`}
                >
                  {result.triage_level === 'اورژانسی' ? (
                    <AlertTriangle className="w-6 h-6" />
                  ) : result.triage_level === 'فوری' ? (
                    <Activity className="w-6 h-6" />
                  ) : (
                    <CheckCircle className="w-6 h-6" />
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/70 dark:bg-slate-900/80 text-slate-800 dark:text-slate-200">
                      سطح تریاژ: {result.triage_level}
                    </span>
                  </div>
                  <h4 className="text-base font-bold mt-1 text-slate-900 dark:text-slate-100">{result.triage_reason}</h4>
                </div>
              </div>

              {/* Red Flags Alert if present */}
              {result.red_flags && result.red_flags.length > 0 && (
                <div className="p-4 rounded-xl bg-rose-100/70 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 text-rose-900 dark:text-rose-200">
                  <h5 className="text-xs font-extrabold flex items-center gap-1.5 mb-2 text-rose-800 dark:text-rose-300">
                    <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                    علائم خط قرمز و تهدیدکننده حیات شناسایی شده (Red Flags):
                  </h5>
                  <ul className="list-disc list-inside space-y-1 text-xs font-semibold">
                    {result.red_flags.map((rf, idx) => (
                      <li key={idx}>{rf}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Differential Diagnoses */}
              <div>
                <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 mb-3 flex items-center gap-2">
                  <Activity className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  تشخیص‌های افتراقی بالینی بر اساس اولویت احتمال
                </h4>
                <div className="space-y-3">
                  {result.differential_diagnoses.map((diag, index) => {
                    const likelihoodColor =
                      diag.likelihood === 'بالا'
                        ? 'bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 border-rose-200 dark:border-rose-900'
                        : diag.likelihood === 'متوسط'
                        ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-900'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700';

                    const percent = Math.round(diag.confidence_score * 100);

                    return (
                      <div
                        key={index}
                        className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 hover:border-indigo-300 dark:hover:border-indigo-500/50 transition-all"
                      >
                        <div className="flex items-center justify-between mb-1.5">
                          <div className="flex items-center gap-2">
                            <span className="w-5 h-5 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 flex items-center justify-center text-xs font-bold">
                              {index + 1}
                            </span>
                            <span className="text-sm font-bold text-slate-800 dark:text-slate-100">{diag.condition_fa}</span>
                            <span className="text-xs text-slate-400 dark:text-slate-500 font-mono">({diag.condition_en})</span>
                          </div>
                          <span className={`text-xs px-2.5 py-0.5 rounded-full font-semibold border ${likelihoodColor}`}>
                            احتمال {diag.likelihood} ({percent}٪)
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed pr-7">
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
                <div className="p-4 rounded-xl bg-blue-50/60 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900/50">
                  <h5 className="text-xs font-bold text-blue-900 dark:text-blue-300 mb-2 flex items-center gap-1.5">
                    <Stethoscope className="w-4 h-4 text-blue-700 dark:text-blue-400" />
                    آزمایش‌ها و تصویربرداری‌های پیشنهادی
                  </h5>
                  <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                    {result.recommended_diagnostic_tests.map((test, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 flex-shrink-0" />
                        <span>{test}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Immediate Care Actions */}
                <div className="p-4 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900/50">
                  <h5 className="text-xs font-bold text-emerald-900 dark:text-emerald-300 mb-2 flex items-center gap-1.5">
                    <CheckCircle className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                    اقدامات بالینی و پایدارسازی فوری
                  </h5>
                  <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                    {result.immediate_actions.map((act, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 flex-shrink-0" />
                        <span>{act}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Disclaimer */}
              <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200 dark:border-slate-700 text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                {result.disclaimer}
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-4 py-3 sm:px-6 sm:py-4 bg-slate-50 dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          {!result ? (
            <>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-800 dark:hover:text-slate-100 cursor-pointer order-2 sm:order-1"
              >
                انصراف
              </button>
              <button
                type="button"
                onClick={handleAnalyze}
                disabled={loading}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white text-xs font-bold shadow-md shadow-indigo-200 dark:shadow-none flex items-center justify-center gap-2 transition-all disabled:opacity-50 cursor-pointer order-1 sm:order-2"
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
                className="px-3 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-800 dark:hover:text-slate-100 cursor-pointer w-full sm:w-auto text-center"
              >
                اصلاح علائم و تحلیل مجدد
              </button>
              <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-end">
                <button
                  type="button"
                  onClick={handleCopySummary}
                  className="px-3 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                  <span>{copied ? 'کپی شد!' : 'کپی نتایج'}</span>
                </button>

                {onApplyToEMR && (
                  <button
                    type="button"
                    onClick={handleApply}
                    className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                  >
                    <FileText className="w-4 h-4" />
                    <span>انتقال به EMR</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl bg-slate-800 dark:bg-slate-700 hover:bg-slate-900 dark:hover:bg-slate-600 text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  بستن
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
