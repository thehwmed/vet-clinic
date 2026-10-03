import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Calendar,
  PawPrint,
  FileText,
  Syringe,
  Pill,
  User,
  Users,
  LayoutDashboard,
  Sparkles,
  ArrowRight,
  Command,
} from 'lucide-react';
import { clinicService } from '../../services/clinic.service';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenAIModal?: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  onOpenAIModal,
}) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<{ pets: any[]; owners: any[]; veterinarians: any[] } | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setResults(null);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  // Search API
  useEffect(() => {
    if (query.trim().length >= 2) {
      setIsSearching(true);
      const timer = setTimeout(async () => {
        try {
          const res = await clinicService.searchGlobal(query.trim());
          setResults(res);
        } catch (err) {
          console.error(err);
        } finally {
          setIsSearching(false);
        }
      }, 200);
      return () => clearTimeout(timer);
    } else {
      setResults(null);
      setIsSearching(false);
    }
  }, [query]);

  // Quick navigation items
  const quickActions = [
    {
      id: 'ai-cdss',
      title: 'دستیار هوشمند بالینی و تریاژ (CDSS)',
      desc: 'تحلیل علائم و استخراج تشخیص‌های افتراقی',
      icon: Sparkles,
      iconColor: 'text-indigo-600 bg-indigo-50',
      action: () => {
        onClose();
        if (onOpenAIModal) onOpenAIModal();
      },
    },
    {
      id: 'nav-dashboard',
      title: 'داشبورد و آمار تحلیلی کلینیک',
      desc: 'مشاهده شاخص‌های کلیدی و خلاصه عملکرد',
      icon: LayoutDashboard,
      iconColor: 'text-emerald-600 bg-emerald-50',
      action: () => {
        onClose();
        navigate('/dashboard');
      },
    },
    {
      id: 'action-book',
      title: 'رزرو نوبت درمانی جدید',
      desc: 'ثبت وقت ویزیت بدون تداخل زمانی',
      icon: Calendar,
      iconColor: 'text-sky-600 bg-sky-50',
      action: () => {
        onClose();
        navigate('/appointments?new=true');
      },
    },
    {
      id: 'action-pet',
      title: 'ثبت پرونده حیوان جدید',
      desc: 'افزودن بیمار جدید به سامانه',
      icon: PawPrint,
      iconColor: 'text-emerald-600 bg-emerald-50',
      action: () => {
        onClose();
        navigate('/pets?new=true');
      },
    },
    {
      id: 'action-emr',
      title: 'ثبت پرونده پزشکی بالینی (EMR)',
      desc: 'ثبت معاینات، تشخیص و علائم حیاتی',
      icon: FileText,
      iconColor: 'text-teal-600 bg-teal-50',
      action: () => {
        onClose();
        navigate('/medical-records?new=true');
      },
    },
    {
      id: 'action-vac',
      title: 'دفترچه واکسیناسیون',
      desc: 'رهگیری سررسیدها و هشدارهای واکسن',
      icon: Syringe,
      iconColor: 'text-amber-600 bg-amber-50',
      action: () => {
        onClose();
        navigate('/vaccinations');
      },
    },
    {
      id: 'action-rx',
      title: 'نسخه‌های دارویی الکترونیک',
      desc: 'صدور و مشاهده اقلام دارویی و دوز مصرف',
      icon: Pill,
      iconColor: 'text-purple-600 bg-purple-50',
      action: () => {
        onClose();
        navigate('/prescriptions');
      },
    },
  ];

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 dark:bg-slate-950/80 backdrop-blur-xs flex items-start justify-center p-3 sm:p-6 pt-16 sm:pt-24 animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-white dark:bg-slate-900 rounded-2xl sm:rounded-3xl shadow-2xl border border-slate-200/80 dark:border-slate-800 overflow-hidden text-right flex flex-col max-h-[80vh] animate-in zoom-in-95 duration-150 transition-colors"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Bar */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40">
          <Search className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="جستجوی سریع بیماران، دامپزشکان، بخش‌ها یا دستورات..."
            className="flex-1 bg-transparent text-sm sm:text-base font-medium text-slate-800 dark:text-slate-100 focus:outline-none placeholder:text-slate-400 dark:placeholder:text-slate-500 text-right"
          />
          {isSearching && (
            <div className="w-4 h-4 border-2 border-emerald-600 dark:border-emerald-400 border-t-transparent rounded-full animate-spin shrink-0" />
          )}
          <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-400 dark:text-slate-500 bg-white dark:bg-slate-800 px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 shadow-2xs shrink-0">
            <span>ESC</span>
          </div>
        </div>

        {/* Results / Navigation Body */}
        <div className="flex-1 overflow-y-auto p-3 space-y-3">
          {/* Dynamic Search Results */}
          {results && (
            <div className="space-y-3 pb-2 border-b border-slate-100">
              {results.pets.length > 0 && (
                <div>
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider px-2">
                    حیوانات و بیماران
                  </span>
                  <div className="mt-1 space-y-1">
                    {results.pets.map((p) => (
                      <div
                        key={p.id}
                        onClick={() => {
                          onClose();
                          navigate('/pets');
                        }}
                        className="flex items-center justify-between p-2.5 hover:bg-emerald-50/70 rounded-xl cursor-pointer text-xs sm:text-sm font-semibold text-slate-700 transition-colors group"
                      >
                        <div className="flex items-center gap-2.5 truncate">
                          <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                            <PawPrint className="w-4 h-4" />
                          </div>
                          <span className="truncate">
                            {p.name} ({p.species} {p.breed ? `• ${p.breed}` : ''})
                          </span>
                        </div>
                        <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 transition-transform group-hover:-translate-x-1 shrink-0" />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {results.veterinarians.length > 0 && (
                <div>
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider px-2">
                    کادر دامپزشکی
                  </span>
                  <div className="mt-1 space-y-1">
                    {results.veterinarians.map((v) => (
                      <div
                        key={v.id}
                        onClick={() => {
                          onClose();
                          navigate('/veterinarians');
                        }}
                        className="flex items-center justify-between p-2.5 hover:bg-sky-50/70 rounded-xl cursor-pointer text-xs sm:text-sm font-semibold text-slate-700 transition-colors group"
                      >
                        <div className="flex items-center gap-2.5 truncate">
                          <div className="w-8 h-8 rounded-lg bg-sky-100 text-sky-700 flex items-center justify-center shrink-0">
                            <User className="w-4 h-4" />
                          </div>
                          <span className="truncate">
                            دکتر {v.first_name} {v.last_name} ({v.specialty})
                          </span>
                        </div>
                        <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-sky-600 transition-transform group-hover:-translate-x-1 shrink-0" />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {results.owners.length > 0 && (
                <div>
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider px-2">
                    مالکان و مراجعین
                  </span>
                  <div className="mt-1 space-y-1">
                    {results.owners.map((o) => (
                      <div
                        key={o.id}
                        onClick={() => {
                          onClose();
                          navigate('/pet-owners');
                        }}
                        className="flex items-center justify-between p-2.5 hover:bg-purple-50/70 rounded-xl cursor-pointer text-xs sm:text-sm font-semibold text-slate-700 transition-colors group"
                      >
                        <div className="flex items-center gap-2.5 truncate">
                          <div className="w-8 h-8 rounded-lg bg-purple-100 text-purple-700 flex items-center justify-center shrink-0">
                            <Users className="w-4 h-4" />
                          </div>
                          <span className="truncate">
                            {o.first_name} {o.last_name} ({o.phone})
                          </span>
                        </div>
                        <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-purple-600 transition-transform group-hover:-translate-x-1 shrink-0" />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {results.pets.length === 0 &&
                results.veterinarians.length === 0 &&
                results.owners.length === 0 && (
                  <p className="text-xs text-slate-400 p-3 text-center">
                    موردی مطابق با «{query}» یافت نشد.
                  </p>
                )}
            </div>
          )}

          {/* Quick Actions List */}
          <div>
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider px-2">
              دسترسی سریع و دستورات بالینی
            </span>
            <div className="mt-1 space-y-1">
              {quickActions.map((item) => {
                const IconComponent = item.icon;
                return (
                  <div
                    key={item.id}
                    onClick={item.action}
                    className="flex items-center justify-between p-2.5 hover:bg-slate-100/80 dark:hover:bg-slate-800/80 rounded-xl cursor-pointer transition-colors group"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${item.iconColor}`}>
                        <IconComponent className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100">{item.title}</h4>
                        <p className="text-[11px] text-slate-400 dark:text-slate-500 leading-tight">{item.desc}</p>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-300 dark:text-slate-600 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-transform group-hover:-translate-x-1 shrink-0" />
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer Hint */}
        <div className="px-4 py-2.5 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 text-[11px] text-slate-400 dark:text-slate-500 flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Command className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>پالت هوشمند دستورات و جستجوی بالینی</span>
          </div>
          <span>برای بستن ESC را بزنید</span>
        </div>
      </div>
    </div>
  );
};
