// App.jsx
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Unauthorized from './pages/Unauthorized';
import DoctorDashboard from './pages/doctor/Dashboard';
import AdminDashboard from './pages/admin/Dashboard';

import PatientOverview from './pages/patient/Dashboard';

import ReportGeneration from './pages/doctor/ReportGeneration';
import ReportView from './pages/doctor/ReportView';
import Reports from './pages/doctor/Reports';
import DoctorDetails from './pages/admin/DoctorDetails';
import ReportDetails from './pages/admin/ReportDetails';
import PatientAdminOverView from './pages/admin/PatientOverView';


function App() {
  return (
    <Router>
      <AuthProvider>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 2000,
            style: {
              background: '#1F3C88',
              color: '#FFFFFF',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              backdropFilter: 'blur(10px)',
              zIndex: 10000,
              marginTop: '50px',
            },
            success: {
              iconTheme: {
                primary: '#D9F42E',
                secondary: '#050726',
              },
            },
            error: {
              iconTheme: {
                primary: '#F3B6C6',
                secondary: '#050726',
              },
            },
          }}
        />
        
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/unauthorized" element={<Unauthorized />} />
          
          {/* Protected Doctor Routes */}
          <Route path="/doctor/dashboard" element={
            <ProtectedRoute allowedRoles={['doctor']}>
              <DoctorDashboard />
            </ProtectedRoute>
          } />

          {/*Protected Routes for Patient details}*/}
          <Route path="/doctor/dashboard/patient" element={
            <ProtectedRoute allowedRoles={['doctor']}>
              <PatientOverview/>
            </ProtectedRoute>
          }/>

          
          
          <Route path="/doctor/reports-generate" element={
            <ProtectedRoute allowedRoles={['doctor']}>
              <ReportGeneration />
            </ProtectedRoute>
          } />

          <Route path="/doctor/reports" element={
            <ProtectedRoute allowedRoles={['doctor']}>
              <Reports/>
            </ProtectedRoute>
          } />
          
          <Route path="/doctor/reports/:reportId" element={
            <ProtectedRoute allowedRoles={['doctor']}>
              <ReportView />
            </ProtectedRoute>
          } />
          
          {/* Protected Admin Routes */}
          <Route path="/admin/dashboard" element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminDashboard />
            </ProtectedRoute>
          } />

          <Route path="/admin/doctors" element={
            <ProtectedRoute allowedRoles={['admin']}>
              <DoctorDetails />
            </ProtectedRoute>
          } />

          <Route path="/admin/reports" element={
            <ProtectedRoute allowedRoles={['admin']}>
              <ReportDetails />
            </ProtectedRoute>
          } />
          

          {/* Protected Admin Patient Routes */}
          <Route path='/admin/patient' element={
            <ProtectedRoute allowedRoles={['admin']}>
              <PatientAdminOverView/>
            </ProtectedRoute>
          }/>

          {/* Default Redirects */}
          <Route path="/" element={<Navigate to="/login" replace />} />
          
          {/* Catch all route */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;