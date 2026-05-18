import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import axios from '../api/axios';
import { ArrowLeft, Trophy, Search, Clock, Target, Medal } from 'lucide-react';

const LeaderboardPage = () => {
  const { quizId } = useParams();
  const navigate = useNavigate();
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await axios.get(`/quiz/${quizId}/leaderboard`);
        setLeaderboard(res.data || []);
      } catch (err) {
        console.error("Failed to fetch leaderboard", err);
        setError("Failed to load leaderboard data.");
      } finally {
        setLoading(false);
      }
    };
    if (quizId) fetchLeaderboard();
  }, [quizId]);

  const getAvatar = (name) => `https://api.dicebear.com/7.x/avataaars/svg?seed=${name}&backgroundColor=b6e3f4,c0aede,d1d4f9`;

  const filteredLeaderboard = leaderboard.filter(item => 
    item.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const top3 = leaderboard.slice(0, 3);

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="w-12 h-12 border-4 border-brand-primary border-t-transparent rounded-full animate-spin"></div>
    </div>
  );

  return (
    <div className="space-y-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate(-1)} 
            className="p-3 glass-card hover:bg-slate-100 dark:hover:bg-slate-800 rounded-2xl transition-all group"
          >
            <ArrowLeft className="w-6 h-6 group-hover:-translate-x-1 transition-transform" />
          </button>
          <div>
            <h1 className="text-4xl font-black text-slate-900 dark:text-white">Quiz Leaderboard</h1>
            <p className="text-slate-500 font-medium">Top performers for this challenge</p>
          </div>
        </div>

        <div className="relative group min-w-[300px]">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-brand-primary transition-colors" />
          <input 
            type="text" 
            placeholder="Search student..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl py-4 pl-12 pr-6 focus:outline-none focus:ring-2 focus:ring-brand-primary/20 transition-all font-medium"
          />
        </div>
      </div>

      {/* Podium */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-end pt-10">
        {top3[1] && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center">
            <div className="relative mb-6">
              <img src={getAvatar(top3[1].name)} alt="" className="w-24 h-24 rounded-full border-4 border-slate-200 shadow-xl" />
              <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-8 h-8 bg-slate-300 text-slate-700 rounded-full flex items-center justify-center font-bold shadow-lg text-sm">2</div>
            </div>
            <div className="glass-card w-full p-6 rounded-[32px] text-center">
              <h3 className="font-bold text-lg">{top3[1].name}</h3>
              <p className="text-brand-primary font-black text-xl mt-1">{Math.round(top3[1].percentage)}%</p>
              <div className="flex justify-center gap-4 mt-4 text-[10px] font-black uppercase text-slate-400">
                <span className="flex items-center gap-1"><Target className="w-3 h-3" /> {top3[1].score} Pts</span>
              </div>
            </div>
          </motion.div>
        )}

        {top3[0] && (
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center relative z-10">
            <div className="absolute -top-12 text-amber-400"><Trophy className="w-10 h-10 fill-current drop-shadow-lg" /></div>
            <div className="relative mb-6 scale-110">
              <img src={getAvatar(top3[0].name)} alt="" className="w-32 h-32 rounded-full border-4 border-amber-400 shadow-2xl" />
              <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-10 h-10 bg-amber-400 text-white rounded-full flex items-center justify-center font-bold shadow-lg text-lg">1</div>
            </div>
            <div className="bg-linear-to-br from-brand-primary to-brand-secondary w-full p-8 rounded-[40px] text-center text-white shadow-2xl">
              <h3 className="font-black text-2xl">{top3[0].name}</h3>
              <p className="text-white font-black text-3xl mt-1">{Math.round(top3[0].percentage)}%</p>
              <div className="flex justify-center gap-4 mt-4 text-xs font-bold text-white/50">
                <span className="flex items-center gap-1"><Target className="w-4 h-4" /> {top3[0].score} Points</span>
              </div>
            </div>
          </motion.div>
        )}

        {top3[2] && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center">
            <div className="relative mb-6">
              <img src={getAvatar(top3[2].name)} alt="" className="w-20 h-20 rounded-full border-4 border-amber-700/20 shadow-xl" />
              <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-8 h-8 bg-amber-700 text-white rounded-full flex items-center justify-center font-bold shadow-lg text-sm">3</div>
            </div>
            <div className="glass-card w-full p-6 rounded-[32px] text-center">
              <h3 className="font-bold text-lg">{top3[2].name}</h3>
              <p className="text-brand-primary font-black text-xl mt-1">{Math.round(top3[2].percentage)}%</p>
              <div className="flex justify-center gap-4 mt-4 text-[10px] font-black uppercase text-slate-400">
                <span className="flex items-center gap-1"><Target className="w-3 h-3" /> {top3[2].score} Pts</span>
              </div>
            </div>
          </motion.div>
        )}
      </div>

      {/* List */}
      <div className="glass-card rounded-[40px] overflow-hidden">
        <div className="px-10 py-6 bg-slate-50 dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-800 grid grid-cols-12 gap-4 text-xs font-black uppercase tracking-widest text-slate-400">
          <div className="col-span-1 text-center">Rank</div>
          <div className="col-span-5">Student</div>
          <div className="col-span-2 text-center">Score</div>
          <div className="col-span-2 text-center">Accuracy</div>
          <div className="col-span-2 text-right">Time</div>
        </div>
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          <AnimatePresence>
            {filteredLeaderboard.map((item, index) => (
              <motion.div 
                key={index}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="px-10 py-5 grid grid-cols-12 gap-4 items-center hover:bg-slate-50 transition-colors"
              >
                <div className="col-span-1 text-center font-black text-slate-300">#{index + 1}</div>
                <div className="col-span-5 flex items-center gap-4">
                  <img src={getAvatar(item.name)} alt="" className="w-10 h-10 rounded-xl bg-slate-100" />
                  <span className="font-bold text-slate-900 dark:text-white">{item.name}</span>
                </div>
                <div className="col-span-2 text-center font-mono font-bold text-slate-500">{item.score} / {item.totalQuestions}</div>
                <div className="col-span-2 text-center">
                  <span className="px-3 py-1 bg-brand-primary/10 text-brand-primary rounded-full text-xs font-black">{Math.round(item.percentage)}%</span>
                </div>
                <div className="col-span-2 text-right font-mono text-slate-400 text-sm">
                  {Math.floor(item.timeTaken / 60)}m {item.timeTaken % 60}s
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default LeaderboardPage;
