import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Book, 
  Video, 
  FileText, 
  ArrowRight, 
  Zap, 
  Search,
  Filter,
  CheckCircle2,
  Lock,
  PlayCircle
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from '../api/axios';

const categories = [
  { id: 'Technology', icon: Zap, color: 'text-indigo-500', bg: 'bg-indigo-500/10' },
  { id: 'Science', icon: CheckCircle2, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
  { id: 'History', icon: Book, color: 'text-amber-500', bg: 'bg-amber-500/10' },
  { id: 'Math', icon: Filter, color: 'text-rose-500', bg: 'bg-rose-500/10' },
  { id: 'Arts', icon: PlayCircle, color: 'text-purple-500', bg: 'bg-purple-500/10' },
  { id: 'Language', icon: Search, color: 'text-cyan-500', bg: 'bg-cyan-500/10' }
];

const StudyMaterials = () => {
  const [selectedCategory, setSelectedCategory] = useState('Technology');
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchMaterials = async () => {
      setLoading(true);
      try {
        const res = await axios.get(`/study-materials?category=${selectedCategory}`);
        setMaterials(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchMaterials();
  }, [selectedCategory]);

  const handleStudyComplete = async (materialId, quizId) => {
    try {
      await axios.post('/study-progress', { materialId });
      // In a real app, we'd navigate to the material viewer first.
      // For this demo, let's assume studying is done and we unlock the quiz.
      alert("Material completed! Quiz is now unlocked.");
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-12 pb-20">
      <section className="text-center max-w-3xl mx-auto py-10">
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-5xl font-black mb-6"
        >
          Expand Your <span className="gradient-text">Horizons</span>
        </motion.h1>
        <p className="text-xl text-slate-500 font-medium leading-relaxed">
          Select a category to explore study materials. Complete them to unlock challenging quizzes and earn rewards.
        </p>
      </section>

      {/* Category Selector */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
        {categories.map((cat) => (
          <motion.button
            key={cat.id}
            whileHover={{ y: -5 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setSelectedCategory(cat.id)}
            className={`p-8 rounded-[40px] flex flex-col items-center gap-4 transition-all border-2 ${
              selectedCategory === cat.id 
                ? 'bg-white dark:bg-slate-900 border-brand-primary shadow-2xl shadow-brand-primary/20' 
                : 'bg-slate-50 dark:bg-slate-900/50 border-transparent hover:border-slate-200 dark:hover:border-slate-700'
            }`}
          >
            <div className={`w-16 h-16 rounded-3xl ${cat.bg} flex items-center justify-center ${cat.color}`}>
              <cat.icon className="w-8 h-8" />
            </div>
            <span className={`font-black uppercase tracking-widest text-[10px] ${selectedCategory === cat.id ? 'text-brand-primary' : 'text-slate-400'}`}>
              {cat.id}
            </span>
          </motion.button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 mt-12">
        <AnimatePresence mode="wait">
          {loading ? (
            <div className="col-span-2 flex justify-center py-20">
              <div className="w-12 h-12 border-4 border-brand-primary border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : materials.length === 0 ? (
            <div className="col-span-2 glass-card p-20 text-center rounded-[50px]">
              <Lock className="w-16 h-16 text-slate-200 mx-auto mb-6" />
              <p className="text-slate-400 font-bold text-xl">No materials available for this category yet.</p>
            </div>
          ) : (
            materials.map((m, idx) => (
              <motion.div
                key={m.id}
                initial={{ opacity: 0, x: idx % 2 === 0 ? -20 : 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.1 }}
                className="glass-card p-8 rounded-[40px] flex gap-8 items-start hover:border-brand-primary/30 transition-all group"
              >
                <div className="w-32 h-32 rounded-3xl bg-slate-100 dark:bg-slate-800 flex-shrink-0 overflow-hidden relative">
                  {m.type === 'VIDEO' ? (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/20 z-10">
                      <PlayCircle className="w-10 h-10 text-white drop-shadow-lg" />
                    </div>
                  ) : m.type === 'PDF' ? (
                    <div className="absolute inset-0 flex items-center justify-center bg-rose-500/10 z-10">
                      <FileText className="w-10 h-10 text-rose-500" />
                    </div>
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center bg-blue-500/10 z-10">
                      <Book className="w-10 h-10 text-blue-500" />
                    </div>
                  )}
                  <img src={`https://source.unsplash.com/random/200x200?${m.category},${m.id}`} alt="" className="w-full h-full object-cover opacity-50" />
                </div>
                
                <div className="flex-1">
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-[10px] font-black uppercase tracking-widest text-brand-primary px-3 py-1 bg-brand-primary/10 rounded-full">
                      {m.type}
                    </span>
                  </div>
                  <h3 className="text-2xl font-black mb-3">{m.title}</h3>
                  <p className="text-slate-500 dark:text-slate-400 text-sm font-medium mb-6 line-clamp-2">
                    {m.description}
                  </p>
                  
                  <div className="flex items-center justify-between">
                    <button 
                      onClick={() => handleStudyComplete(m.id)}
                      className="px-6 py-2.5 bg-slate-900 dark:bg-white dark:text-slate-900 text-white rounded-2xl text-xs font-black uppercase tracking-widest hover:scale-105 transition-transform"
                    >
                      Study Now
                    </button>
                    <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-tighter">
                      <Zap className="w-3 h-3 text-brand-accent" /> Unlocks 1 Quiz
                    </div>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>

      {/* Recently Viewed / Recommended */}
      <section className="mt-20">
        <h2 className="text-3xl font-black mb-8 flex items-center gap-4">
          <Zap className="w-8 h-8 text-brand-secondary fill-brand-secondary" /> Recommended for You
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
           {/* Placeholders for recommended quizzes */}
           <div className="glass-card p-10 rounded-[40px] text-center border-dashed border-2 border-slate-200 dark:border-slate-800">
              <p className="text-slate-400 font-bold italic">More coming soon...</p>
           </div>
        </div>
      </section>
    </div>
  );
};

export default StudyMaterials;
