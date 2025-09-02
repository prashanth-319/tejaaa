import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { PWAProvider } from './contexts/PWAContext';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import Home from './pages/Home';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import Dashboard from './pages/Dashboard';
import TripPlanning from './pages/TripPlanning';
import Itinerary from './pages/Itinerary';
import GuideDiscovery from './pages/GuideDiscovery';
import GuideProfile from './pages/GuideProfile';
import BookingManagement from './pages/BookingManagement';
import GuideDashboard from './pages/guide/GuideDashboard';
import NotificationBanner from './components/common/NotificationBanner';
import LoadingSpinner from './components/common/LoadingSpinner';

// Protected Route component
const ProtectedRoute: React.FC<{ children: React.ReactNode; requiredRole?: string }> = ({ 
  children, 
  requiredRole 
}) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (requiredRole && user.role !== requiredRole) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
};

function AppContent() {
  const { user, loading } = useAuth();

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar />
      <NotificationBanner />
      
      <main className="flex-grow">
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<Home />} />
          <Route 
            path="/login" 
            element={user ? <Navigate to="/dashboard" replace /> : <Login />} 
          />
          <Route 
            path="/register" 
            element={user ? <Navigate to="/dashboard" replace /> : <Register />} 
          />
          
          {/* Protected routes */}
          <Route 
            path="/dashboard" 
            element={
              <ProtectedRoute>
                {user?.role === 'guide' ? <GuideDashboard /> : <Dashboard />}
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/trip-planning" 
            element={
              <ProtectedRoute requiredRole="tourist">
                <TripPlanning />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/itinerary/:tripId" 
            element={
              <ProtectedRoute>
                <Itinerary />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/guides" 
            element={
              <ProtectedRoute>
                <GuideDiscovery />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/guides/:guideId" 
            element={
              <ProtectedRoute>
                <GuideProfile />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/bookings" 
            element={
              <ProtectedRoute>
                <BookingManagement />
              </ProtectedRoute>
            } 
          />
          
          {/* Catch all route */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      
      <Footer />
    </div>
  );
}

function App() {
  return (
    <PWAProvider>
      <AuthProvider>
        <Router>
          <AppContent />
        </Router>
      </AuthProvider>
    </PWAProvider>
  );
}

export default App;