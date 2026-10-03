import React, { useState, useEffect, useRef } from 'react';
import { Search, Clock, X, PawPrint, User as UserIcon, Sparkles } from 'lucide-react';
import { clinicService } from '../../services/clinic.service';
import { useNavigate } from 'react-router-dom';
import { getTodayShamsiString } from '../../utils/date';
import { AIAssistantModal } from '../ai/AIAssistantModal';

export const Header: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState<{ pets: any[]; owners: any[]; veterinarians: any[] } | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [isAIModalOpen, setIsAIModalOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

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
    <header className="h-16 bg-white border-b border-slate-200 px-8 flex items-center justify-between sticky top-0 z-30">
      {/* Search Bar */}
      <div className="relative w-96" ref={searchRef}>
        <div className="relative flex items-center">
          <Search className="w-4 h-4 text-slate-400 absolute right-3.5 pointer-events-none" />
          <input
            type="text"
            placeholder="جستجوی سریع بیماران، مالکان، دامپزشکان..."
            value={searchTerm}
            onChange={(e) => handleSearch(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 pr-10 pl-9 py-2 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all text-right"
          />
          {searchTerm && (
            <button
              onClick={() => {
                setSearchTerm('');
                setSearchResults(null);
                setIsOpen(false);
              }}
              className="absolute left-3 text-slate-400 hover:text-slate-600"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Search Results Dropdown */}
        {isOpen && searchResults && (
          <div className="absolute top-12 left-0 right-0 bg-white border border-slate-200 rounded-2xl shadow-xl p-3 z-50 max-h-96 overflow-y-auto text-right">
            {isSearching ? (
              <p className="text-xs text-slate-400 p-2">در حال جستجو...</p>
            ) : (
              <div className="space-y-3">
                {searchResults.pets.length > 0 && (
                  <div>
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider px-2">حیوانات و بیماران</span>
                    <div className="mt-1 space-y-1">
                      {searchResults.pets.map((p) => (
                        <div
                          key={p.id}
                          onClick={() => {
                            setIsOpen(false);
                            navigate('/pets');
                          }}
                          className="flex items-center gap-2 p-2 hover:bg-slate-50 rounded-lg cursor-pointer text-sm font-medium text-slate-700"
                        >
                          <PawPrint className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span>{p.name} ({p.species} - {p.breed || 'نژاد نامشخص'})</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {searchResults.veterinarians.length > 0 && (
                  <div>
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider px-2">دامپزشکان</span>
                    <div className="mt-1 space-y-1">
                      {searchResults.veterinarians.map((v) => (
                        <div
                          key={v.id}
                          onClick={() => {
                            setIsOpen(false);
                            navigate('/veterinarians');
                          }}
                          className="flex items-center gap-2 p-2 hover:bg-slate-50 rounded-lg cursor-pointer text-sm font-medium text-slate-700"
                        >
                          <UserIcon className="w-4 h-4 text-sky-600 shrink-0" />
                          <span>دکتر {v.first_name} {v.last_name} ({v.specialty})</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {searchResults.owners.length > 0 && (
                  <div>
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider px-2">مالکان مراجعین</span>
                    <div className="mt-1 space-y-1">
                      {searchResults.owners.map((o) => (
                        <div
                          key={o.id}
                          onClick={() => {
                            setIsOpen(false);
                            navigate('/pet-owners');
                          }}
                          className="flex items-center gap-2 p-2 hover:bg-slate-50 rounded-lg cursor-pointer text-sm font-medium text-slate-700"
                        >
                          <UserIcon className="w-4 h-4 text-purple-600 shrink-0" />
                          <span>{o.first_name} {o.last_name} ({o.phone})</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {searchResults.pets.length === 0 &&
                  searchResults.veterinarians.length === 0 &&
                  searchResults.owners.length === 0 && (
                    <p className="text-xs text-slate-400 p-2 text-center">موردی برای «{searchTerm}» یافت نشد.</p>
                  )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* AI Assistant & Date Indicator */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => setIsAIModalOpen(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-r from-indigo-50 to-blue-50 border border-indigo-200 text-indigo-700 hover:from-indigo-100 hover:to-blue-100 text-xs font-bold transition-all shadow-xs cursor-pointer"
          title="دستیار هوشمند بالینی و تریاژ"
        >
          <Sparkles className="w-3.5 h-3.5 text-indigo-600 animate-pulse" />
          <span>دستیار هوشمند بالینی</span>
        </button>

        <div className="flex items-center gap-2 text-xs font-semibold text-slate-600 bg-slate-100 px-3 py-1.5 rounded-full shadow-sm">
          <Clock className="w-3.5 h-3.5 text-emerald-600" />
          <span>امروز: {todayShamsi}</span>
        </div>
      </div>

      <AIAssistantModal
        isOpen={isAIModalOpen}
        onClose={() => setIsAIModalOpen(false)}
      />
    </header>
  );
};
