import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { VoiceProvider } from './context/VoiceContext';
import { VoiceOrb } from './components/ui/VoiceOrb';
import AppLayout from './components/AppLayout';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import AssetsPage from './pages/AssetsPage';
import ProfilePage from './pages/ProfilePage';
import CourseDetailPage from './pages/CourseDetailPage'; // Ensure this is imported
import { Toaster } from 'sonner';

// Assuming you have a ProtectedRoute component like this
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, isLoading } = useAuth();
  if (isLoading) return <div>Loading...</div>; // Or a spinner
  return user ? <>{children}</> : <Navigate to="/login" />;
};




function App() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <div className="dark min-h-screen flex items-center justify-center">Loading...</div>;
  }

  return (
    <Router>
      <VoiceProvider>
        <Routes>
          <Route path="/login" element={!user ? <LoginPage /> : <Navigate to="/dashboard" />} />
          <Route path="/register" element={!user ? <RegisterPage /> : <Navigate to="/dashboard" />} />

          {/* --- REVISED PROTECTED ROUTES STRUCTURE --- */}
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <AppLayout />
              </ProtectedRoute>
            }
          >
            {/* Outlet in AppLayout will render these */}
            <Route index element={<Navigate to="/dashboard" />} />
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="assets" element={<AssetsPage />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route path="courses/:courseId" element={<CourseDetailPage />} />
            <Route path="courses/:courseId/lessons/:lessonId" element={<CourseDetailPage />} />
          </Route>

          {/* Optional: A catch-all route for 404s */}
          <Route path="*" element={<div>Page Not Found</div>} />

        </Routes>
        <VoiceOrb />
        <Toaster richColors theme="dark" />
      </VoiceProvider>
    </Router>
  );
}

export default App;