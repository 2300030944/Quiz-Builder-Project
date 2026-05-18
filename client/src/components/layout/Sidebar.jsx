import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  LayoutDashboard, 
  BookOpen, 
  Trophy, 
  User, 
  Settings, 
  LogOut, 
  PlusCircle, 
  ShieldCheck,
  ChevronRight
} from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../../store/authSlice';

const Sidebar = () => {
  const location = useLocation();
  const dispatch = useDispatch();
  const { user } = useSelector(state => state.auth);

  const menuItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Quizzes', path: '/dashboard', icon: BookOpen },
    { name: 'Leaderboard', path: '/leaderboard', icon: Trophy },
    { name: 'Profile', path: '/profile', icon: User },
  ];

  const adminItems = [
    { name: 'Admin Panel', path: '/admin', icon: ShieldCheck },
    { name: 'Create Quiz', path: '/admin/create-quiz', icon: PlusCircle },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <aside className="w-72 h-screen fixed left-0 top-0 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 z-50 flex flex-col p-6 overflow-y-auto">
      <div className="flex items-center gap-3 mb-10 px-2">
        <div className="w-10 h-10 bg-linear-to-br from-brand-primary to-brand-secondary rounded-xl flex items-center justify-center text-white shadow-lg shadow-brand-primary/20">
          <BookOpen className="w-6 h-6" />
        </div>
        <span className="text-2xl font-black gradient-text">Quiz Maker</span>
      </div>

      <div className="flex-1 space-y-8">
        <div>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 px-4">Menu</p>
          <nav className="space-y-1">
            {menuItems.map((item) => (
              <Link 
                key={item.path} 
                to={item.path}
                className={isActive(item.path) ? 'nav-link-active' : 'nav-link'}
              >
                <item.icon className="w-5 h-5" />
                <span className="font-medium">{item.name}</span>
                {isActive(item.path) && <motion.div layoutId="activeNav" className="ml-auto"><ChevronRight className="w-4 h-4" /></motion.div>}
              </Link>
            ))}
          </nav>
        </div>

        {user?.role === 'ADMIN' && (
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 px-4">Administration</p>
            <nav className="space-y-1">
              {adminItems.map((item) => (
                <Link 
                  key={item.path} 
                  to={item.path}
                  className={isActive(item.path) ? 'nav-link-active' : 'nav-link'}
                >
                  <item.icon className="w-5 h-5" />
                  <span className="font-medium">{item.name}</span>
                </Link>
              ))}
            </nav>
          </div>
        )}
      </div>

      <div className="pt-6 border-t border-slate-100 dark:border-slate-800 space-y-1">
        <Link to="/settings" className="nav-link">
          <Settings className="w-5 h-5" />
          <span className="font-medium">Settings</span>
        </Link>
        <button 
          onClick={() => dispatch(logout())}
          className="w-full nav-link text-red-500 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/10"
        >
          <LogOut className="w-5 h-5" />
          <span className="font-medium">Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
