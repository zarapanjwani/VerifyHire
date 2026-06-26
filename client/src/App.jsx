import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';

import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import JobAnalysis from './pages/JobAnalysis';
import RecruiterVerify from './pages/RecruiterVerify';
import OfferLetter from './pages/OfferLetter';
import Community from './pages/Community';
import AppLayout from './components/layout/AppLayout';

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-neutral-50">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 border-3 border-primary-600 border-t-transparent rounded-full animate-spin" 
             style={{ borderWidth: '3px' }} />
        <p className="text-neutral-500 text-sm">Loading TrustGraph...</p>
      </div>
    </div>
  );
  return isAuthenticated ? children : <Navigate to="/login" replace />;
};

const PublicRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return null;
  return !isAuthenticated ? children : <Navigate to="/dashboard" replace />;
};

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#0f172a',
              color: '#f8fafc',
              borderRadius: '12px',
              fontSize: '14px',
              fontFamily: 'Inter, sans-serif',
              padding: '12px 16px',
              boxShadow: '0 10px 40px rgba(0,0,0,0.15)'
            },
            success: {
              iconTheme: { primary: '#16A34A', secondary: '#fff' }
            },
            error: {
              iconTheme: { primary: '#DC2626', secondary: '#fff' }
            }
          }}
        />
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
          <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
          <Route path="/dashboard" element={<ProtectedRoute><AppLayout><Dashboard /></AppLayout></ProtectedRoute>} />
          <Route path="/analyze/job" element={<ProtectedRoute><AppLayout><JobAnalysis /></AppLayout></ProtectedRoute>} />
          <Route path="/analyze/recruiter" element={<ProtectedRoute><AppLayout><RecruiterVerify /></AppLayout></ProtectedRoute>} />
          <Route path="/analyze/offer" element={<ProtectedRoute><AppLayout><OfferLetter /></AppLayout></ProtectedRoute>} />
          <Route path="/community" element={<ProtectedRoute><AppLayout><Community /></AppLayout></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
