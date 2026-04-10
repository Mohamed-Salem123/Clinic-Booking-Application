import React, { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/authStore';
import { UserRole } from './types';

// Components
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import RoleRoute from './components/RoleRoute';

// Pages
import HomePage from './pages/HomePage';
import DoctorListPage from './pages/DoctorsPage';
import DoctorDetailsPage from './pages/DoctorDetailPage';
import LoginPage from './pages/LoginPage';
import RegisterPatientPage from './pages/RegisterPatientPage';
import RegisterClinicPage from './pages/RegisterClinicPage';
import PatientDashboardPage from './pages/PatientDashboardPage';
import PatientBookingsPage from './pages/PatientBookingsPage';
import PatientBookingDetailsPage from './pages/PatientBookingDetailsPage';
import PatientProfilePage from './pages/PatientProfilePage';
// Patient financial pages still need to be created
// import PatientFinancialsPage from './pages/PatientFinancialsPage';
import ClinicDashboardPage from './pages/ClinicDashboardPage';
import ClinicDoctorsPage from './pages/ClinicDoctorsPage';
import ClinicDoctorEditPage from './pages/ClinicDoctorEditPage';
import DoctorAvailabilityPage from './pages/SimpleAvailabilityPage';
import ClinicBookingsPage from './pages/ClinicBookingsPage';
import ClinicBookingDetailsPage from './pages/ClinicBookingDetailsPage';
import ClinicFinancialsPage from './pages/ClinicFinancialsPage';
import ClinicProfilePage from './pages/ClinicProfilePage';
import ClinicSearchPage from './pages/ClinicSearchPage';
import ClinicPatientsPage from './pages/ClinicPatientsPage';
import NotFoundPage from './pages/NotFoundPage';

// Dashboard redirect component
const DashboardRedirect: React.FC = () => {
  const { user, isAuthenticated } = useAuthStore();
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  if (user?.role === UserRole.PATIENT) {
    return <Navigate to="/patient/dashboard" replace />;
  } else {
    return <Navigate to="/clinic/dashboard" replace />;
  }
};

function App() {
  const { user, token, logout, isAuthenticated } = useAuthStore();
  
  // Check authentication state when app loads
  useEffect(() => {
    console.log("App initialized, checking auth state...");
    console.log("Authentication state:", { 
      isAuthenticated, 
      hasUser: !!user, 
      hasToken: !!token,
      user 
    });
    
    // Check localStorage directly
    const authStorage = localStorage.getItem('auth-storage');
    if (authStorage) {
      try {
        const parsed = JSON.parse(authStorage);
        console.log("App: localStorage auth state", parsed);
        
        // If there's an inconsistency between localStorage and store state, fix it
        if (parsed.state?.token && !isAuthenticated) {
          console.warn("App: Inconsistency detected - token exists but not authenticated");
        }
      } catch (e) {
        console.error("App: Error parsing auth storage", e);
      }
    }
    
    // If there's a token but no user, something is wrong - logout
    if (token && !user) {
      console.warn("App: Token exists but no user data found - logging out");
      logout();
    }
  }, [user, token, logout, isAuthenticated]);

  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="doctors" element={<DoctorListPage />} />
        <Route path="doctors/:id" element={<DoctorDetailsPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="register">
          <Route path="patient" element={<RegisterPatientPage />} />
          <Route path="clinic" element={<RegisterClinicPage />} />
          <Route index element={<Navigate to="/register/patient" replace />} />
        </Route>
        {/* Generic dashboard route to redirect based on role */}
        <Route path="dashboard" element={
          <DashboardRedirect />
        } />
      </Route>
      
      {/* Patient routes */}
      <Route
        path="/patient"
        element={
          <ProtectedRoute>
            <RoleRoute role="PATIENT">
              <Layout />
            </RoleRoute>
          </ProtectedRoute>
        }
      >
        <Route path="dashboard" element={<PatientDashboardPage />} />
        <Route path="bookings" element={<PatientBookingsPage />} />
        <Route path="bookings/:id" element={<PatientBookingDetailsPage />} />
        {/* <Route path="financials" element={<PatientFinancialsPage />} /> */}
        <Route path="profile" element={<PatientProfilePage />} />
        <Route index element={<Navigate to="/patient/dashboard" replace />} />
      </Route>

      {/* Clinic routes */}
      <Route
        path="/clinic"
        element={
          <ProtectedRoute>
            <RoleRoute role="CLINIC">
              <Layout />
            </RoleRoute>
          </ProtectedRoute>
        }
      >
        <Route path="dashboard" element={<ClinicDashboardPage />} />
  <Route path="doctors" element={<ClinicDoctorsPage />} />
  <Route path="doctors/:doctorId/edit" element={<ClinicDoctorEditPage />} />
  <Route path="doctors/:doctorId/availability" element={<DoctorAvailabilityPage />} />
        <Route path="bookings" element={<ClinicBookingsPage />} />
        <Route path="bookings/:id" element={<ClinicBookingDetailsPage />} />
        <Route path="search" element={<ClinicSearchPage />} />
        <Route path="patients" element={<ClinicPatientsPage />} />
        <Route path="financials" element={<ClinicFinancialsPage />} />
        <Route path="profile" element={<ClinicProfilePage />} />
        <Route index element={<Navigate to="/clinic/dashboard" replace />} />
      </Route>

      {/* Not found route */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default App;
