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
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">مدیریت کاربران و سطوح دسترسی (RBAC)</h1>
        <p className="text-sm text-slate-500 mt-0.5">مدیریت حساب‌های کاربری فعال در سامانه، تفکیک نقش‌ها و تعیین وضعیت دسترسی</p>
      </div>

      {/* Filter / Search */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="جستجو بر اساس آدرس ایمیل کاربر..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && loadUsers()}
            className="w-full bg-slate-50 border border-slate-200 pr-10 pl-4 py-2 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-right dir-ltr"
          />
        </div>

        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="bg-slate-50 border border-slate-200 px-3 py-2 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-right"
        >
          <option value="">همه نقش‌های کاربری</option>
          <option value="admin">مدیر سیستم (Admin)</option>
          <option value="veterinarian">دامپزشک (Veterinarian)</option>
          <option value="pet_owner">صاحب حیوان (Pet Owner)</option>
        </select>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center p-12">
            <div className="w-8 h-8 border-3 border-emerald-600 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-sm text-slate-600">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase font-bold text-slate-500">
                <tr>
                  <th className="py-3.5 px-6">شناسه</th>
                  <th className="py-3.5 px-6">آدرس ایمیل</th>
                  <th className="py-3.5 px-6">نقش سیستم</th>
                  <th className="py-3.5 px-6">وضعیت</th>
                  <th className="py-3.5 px-6">تاریخ ثبت‌نام</th>
                  <th className="py-3.5 px-6 text-left">عملیات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-4 px-6 font-semibold text-slate-800">#{toPersianDigits(u.id)}</td>
                    <td className="py-4 px-6 font-medium text-slate-700 dir-ltr text-right">{u.email}</td>
                    <td className="py-4 px-6">
                      <span
                        className={`px-2.5 py-1 text-xs font-bold rounded-full ${
                          u.role === 'admin'
                            ? 'bg-purple-100 text-purple-700'
                            : u.role === 'veterinarian'
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-blue-100 text-blue-700'
                        }`}
                      >
                        {getRoleName(u.role)}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      {u.is_active ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 text-xs font-semibold rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                          فعال
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 text-xs font-semibold rounded-full bg-rose-50 text-rose-700 border border-rose-200">
                          غیرفعال
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-6 text-xs text-slate-400">
                      {formatShamsi(u.created_at, 'long')}
                    </td>
                    <td className="py-4 px-6 text-left">
                      <button
                        onClick={() => handleToggleStatus(u)}
                        className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                          u.is_active
                            ? 'bg-rose-50 hover:bg-rose-100 text-rose-700'
                            : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700'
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
