import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute } from './components/protected/ProtectedRoute';
import { DashboardLayout } from './layouts/DashboardLayout';

// Page components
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
        {/* Public routes, no login needed */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Routes inside the user panel */}
        <Route
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          {/* Routes shared by roles */}
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/pets" element={<PetList />} />
          <Route path="/appointments" element={<AppointmentList />} />
          <Route path="/medical-records" element={<RecordList />} />
          <Route path="/vaccinations" element={<VaccinationList />} />
          <Route path="/prescriptions" element={<PrescriptionList />} />
          <Route path="/veterinarians" element={<VetList />} />

          {/* Routes for admin and vet */}
          <Route
            path="/pet-owners"
            element={
              <ProtectedRoute allowedRoles={['admin', 'veterinarian']}>
                <OwnerList />
              </ProtectedRoute>
            }
          />

          {/* Admin-only routes */}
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

        {/* Default routes */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  </ThemeProvider>
  );
};

export default App;
