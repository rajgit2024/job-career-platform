import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'sonner';
import { useTheme } from './context/ThemeContext';
import { UserProvider } from './context/UserContext';
import ProtectedRoute from './components/ProtectedRoute';
import AppLayout from './components/AppLayout';
import { VoxelHudProvider } from './components/VoxelPlayerHud';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import JobsList from './pages/JobsList';
import AddJob from './pages/AddJob';
import EditJob from './pages/EditJob';
import JobMatch from './pages/JobMatch';
import Resumes from './pages/Resumes';
import Knowledge from './pages/Knowledge';
import Ask from './pages/Ask';
import Agent from './pages/Agent';
import NotFound from './pages/NotFound';

export default function App() {
  const { theme } = useTheme();

  return (
    <BrowserRouter>
      <Toaster theme={theme} position="top-right" richColors closeButton />
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route
          element={
            <ProtectedRoute>
              <UserProvider>
                <VoxelHudProvider>
                  <AppLayout />
                </VoxelHudProvider>
              </UserProvider>
            </ProtectedRoute>
          }
        >
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/jobs" element={<JobsList />} />
          <Route path="/jobs/new" element={<AddJob />} />
          <Route path="/jobs/:id/edit" element={<EditJob />} />
          <Route path="/jobs/:id/match" element={<JobMatch />} />
          <Route path="/resumes" element={<Resumes />} />
          <Route path="/knowledge" element={<Knowledge />} />
          <Route path="/ask" element={<Ask />} />
          <Route path="/agent" element={<Agent />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}
