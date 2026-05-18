import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import axios from '../api/axios';
import { Sparkles, TrendingUp, Clock, Star, ArrowRight, LayoutGrid, Cpu, Atom, Landmark, Calculator, Palette, Languages } from 'lucide-react';
import { useSelector } from 'react-redux';
import HeroSection from '../components/dashboard/HeroSection';
import QuizCard from '../components/ui/QuizCard';

const categories = [
  { name: 'All', icon: LayoutGrid },
  { name: 'Technology', icon: Cpu },
  { name: 'Science', icon: Atom },
  { name: 'History', icon: Landmark },
  { name: 'Math', icon: Calculator },
  { name: 'Arts', icon: Palette },
  { name: 'Languages', icon: Languages },
];

const Dashboard = () => {
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const navigate = useNavigate();
  const { user } = useSelector(state => state.auth);

  useEffect(() => {
    const fetchQuizzes = async () => {
      try {
        setLoading(true);
        // Using the updated /quiz/all with category query parameter
        const url = `/quiz/all${selectedCategory !== 'All' ? `?category=${selectedCategory}` : ''}`;
        const res = await axios.get(url);
        setQuizzes(res.data || []);
      } catch (err) {
        console.error("Failed to fetch quizzes", err);
      } finally {
        setLoading(false);
      }
    };
    fetchQuizzes();
  }, [selectedCategory]);

  const handleQuizAction = (type, id) => {
    if (type === 'start') {
       navigate(`/quiz/${id}/start`);
    } else if (type === 'edit') {
       navigate(`/admin/quiz/${id}/edit`);
    }
  };

  return (
    <div className="space-y-12 pb-20">
      <HeroSection />

      {/* Categories Section */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
        {categories.map((cat, idx) => (
          <motion.button
            key={cat.name}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setSelectedCategory(cat.name)}
            className={`p-5 glass-card rounded-[32px] flex flex-col items-center gap-3 transition-all border-2 ${
              selectedCategory === cat.name 
                ? 'border-brand-primary bg-white dark:bg-slate-900 shadow-xl shadow-brand-primary/10' 
                : 'border-transparent hover:border-slate-200 dark:hover:border-slate-800'
            }`}
          >
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
              selectedCategory === cat.name ? 'bg-brand-primary text-white' : 'bg-brand-primary/10 text-brand-primary'
            }`}>
              <cat.icon className="w-6 h-6" />
            </div>
            <span className={`text-[10px] font-black uppercase tracking-widest ${
              selectedCategory === cat.name ? 'text-brand-primary' : 'text-slate-500'
            }`}>
              {cat.name}
            </span>
          </motion.button>
        ))}
      </div>

      {/* Main Quizzes Grid */}
      <section>
        <div className="flex justify-between items-center mb-10">
          <div>
            <h2 className="text-4xl font-black flex items-center gap-4">
              <Star className="w-10 h-10 text-amber-400 fill-amber-400" /> 
              {selectedCategory === 'All' ? 'Curated Challenges' : `${selectedCategory} Quizzes`}
            </h2>
            <p className="text-slate-500 font-medium mt-2">Expertly designed to push your limits.</p>
          </div>
          {quizzes.length > 0 && (
             <span className="px-5 py-2 bg-slate-100 dark:bg-slate-800 rounded-full text-xs font-black text-slate-500 uppercase tracking-widest">
               {quizzes.length} Results
             </span>
          )}
        </div>

        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10"
            >
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-[450px] bg-slate-100 dark:bg-slate-900/50 rounded-[40px] animate-pulse"></div>
              ))}
            </motion.div>
          ) : quizzes.length === 0 ? (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="glass-card p-20 text-center rounded-[50px] border-dashed border-4 border-slate-100 dark:border-slate-800"
            >
              <LayoutGrid className="w-16 h-16 text-slate-200 mx-auto mb-6" />
              <p className="text-slate-400 font-bold text-xl">No quizzes found in this category yet.</p>
              <button 
                onClick={() => setSelectedCategory('All')}
                className="mt-6 text-brand-primary font-black uppercase tracking-widest text-xs hover:underline"
              >
                Clear Filters
              </button>
            </motion.div>
          ) : (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10"
            >
              {quizzes.map((quiz) => (
                <QuizCard key={quiz.id} quiz={quiz} onAction={handleQuizAction} />
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* Growth Section */}
      <section className="bg-linear-to-br from-indigo-950 via-slate-900 to-brand-primary rounded-[50px] p-16 text-white flex flex-col lg:flex-row items-center justify-between gap-12 relative overflow-hidden shadow-2xl">
        <div className="relative z-10 lg:max-w-2xl">
          <span className="px-4 py-1 bg-white/10 backdrop-blur-md rounded-full text-[10px] font-black uppercase tracking-[0.2em] border border-white/10 mb-6 inline-block">
            Performance Stats
          </span>
          <h2 className="text-5xl font-black mb-4 leading-tight">Witness Your <br /><span className="text-brand-accent">Knowledge Growth</span></h2>
          <p className="text-white/60 font-medium text-lg leading-relaxed">
            Every quiz attempted is a step towards mastery. Check your global ranking and compare with the best.
          </p>
          <div className="grid grid-cols-3 gap-8 mt-12">
            <div>
              <p className="text-4xl font-black text-brand-accent">2.4k</p>
              <p className="text-[10px] font-black text-white/40 uppercase tracking-widest mt-2">Global Rank</p>
            </div>
            <div>
              <p className="text-4xl font-black text-brand-secondary">88%</p>
              <p className="text-[10px] font-black text-white/40 uppercase tracking-widest mt-2">Avg Accuracy</p>
            </div>
            <div>
              <p className="text-4xl font-black text-emerald-400">12</p>
              <p className="text-[10px] font-black text-white/40 uppercase tracking-widest mt-2">Achievements</p>
            </div>
          </div>
        </div>
        <div className="relative z-10">
          <motion.button 
            whileHover={{ scale: 1.05, rotate: -2 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate('/leaderboard')}
            className="px-10 py-5 bg-white text-indigo-950 rounded-3xl font-black text-lg flex items-center gap-4 hover:shadow-2xl hover:shadow-white/20 transition-all"
          >
            <TrendingUp className="w-6 h-6" /> Open Leaderboard
          </motion.button>
        </div>
        {/* Decor */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-brand-primary/20 rounded-full blur-[100px] -mr-32 -mt-32 animate-pulse"></div>
      </section>
    </div>
  );
};

export default Dashboard;
