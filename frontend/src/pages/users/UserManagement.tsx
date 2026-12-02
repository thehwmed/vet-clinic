import React, { useEffect, useState } from 'react';
import { clinicService } from '../../services/clinic.service';
import { User } from '../../types';
import { UserX, UserCheck, Search } from 'lucide-react';
import { formatShamsi, toPersianDigits } from '../../utils/date';

export const UserManagement: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [roleFilter, setRoleFilter] = useState('');
  const [search, setSearch] = useState('');

  const loadUsers = async () => {
    try {
      const data = await clinicService.getUsers({
        role: roleFilter || undefined,
        search: search || undefined,
      });
      setUsers(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, [roleFilter]);

  const handleToggleStatus = async (user: User) => {
    const newStatus = !user.is_active;
    const actionText = newStatus ? 'فعال‌سازی' : 'غیرفعال‌سازی';
    if (!window.confirm(`آیا از ${actionText} حساب کاربری ${user.email} اطمینان دارید؟`)) return;

    try {
      await clinicService.updateUserStatus(user.id, newStatus);
      loadUsers();
    } catch (err: any) {
      alert(err.response?.data?.detail || 'تغییر وضعیت کاربر با خطا مواجه شد.');
    }
  };

  const getRoleName = (role: string) => {
    switch (role) {
      case 'admin':
        return 'مدیر سیستم';
      case 'veterinarian':
        return 'دامپزشک';
      case 'pet_owner':
        return 'صاحب حیوان';
      default:
        return role;
    }
  };

  return (
    <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-200">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-800 dark:text-slate-100">مدیریت کاربران و سطوح دسترسی (RBAC)</h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">مدیریت حساب‌های کاربری فعال در سامانه، تفکیک نقش‌ها و تعیین وضعیت دسترسی</p>
      </div>

      {/* Filter / Search */}
      <div className="neu-flat p-4 sm:p-5 rounded-3xl flex flex-col sm:flex-row gap-3 transition-colors">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-500 dark:text-slate-500 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="جستجو بر اساس آدرس ایمیل کاربر..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && loadUsers()}
            className="neu-input w-full pr-10 pl-4 py-2.5 rounded-xl text-xs sm:text-sm text-right dir-ltr text-slate-800 dark:text-slate-100 placeholder-slate-500 dark:placeholder-slate-500"
          />
        </div>

        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="neu-input px-3.5 py-2.5 rounded-xl text-xs sm:text-sm text-right text-slate-800 dark:text-slate-100 cursor-pointer"
        >
          <option value="">همه نقش‌های کاربری</option>
          <option value="admin">مدیر سیستم</option>
          <option value="veterinarian">متخصص دامپزشکی</option>
          <option value="pet_owner">سرپرست حیوان خانگی</option>
        </select>
      </div>

      {/* Users Table */}
      <div className="neu-flat rounded-3xl overflow-hidden transition-colors">
        {loading ? (
          <div className="flex items-center justify-center p-12">
            <div className="w-8 h-8 border-3 border-emerald-600 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-sm text-slate-600 dark:text-slate-300">
              <thead className="border-b border-slate-200/50 dark:border-slate-800 text-xs uppercase font-bold text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="py-4 px-6">شناسه</th>
                  <th className="py-4 px-6">آدرس ایمیل</th>
                  <th className="py-4 px-6">نقش سیستم</th>
                  <th className="py-4 px-6">وضعیت</th>
                  <th className="py-4 px-6">تاریخ ثبت‌نام</th>
                  <th className="py-4 px-6 text-left">عملیات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/40 dark:divide-slate-800/60">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-500/5 transition-colors">
                    <td className="py-4 px-6 font-semibold text-slate-800 dark:text-slate-100">#{toPersianDigits(u.id)}</td>
                    <td className="py-4 px-6 font-medium text-slate-700 dark:text-slate-200 dir-ltr text-right">{u.email}</td>
                    <td className="py-4 px-6">
                      <span
                        className={`px-2.5 py-1 text-xs font-bold rounded-xl border ${
                          u.role === 'admin'
                            ? 'bg-purple-500/10 text-purple-700 dark:text-purple-300 border-purple-500/20'
                            : u.role === 'veterinarian'
                            ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20'
                            : 'bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/20'
                        }`}
                      >
                        {getRoleName(u.role)}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      {u.is_active ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold rounded-xl bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20">
                          فعال
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold rounded-xl bg-rose-500/10 text-rose-700 dark:text-rose-300 border border-rose-500/20">
                          غیرفعال
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-6 text-xs text-slate-500 dark:text-slate-500">
                      {formatShamsi(u.created_at, 'long')}
                    </td>
                    <td className="py-4 px-6 text-left">
                      <button
                        onClick={() => handleToggleStatus(u)}
                        className={`neu-btn inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                          u.is_active
                            ? 'text-rose-600 dark:text-rose-400 hover:text-rose-700'
                            : 'text-emerald-600 dark:text-emerald-400 hover:text-emerald-700'
                        }`}
                      >
                        {u.is_active ? (
                          <>
                            <UserX className="w-3.5 h-3.5" />
                            <span>غیرفعال‌سازی</span>
                          </>
                        ) : (
                          <>
                            <UserCheck className="w-3.5 h-3.5" />
                            <span>فعال‌سازی</span>
                          </>
                        )}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
