import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { clinicService } from '../../services/clinic.service';
import { Pet, PetOwnerProfile } from '../../types';
import { useAuth } from '../../hooks/useAuth';
import { PawPrint, Plus, Trash2, Edit3, Search, Calendar, Weight, X, AlertCircle, Clock, ShieldCheck } from 'lucide-react';
import { formatShamsi, toPersianDigits } from '../../utils/date';
import { PetTimelineModal } from '../../components/pets/PetTimelineModal';
import { PetPassportModal } from '../../components/pets/PetPassportModal';
import { CardSkeleton } from '../../components/common/SkeletonLoader';

export const PetList: React.FC = () => {
  const { role } = useAuth();
  const navigate = useNavigate();
  const [pets, setPets] = useState<Pet[]>([]);
  const [owners, setOwners] = useState<PetOwnerProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [speciesFilter, setSpeciesFilter] = useState('');
  const [selectedTimelinePet, setSelectedTimelinePet] = useState<Pet | null>(null);
  const [selectedPassportPet, setSelectedPassportPet] = useState<Pet | null>(null);

  // وضعیت باز بودن مودال و متغیرهای فرم
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPet, setEditingPet] = useState<Pet | null>(null);
  const [name, setName] = useState('');
  const [species, setSpecies] = useState('سگ');
  const [breed, setBreed] = useState('');
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [birthDate, setBirthDate] = useState('');
  const [weight, setWeight] = useState<number | ''>('');
  const [notes, setNotes] = useState('');
  const [ownerId, setOwnerId] = useState<number | ''>('');
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const loadPets = async () => {
    try {
      const data = await clinicService.getPets({
        search: search || undefined,
        species: speciesFilter || undefined,
      });
      setPets(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPets();
  }, [speciesFilter]);

  useEffect(() => {
    if (role === 'admin' || role === 'veterinarian') {
      clinicService.getPetOwners().then(setOwners).catch(console.error);
    }
  }, [role]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadPets();
  };

  const openCreateModal = () => {
    setEditingPet(null);
    setName('');
    setSpecies('سگ');
    setBreed('');
    setGender('male');
    setBirthDate('');
    setWeight('');
    setNotes('');
    setOwnerId(owners.length > 0 ? owners[0].id : '');
    setFormError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (pet: Pet) => {
    setEditingPet(pet);
    setName(pet.name);
    setSpecies(pet.species);
    setBreed(pet.breed || '');
    setGender(pet.gender);
    setBirthDate(pet.birth_date || '');
    setWeight(pet.weight || '');
    setNotes(pet.notes || '');
    setOwnerId(pet.owner_id);
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSaving(true);

    const payload: any = {
      name,
      species,
      breed: breed || null,
      gender,
      birth_date: birthDate || null,
      weight: weight ? Number(weight) : null,
      notes: notes || null,
    };

    if (role === 'admin' || role === 'veterinarian') {
      if (!ownerId && !editingPet) {
        setFormError('لطفاً صاحب حیوان را از فهرست انتخاب فرمایید.');
        setSaving(false);
        return;
      }
      if (ownerId) {
        payload.owner_id = Number(ownerId);
      }
    }

    try {
      if (editingPet) {
        await clinicService.updatePet(editingPet.id, payload);
      } else {
        await clinicService.createPet(payload);
      }
      setIsModalOpen(false);
      loadPets();
    } catch (err: any) {
      setFormError(err.response?.data?.detail || 'ذخیره اطلاعات حیوان با خطا مواجه شد.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('آیا از حذف پرونده این حیوان اطمینان دارید؟')) return;
    try {
      await clinicService.deletePet(id);
      loadPets();
    } catch (err: any) {
      alert(err.response?.data?.detail || 'امکان حذف حیوانی که دارای سابقه بالینی یا واکسیناسیون است وجود ندارد.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">
            {role === 'pet_owner' ? 'حیوانات من' : 'پرونده بیماران کلینیک'}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">مدیریت اطلاعات هویتی، سوابق فیزیولوژیک و وضعیت سلامت بیماران</p>
        </div>
        <button
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-600/20 transition-all cursor-pointer active:scale-[0.98]"
        >
          <Plus className="w-4 h-4" />
          <span>ثبت حیوان جدید</span>
        </button>
      </div>

      {/* Filters Bar */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col sm:flex-row gap-3 transition-colors">
        <form onSubmit={handleSearchSubmit} className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="جستجو بر اساس نام یا نژاد حیوان..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 pr-10 pl-4 py-2 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-right text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 transition-colors"
          />
        </form>

        <select
          value={speciesFilter}
          onChange={(e) => setSpeciesFilter(e.target.value)}
          className="bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-right text-slate-800 dark:text-slate-100 transition-colors"
        >
          <option value="">همه گونه‌ها</option>
          <option value="سگ">سگ</option>
          <option value="گربه">گربه</option>
          <option value="پرنده">پرنده</option>
          <option value="خرگوش">خرگوش</option>
          <option value="سایر">سایر گونه‌ها</option>
        </select>
      </div>

      {/* Pets Grid */}
      {loading ? (
        <CardSkeleton count={6} />
      ) : pets.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 p-12 rounded-3xl border border-slate-200/80 dark:border-slate-800 text-center transition-colors">
          <div className="w-16 h-16 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto mb-4">
            <PawPrint className="w-8 h-8" />
          </div>
          <h3 className="font-bold text-slate-800 dark:text-slate-100 text-base mb-1">حیوانی ثبت نشده است</h3>
          <p className="text-xs text-slate-400 dark:text-slate-500 max-w-sm mx-auto mb-6">
            با کلیک بر روی دکمه زیر اولین پرونده بیمار یا حیوان خانگی خود را ثبت نمایید.
          </p>
          <button
            onClick={openCreateModal}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold cursor-pointer transition-all"
          >
            ثبت اولین حیوان
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {pets.map((pet) => (
            <div
              key={pet.id}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 shadow-xs hover:shadow-md transition-all relative overflow-hidden group flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold text-lg shrink-0">
                      <PawPrint className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-800 dark:text-slate-100 text-lg leading-tight">{pet.name}</h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5">
                        {pet.species} {pet.breed ? `• ${pet.breed}` : ''}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 opacity-90">
                    <button
                      onClick={() => openEditModal(pet)}
                      className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-colors cursor-pointer"
                      title="ویرایش"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(pet.id)}
                      className="p-1.5 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg text-slate-400 dark:text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 transition-colors cursor-pointer"
                      title="حذف"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Bio info */}
                <div className="grid grid-cols-2 gap-2 text-xs py-3 border-y border-slate-100 dark:border-slate-800 mb-3">
                  <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                    <span className="text-slate-400 dark:text-slate-500">جنسیت:</span>
                    <span className="font-semibold">{pet.gender === 'male' ? 'نر' : 'ماده'}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                    <Weight className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
                    <span>{pet.weight ? `${toPersianDigits(pet.weight)} کیلوگرم` : 'ثبت‌نشده'}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300 col-span-2">
                    <Calendar className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
                    <span>تاریخ تولد: {pet.birth_date ? formatShamsi(pet.birth_date, 'long') : 'نامشخص'}</span>
                  </div>
                </div>

                {pet.notes && (
                  <p className="text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/50 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800 italic mb-3">
                    «{pet.notes}»
                  </p>
                )}

                {role !== 'pet_owner' && pet.owner && (
                  <div className="pt-2 text-[11px] text-slate-400 dark:text-slate-500 flex justify-between">
                    <span>صاحب حیوان: {pet.owner.first_name} {pet.owner.last_name}</span>
                    <span className="dir-ltr text-right">{toPersianDigits(pet.owner.phone)}</span>
                  </div>
                )}
              </div>

              {/* Pet Quick Actions */}
              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-1.5">
                <button
                  type="button"
                  onClick={() => setSelectedTimelinePet(pet)}
                  className="flex-1 inline-flex items-center justify-center gap-1 py-1.5 px-2 bg-slate-50 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-slate-700 dark:text-slate-300 hover:text-emerald-700 dark:hover:text-emerald-400 rounded-xl text-xs font-semibold border border-slate-200/80 dark:border-slate-700 transition-colors cursor-pointer"
                  title="مشاهده خط زمانی پرونده و سوابق سلامت"
                >
                  <Clock className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>تایم‌لاین</span>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedPassportPet(pet)}
                  className="flex-1 inline-flex items-center justify-center gap-1 py-1.5 px-2 bg-slate-50 dark:bg-slate-800 hover:bg-sky-50 dark:hover:bg-sky-950/40 text-slate-700 dark:text-slate-300 hover:text-sky-700 dark:hover:text-sky-400 rounded-xl text-xs font-semibold border border-slate-200/80 dark:border-slate-700 transition-colors cursor-pointer"
                  title="صدور و چاپ شناسنامه سلامت رسمی"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                  <span>شناسنامه</span>
                </button>

                <button
                  type="button"
                  onClick={() => navigate(`/appointments?new=true&pet_id=${pet.id}`)}
                  className="inline-flex items-center justify-center gap-1 py-1.5 px-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold transition-colors cursor-pointer shadow-xs"
                  title="رزرو نوبت ویزیت برای این بیمار"
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>نوبت</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal: Add / Edit Pet */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 z-50 animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-2xl sm:rounded-3xl max-w-lg w-full p-4 sm:p-6 max-h-[92vh] overflow-y-auto shadow-2xl border border-slate-200/80 dark:border-slate-800 animate-in zoom-in-95 duration-150 text-right transition-colors">
            <div className="flex items-center justify-between pb-3 sm:pb-4 border-b border-slate-100 dark:border-slate-800 mb-4">
              <h2 className="text-base sm:text-lg font-bold text-slate-800 dark:text-slate-100">
                {editingPet ? 'ویرایش مشخصات بیمار' : 'ثبت پرونده حیوان جدید'}
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 cursor-pointer p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="mb-4 p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs rounded-xl flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5 sm:space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">نام حیوان *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="مثال: میلو"
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-slate-800 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">گونه جانوری *</label>
                  <select
                    value={species}
                    onChange={(e) => setSpecies(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-slate-800 dark:text-slate-100"
                  >
                    <option value="سگ">سگ</option>
                    <option value="گربه">گربه</option>
                    <option value="پرنده">پرنده</option>
                    <option value="خرگوش">خرگوش</option>
                    <option value="سایر">سایر</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">نژاد</label>
                  <input
                    type="text"
                    value={breed}
                    onChange={(e) => setBreed(e.target.value)}
                    placeholder="مثال: گلدن رتریور"
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-slate-800 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">جنسیت *</label>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value as 'male' | 'female')}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-slate-800 dark:text-slate-100"
                  >
                    <option value="male">نر</option>
                    <option value="female">ماده</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    تاریخ تولد {birthDate && <span className="text-emerald-600 dark:text-emerald-400 font-normal">({formatShamsi(birthDate, 'short')})</span>}
                  </label>
                  <input
                    type="date"
                    value={birthDate}
                    onChange={(e) => setBirthDate(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dir-ltr text-right text-slate-800 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">وزن (کیلوگرم)</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    value={weight}
                    onChange={(e) => setWeight(e.target.value === '' ? '' : Number(e.target.value))}
                    placeholder="مثال: ۱۲.۵"
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dir-ltr text-right text-slate-800 dark:text-slate-100"
                  />
                </div>
              </div>

              {(role === 'admin' || role === 'veterinarian') && (
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    انتخاب صاحب حیوان (مشتری/مراجع) *
                  </label>
                  <select
                    required
                    value={ownerId}
                    onChange={(e) => setOwnerId(e.target.value === '' ? '' : Number(e.target.value))}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-right text-slate-800 dark:text-slate-100"
                  >
                    <option value="">-- انتخاب از فهرست مالکین --</option>
                    {owners.map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.first_name} {o.last_name} ({toPersianDigits(o.phone)})
                      </option>
                    ))}
                  </select>
                  {owners.length === 0 && (
                    <p className="text-[11px] text-amber-600 dark:text-amber-400 mt-1">
                      هیچ صاحب حیوانی ثبت نشده است. ابتدا از بخش مالکین یک حساب ایجاد فرمایید.
                    </p>
                  )}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">یادداشت‌های بالینی / حساسیت‌ها</label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="حساسیت غذایی، ویژگی‌های رفتاری، سوابق جراحی..."
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-slate-800 dark:text-slate-100"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl cursor-pointer transition-colors"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-600/20 disabled:opacity-50 cursor-pointer transition-all active:scale-[0.98]"
                >
                  {saving ? 'در حال ذخیره‌سازی...' : editingPet ? 'بروزرسانی پرونده' : 'ثبت پرونده بیمار'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Pet Timeline Modal */}
      <PetTimelineModal
        pet={selectedTimelinePet}
        isOpen={!!selectedTimelinePet}
        onClose={() => setSelectedTimelinePet(null)}
      />

      {/* Pet Health Passport Modal */}
      <PetPassportModal
        pet={selectedPassportPet}
        isOpen={!!selectedPassportPet}
        onClose={() => setSelectedPassportPet(null)}
      />
    </div>
  );
};
