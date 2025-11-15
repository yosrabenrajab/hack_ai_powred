import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

// Layouts
import AppLayout from './components/AppLayout'; // Import the new layout

// Pages
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import AssetsPage from './pages/AssetsPage';
import ProfilePage from './pages/ProfilePage';
import { Toaster } from 'sonner';

function App() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <div className="dark min-h-screen flex items-center justify-center">Loading...</div>;
  }
  
  return (
    <Router>
      <Routes>
        <Route path="/login" element={!user ? <LoginPage /> : <Navigate to="/dashboard" />} />
        <Route path="/register" element={!user ? <RegisterPage /> : <Navigate to="/dashboard" />} />
        
        {/* Protected Routes Wrapper */}
        <Route path="/*" element={user ? <AppLayout /> : <Navigate to="/login" />}>
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="assets" element={<AssetsPage />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route index element={<Navigate to="/dashboard" />} /> {/* Default route */}
        </Route>
      </Routes>
      <Toaster richColors theme="dark" />
    </Router>
  )
}

export default App