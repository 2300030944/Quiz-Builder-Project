import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Moon, Sun, User, Loader2, X } from 'lucide-react';
import { useSelector } from 'react-redux';
import axios from '../../api/axios';
import ThemeToggle from './ThemeToggle';
import NotificationDropdown from '../notifications/NotificationDropdown';

const Navbar = () => {
  const { user } = useSelector(state => state.auth);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const navigate = useNavigate();

  // Debounced search logic
  useEffect(() => {
    const delayDebounceFn = setTimeout(async () => {
      if (searchQuery.length >= 2) {
        setIsSearching(true);
        try {
          const res = await axios.get(`/search?query=${searchQuery}`);
          setSearchResults(res.data);
          setShowResults(true);
        } catch (err) {
          console.error(err);
        } finally {
          setIsSearching(false);
        }
      } else {
        setSearchResults([]);
        setShowResults(false);
      }
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  const handleResultClick = (quizId) => {
    setShowResults(false);
    setSearchQuery('');
    navigate(`/quiz/${quizId}/start`);
  };

  return (
    <header className="h-20 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 sticky top-0 z-40 px-8 flex items-center justify-between">
      {/* Search Bar */}
      <div className="relative w-96 group">
        <Search className={`absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 transition-colors ${searchQuery ? 'text-brand-primary' : 'text-slate-400'}`} />
        <input 
          type="text" 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onFocus={() => searchQuery.length >= 2 && setShowResults(true)}
          placeholder="Search quizzes, categories..." 
          className="w-full bg-slate-100 dark:bg-slate-800 border-none rounded-2xl py-3 pl-12 pr-10 focus:ring-2 focus:ring-brand-primary/20 transition-all outline-none text-sm font-medium"
        />
        {searchQuery && (
          <button 
            onClick={() => setSearchQuery('')}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
          >
            <X className="w-4 h-4" />
          </button>
        )}

        {/* Search Results Dropdown */}
        <AnimatePresence>
          {showResults && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="absolute left-0 right-0 mt-4 bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-100 dark:border-slate-800 overflow-hidden"
            >
              <div className="p-4 bg-slate-50 dark:bg-slate-800/50 flex justify-between items-center">
                 <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Search Results</span>
                 {isSearching && <Loader2 className="w-3 h-3 animate-spin text-brand-primary" />}
              </div>
              <div className="max-h-80 overflow-y-auto">
                {searchResults.length === 0 ? (
                  <div className="p-8 text-center text-slate-500 font-medium">No results found for "{searchQuery}"</div>
                ) : (
                  searchResults.map((quiz) => (
                    <div 
                      key={quiz.id}
                      onClick={() => handleResultClick(quiz.id)}
                      className="p-4 flex items-center gap-4 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer group"
                    >
                      <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-800 overflow-hidden flex-shrink-0">
                         <img src={quiz.thumbnail || 'https://images.unsplash.com/photo-1606326666430-2c2a03746603?w=200'} alt="" className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-1">
                        <p className="font-bold text-sm text-slate-900 dark:text-white line-clamp-1 group-hover:text-brand-primary transition-colors">{quiz.title}</p>
                        <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">{quiz.category} • {quiz.difficulty}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2">
          <NotificationDropdown />
          <ThemeToggle />
        </div>

        <div className="h-8 w-px bg-slate-200 dark:bg-slate-800"></div>

        <div 
          onClick={() => navigate('/profile')}
          className="flex items-center gap-4 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 p-2 rounded-2xl transition-colors group"
        >
          <div className="text-right">
            <p className="text-sm font-bold text-slate-900 dark:text-white leading-none group-hover:text-brand-primary transition-colors">{user?.name}</p>
            <p className="text-xs font-medium text-slate-400 mt-1 uppercase tracking-tighter">{user?.role}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-linear-to-br from-brand-primary to-brand-secondary p-0.5 shadow-lg shadow-brand-primary/20">
            <div className="w-full h-full bg-white dark:bg-slate-900 rounded-[10px] flex items-center justify-center overflow-hidden">
               {user?.profilePic ? (
                 <img src={user.profilePic} alt={user.name} className="w-full h-full object-cover" />
               ) : (
                 <User className="w-5 h-5 text-brand-primary" />
               )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
