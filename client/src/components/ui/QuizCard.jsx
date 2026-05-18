import { motion } from 'framer-motion';
import { Clock, BookOpen, Trophy, Play, Settings, Star } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const QuizCard = ({ quiz, isAdmin, onAction }) => {
  const navigate = useNavigate();

  const getDifficultyColor = (diff) => {
    switch (diff?.toLowerCase()) {
      case 'easy': return 'text-emerald-500 bg-emerald-500/10';
      case 'medium': return 'text-amber-500 bg-amber-500/10';
      case 'hard': return 'text-rose-500 bg-rose-500/10';
      default: return 'text-slate-500 bg-slate-500/10';
    }
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -10 }}
      className="glass-card rounded-[40px] overflow-hidden group flex flex-col h-full border border-slate-200/50 dark:border-slate-800/50 hover:shadow-2xl hover:shadow-brand-primary/20 transition-all duration-500"
    >
      <div className="relative h-56 overflow-hidden">
        <motion.img 
          src={quiz.thumbnail || 'https://images.unsplash.com/photo-1606326666430-2c2a03746603?w=800'} 
          alt={quiz.title}
          className="w-full h-full object-cover transition-transform duration-700"
          whileHover={{ scale: 1.1 }}
        />
        <div className="absolute inset-0 bg-linear-to-t from-slate-950 via-slate-950/20 to-transparent opacity-80"></div>
        
        <div className="absolute top-5 left-5">
          <span className="px-4 py-1.5 bg-white/10 backdrop-blur-md text-white text-[10px] font-black uppercase tracking-widest rounded-full border border-white/20">
            {quiz.category}
          </span>
        </div>

        <div className="absolute bottom-6 left-6 right-6">
          <h3 className="text-2xl font-black text-white line-clamp-1 mb-1 tracking-tight">{quiz.title}</h3>
          <div className="flex items-center gap-2 text-white/60 text-[10px] font-bold uppercase tracking-widest">
            <Star className="w-3 h-3 text-amber-400 fill-amber-400" /> Featured Challenge
          </div>
        </div>
      </div>

      <div className="p-8 flex-1 flex flex-col">
        <p className="text-slate-500 dark:text-slate-400 text-sm font-medium leading-relaxed line-clamp-2 mb-8 h-10">
          {quiz.description || "Challenge yourself with this expertly curated quiz designed to test your core knowledge."}
        </p>

        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="flex items-center gap-3 p-4 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-100 dark:border-slate-800">
            <div className="p-2 bg-white dark:bg-slate-800 rounded-xl shadow-sm">
              <Clock className="w-4 h-4 text-brand-primary" />
            </div>
            <span className="text-xs font-black text-slate-700 dark:text-slate-300">{quiz.timeLimit} Min</span>
          </div>
          <div className="flex items-center gap-3 p-4 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-100 dark:border-slate-800">
            <div className="p-2 bg-white dark:bg-slate-800 rounded-xl shadow-sm">
              <BookOpen className="w-4 h-4 text-brand-secondary" />
            </div>
            <span className="text-xs font-black text-slate-700 dark:text-slate-300">10 Qs</span>
          </div>
        </div>

        <div className="flex items-center justify-between pt-8 border-t border-slate-100 dark:border-slate-800 mt-auto">
          <span className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-sm ${getDifficultyColor(quiz.difficulty)}`}>
            {quiz.difficulty}
          </span>
          
          <div className="flex gap-3">
            <motion.button 
              whileHover={{ scale: 1.1, rotate: 5 }}
              whileTap={{ scale: 0.9 }}
              onClick={(e) => { e.stopPropagation(); navigate(`/leaderboard/${quiz.id}`); }}
              className="p-3 text-slate-400 hover:text-brand-primary hover:bg-brand-primary/10 rounded-2xl transition-all"
            >
              <Trophy className="w-5 h-5" />
            </motion.button>
            
            {isAdmin ? (
              <motion.button 
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={(e) => { e.stopPropagation(); onAction('edit', quiz.id); }}
                className="btn-primary !p-3.5 !rounded-2xl"
              >
                <Settings className="w-5 h-5" />
              </motion.button>
            ) : (
              <motion.button 
                whileHover={{ scale: 1.05, boxShadow: "0 10px 20px -5px rgba(139,92,246,0.4)" }}
                whileTap={{ scale: 0.95 }}
                onClick={(e) => { e.stopPropagation(); onAction('start', quiz.id); }}
                className="btn-primary !py-3 !px-7 !rounded-2xl flex items-center gap-3 text-sm font-black"
              >
                <Play className="w-4 h-4 fill-current" /> Play
              </motion.button>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default QuizCard;
