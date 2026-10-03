import React, { useState, useEffect, useRef } from 'react';
import { Search, Clock, X, PawPrint, User as UserIcon, Sparkles, Menu, Sun, Moon } from 'lucide-react';
import { clinicService } from '../../services/clinic.service';
import { useNavigate } from 'react-router-dom';
import { getTodayShamsiString } from '../../utils/date';
import { AIAssistantModal } from '../ai/AIAssistantModal';
import { useTheme } from '../../context/ThemeContext';

interface HeaderProps {
  onToggleMobileMenu?: () => void;
  onOpenCommandPalette?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onToggleMobileMenu, onOpenCommandPalette }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState<{ pets: any[]; owners: any[]; veterinarians: any[] } | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [isAIModalOpen, setIsAIModalOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = async (val: string) => {
    setSearchTerm(val);
    if (val.trim().length >= 2) {
      setIsSearching(true);
      try {
        const res = await clinicService.searchGlobal(val.trim());
        setSearchResults(res);
        setIsOpen(true);
      } catch (err) {
        console.error('Search error', err);
      } finally {
        setIsSearching(false);
      }
    } else {
      setSearchResults(null);
      setIsOpen(false);
    }
  };

  const todayShamsi = getTodayShamsiString();

  return (
    <header className="h-16 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 px-3 sm:px-6 lg:px-8 flex items-center justify-between sticky top-0 z-30 gap-2 sm:gap-4 transition-colors duration-200">
      {/* Left side: Hamburger button (mobile) + Search bar */}
      <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
        {onToggleMobileMenu && (
          <button
            onClick={onToggleMobileMenu}
            className="lg:hidden p-2 -mr-1 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer shrink-0"
            aria-label="باز کردن منو"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}

        {/* Responsive Search Bar */}
        <div className="relative flex-1 max-w-[220px] sm:max-w-xs md:max-w-md" ref={searchRef}>
          <div className="relative flex items-center">
            <button
              type="button"
              onClick={onOpenCommandPalette}
              className="p-1 text-slate-400 dark:text-slate-500 hover:text-emerald-600 dark:hover:text-emerald-400 absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer transition-colors"
              title="جستجوی پیشرفته و دستورات"
            >
              <Search className="w-4 h-4 pointer-events-none" />
            </button>
            <input
              type="text"
              placeholder="جستجوی سریع در سامانه..."
              value={searchTerm}
              onChange={(e) => handleSearch(e.target.value)}
              className="w-full bg-slate-100/70 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/80 pr-9 pl-8 py-1.5 sm:py-2 rounded-xl text-xs sm:text-sm text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 dark:focus:border-emerald-400 transition-all text-right"
            />
            {searchTerm && (
              <button
                onClick={() => {
                  setSearchTerm('');
                  setSearchResults(null);
                  setIsOpen(false);
                }}
                className="absolute left-2.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Search Results Dropdown */}
          {isOpen && searchResults && (
            <div className="absolute top-11 sm:top-12 left-0 right-0 sm:right-auto sm:w-80 md:w-96 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl p-3 z-50 max-h-80 sm:max-h-96 overflow-y-auto text-right">
              {isSearching ? (
                <p className="text-xs text-slate-400 dark:text-slate-500 p-2">در حال جستجو...</p>
              ) : (
                <div className="space-y-3">
                  {searchResults.pets.length > 0 && (
                    <div>
                      <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider px-2">حیوانات و بیماران</span>
                      <div className="mt-1 space-y-1">
                        {searchResults.pets.map((p) => (
                          <div
                            key={p.id}
                            onClick={() => {
                              setIsOpen(false);
                              navigate('/pets');
                            }}
                            className="flex items-center gap-2 p-2 hover:bg-slate-50 dark:hover:bg-slate-800/80 rounded-lg cursor-pointer text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200"
                          >
                            <PawPrint className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                            <span className="truncate">{p.name} ({p.species} - {p.breed || 'نژاد نامشخص'})</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {searchResults.veterinarians.length > 0 && (
                    <div>
                      <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider px-2">دامپزشکان</span>
                      <div className="mt-1 space-y-1">
                        {searchResults.veterinarians.map((v) => (
                          <div
                            key={v.id}
                            onClick={() => {
                              setIsOpen(false);
                              navigate('/veterinarians');
                            }}
                            className="flex items-center gap-2 p-2 hover:bg-slate-50 dark:hover:bg-slate-800/80 rounded-lg cursor-pointer text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200"
                          >
                            <UserIcon className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
                            <span className="truncate">دکتر {v.first_name} {v.last_name} ({v.specialty})</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {searchResults.owners.length > 0 && (
                    <div>
                      <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider px-2">مالکان مراجعین</span>
                      <div className="mt-1 space-y-1">
                        {searchResults.owners.map((o) => (
                          <div
                            key={o.id}
                            onClick={() => {
                              setIsOpen(false);
                              navigate('/pet-owners');
                            }}
                            className="flex items-center gap-2 p-2 hover:bg-slate-50 dark:hover:bg-slate-800/80 rounded-lg cursor-pointer text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200"
                          >
                            <UserIcon className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0" />
                            <span className="truncate">{o.first_name} {o.last_name} ({o.phone})</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {searchResults.pets.length === 0 &&
                    searchResults.veterinarians.length === 0 &&
                    searchResults.owners.length === 0 && (
                      <p className="text-xs text-slate-400 dark:text-slate-500 p-2 text-center">موردی برای «{searchTerm}» یافت نشد.</p>
                    )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Right side: Dark Mode Toggle, AI Assistant & Date Indicator */}
      <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
        {/* Theme Switcher Button */}
        <button
          type="button"
          onClick={toggleTheme}
          className="p-2 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-amber-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-all duration-200 cursor-pointer shadow-2xs"
          title={theme === 'dark' ? 'تغییر به حالت روز (روشن)' : 'تغییر به حالت شب (تاریک)'}
          aria-label="تغییر تم شب و روز"
        >
          {theme === 'dark' ? (
            <Sun className="w-4 h-4 text-amber-400 transition-transform duration-300 rotate-0 hover:rotate-45" />
          ) : (
            <Moon className="w-4 h-4 text-slate-600 transition-transform duration-300 rotate-0 hover:-rotate-12" />
          )}
        </button>

        <button
          onClick={() => setIsAIModalOpen(true)}
          className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full bg-gradient-to-r from-indigo-50 to-blue-50 dark:from-indigo-950/70 dark:to-blue-950/70 border border-indigo-200 dark:border-indigo-800/60 text-indigo-700 dark:text-indigo-300 hover:from-indigo-100 hover:to-blue-100 dark:hover:from-indigo-900/80 dark:hover:to-blue-900/80 text-xs font-bold transition-all shadow-xs cursor-pointer"
          title="دستیار هوشمند بالینی و تریاژ"
        >
          <Sparkles className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 animate-pulse shrink-0" />
          <span className="hidden sm:inline">دستیار هوشمند بالینی</span>
          <span className="sm:hidden text-[11px]">CDSS</span>
        </button>

        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800/90 border border-slate-200/50 dark:border-slate-700/50 px-2.5 sm:px-3 py-1.5 rounded-full shadow-xs">
          <Clock className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span className="hidden md:inline">امروز: </span>
          <span className="text-[11px] sm:text-xs">{todayShamsi}</span>
        </div>
      </div>

      <AIAssistantModal
        isOpen={isAIModalOpen}
        onClose={() => setIsAIModalOpen(false)}
      />
    </header>
  );
};
