import { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import axios from './api/axios';
import { setUser, logout } from './store/authSlice';

import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import QuizAttempt from './pages/QuizAttempt';
import Leaderboard from './pages/Leaderboard';
import AdminDashboard from './pages/AdminDashboard';
import CreateQuiz from './pages/CreateQuiz';
import Profile from './pages/Profile';
import LeaderboardPage from './pages/LeaderboardPage';
import NotFound from './pages/NotFound';
import DashboardLayout from './components/layout/DashboardLayout';
import StudyMaterials from './pages/StudyMaterials';

function App() {
  const { isAuthenticated, user, token } = useSelector((state) => state.auth);
  const dispatch = useDispatch();

  useEffect(() => {
    if (token) {
      const fetchProfile = async () => {
        try {
          const res = await axios.get('/user/profile');
          dispatch(setUser(res.data.user));
        } catch (err) {
          console.error("Session expired or invalid");
          dispatch(logout());
        }
      };
      fetchProfile();
    }
  }, [token, dispatch]);

  // Handle initial loading state when token exists but user isn't fetched yet
  if (token && !user) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-500 font-medium animate-pulse">Restoring session...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
      <Routes>
        <Route path="/login" element={!isAuthenticated ? <Login /> : <Navigate to="/dashboard" />} />
        <Route path="/register" element={!isAuthenticated ? <Register /> : <Navigate to="/dashboard" />} />
        
        {/* Protected Dashboard Routes */}
        <Route element={isAuthenticated ? <DashboardLayout /> : <Navigate to="/login" />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/leaderboard" element={<Leaderboard />} />
          <Route path="/leaderboard/:quizId" element={<LeaderboardPage />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/study-materials" element={<StudyMaterials />} />
          
          {/* Admin Routes */}
          <Route path="/admin" element={user?.role === 'ADMIN' ? <AdminDashboard /> : <Navigate to="/dashboard" />} />
          <Route path="/admin/create-quiz" element={user?.role === 'ADMIN' ? <CreateQuiz /> : <Navigate to="/dashboard" />} />
          <Route path="/admin/quiz/:id/edit" element={user?.role === 'ADMIN' ? <CreateQuiz /> : <Navigate to="/dashboard" />} />
        </Route>

        {/* Special Routes (e.g. Fullscreen Quiz) */}
        <Route path="/quiz/:id/start" element={isAuthenticated ? <QuizAttempt /> : <Navigate to="/login" />} />

        <Route path="/" element={<Navigate to={isAuthenticated ? "/dashboard" : "/login"} />} />
        
        {/* Fallback Route */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </div>
  );
}


export default App;
