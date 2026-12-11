import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useNavigate, useSearchParams } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AuthProvider, useAuth } from './context/AuthContext';
import { DataProvider } from './context/DataContext';
import { BookingPage } from './pages/BookingPage';
import { ExploreFieldsPage } from './pages/ExploreFieldsPage';
import { ExploreMatchesPage } from './pages/ExploreMatchesPage';
import { FieldDetailsPage } from './pages/FieldDetailsPage';
import { HomeDashboardPage } from './pages/HomeDashboardPage';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { ManageFieldsPage } from './pages/ManageFieldsPage';
import { MatchDetailsPage } from './pages/MatchDetailsPage';
import { MyMatchesPage } from './pages/MyMatchesPage';
import { MyReservationsPage } from './pages/MyReservationsPage';
import { OwnerDashboardPage } from './pages/OwnerDashboardPage';
import { RegisterPage } from './pages/RegisterPage';
import { UserProfilePage } from './pages/UserProfilePage';

function LandingOrAutostart() {
  const [searchParams] = useSearchParams();
  const { user, loginDemo } = useAuth();
  const navigate = useNavigate();
  const autostart = searchParams.get('autostart') === '1';

  useEffect(() => {
    if (autostart) {
      if (!user) {
        loginDemo('player');
      }
      navigate('/dashboard', { replace: true });
    }
  }, [autostart, user, loginDemo, navigate]);

  return <LandingPage />;
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <DataProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<LandingOrAutostart />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />

              <Route path="/fields" element={<ExploreFieldsPage />} />
              <Route path="/fields/:id" element={<FieldDetailsPage />} />
              <Route path="/matches" element={<ExploreMatchesPage />} />
              <Route path="/matches/:id" element={<MatchDetailsPage />} />

              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <HomeDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/booking"
                element={
                  <ProtectedRoute>
                    <BookingPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/booking/:fieldId"
                element={
                  <ProtectedRoute>
                    <BookingPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/reservations"
                element={
                  <ProtectedRoute>
                    <MyReservationsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/my-matches"
                element={
                  <ProtectedRoute>
                    <MyMatchesPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/owner"
                element={
                  <ProtectedRoute requireOwner>
                    <OwnerDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/owner/fields"
                element={
                  <ProtectedRoute requireOwner>
                    <ManageFieldsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <UserProfilePage />
                  </ProtectedRoute>
                }
              />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </DataProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
