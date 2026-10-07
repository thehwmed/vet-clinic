import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute } from './components/protected/ProtectedRoute';
import { DashboardLayout } from './layouts/DashboardLayout';

// کامپوننت صفحات
import { Login } from './pages/auth/Login';
import { Register } from './pages/auth/Register';
import { Dashboard } from './pages/dashboard/Dashboard';
import { PetList } from './pages/pets/PetList';
import { AppointmentList } from './pages/appointments/AppointmentList';
import { RecordList } from './pages/medical-records/RecordList';
import { VaccinationList } from './pages/vaccinations/VaccinationList';
import { PrescriptionList } from './pages/prescriptions/PrescriptionList';
import { VetList } from './pages/veterinarians/VetList';
import { OwnerList } from './pages/pet-owners/OwnerList';
import { UserManagement } from './pages/users/UserManagement';
import { AISettings } from './pages/settings/AISettings';
import { ThemeProvider } from './context/ThemeContext';

export const App: React.FC = () => {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <Routes>
        {/* روت‌های عمومی بدون نیاز به لاگین */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* روت‌های داخل پنل کاربری */}
        <Route
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          {/* روت‌های مشترک بین نقش‌ها */}
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/pets" element={<PetList />} />
          <Route path="/appointments" element={<AppointmentList />} />
          <Route path="/medical-records" element={<RecordList />} />
          <Route path="/vaccinations" element={<VaccinationList />} />
          <Route path="/prescriptions" element={<PrescriptionList />} />
          <Route path="/veterinarians" element={<VetList />} />

          {/* روت‌های مخصوص ادمین و دامپزشک */}
          <Route
            path="/pet-owners"
            element={
              <ProtectedRoute allowedRoles={['admin', 'veterinarian']}>
                <OwnerList />
              </ProtectedRoute>
            }
          />

          {/* روت‌های مخصوص ادمین */}
          <Route
            path="/users"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <UserManagement />
              </ProtectedRoute>
            }
          />
          <Route
            path="/settings/ai"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AISettings />
              </ProtectedRoute>
            }
          />
        </Route>

        {/* مسیرهای پیش‌فرض */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  </ThemeProvider>
  );
};

export default App;
