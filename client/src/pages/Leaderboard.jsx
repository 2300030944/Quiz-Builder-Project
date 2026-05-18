import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import axios from '../api/axios';
import { Trophy, Medal, Star, TrendingUp, User } from 'lucide-react';

const Leaderboard = () => {
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const res = await axios.get('/leaderboard/global');
        setLeaderboard(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchLeaderboard();
  }, []);

  const getAvatar = (name) => `https://api.dicebear.com/7.x/avataaars/svg?seed=${name}&backgroundColor=b6e3f4,c0aede,d1d4f9`;

  const top3 = leaderboard.slice(0, 3);
  const rest = leaderboard.slice(3);

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="w-12 h-12 border-4 border-brand-primary border-t-transparent rounded-full animate-spin"></div>
    </div>
  );

  return (
    <div className="space-y-12">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-4xl font-black text-slate-900 dark:text-white mb-2">Global Ranking</h1>
          <p className="text-slate-500 font-medium">See how you stack up against the global Quiz Maker community.</p>
        </div>
        <div className="flex gap-4">
          <button className="px-5 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-bold text-sm">This Week</button>
          <button className="px-5 py-2 bg-brand-primary text-white rounded-xl font-bold text-sm shadow-lg shadow-brand-primary/20">All Time</button>
        </div>
      </div>

      {/* Podium Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-end pt-10">
        {/* 2nd Place */}
        {top3[1] && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center"
          >
            <div className="relative mb-6">
              <img src={getAvatar(top3[1].name)} alt="" className="w-24 h-24 rounded-full border-4 border-slate-200 dark:border-slate-700 shadow-xl" />
              <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-8 h-8 bg-slate-300 text-slate-700 rounded-full flex items-center justify-center font-bold text-sm shadow-lg">2</div>
            </div>
            <div className="glass-card w-full p-6 rounded-[32px] text-center border-b-4 border-slate-300">
              <h3 className="font-bold text-lg mb-1">{top3[1].name}</h3>
              <p className="text-brand-primary font-black">{top3[1].totalScore} QP</p>
              <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-center gap-4 text-xs font-bold text-slate-400">
                <span>{top3[1].quizzesAttempted} Quizzes</span>
              </div>
            </div>
          </motion.div>
        )}

        {/* 1st Place */}
        {top3[0] && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center relative z-10"
          >
            <div className="absolute -top-12 text-amber-400">
              <Trophy className="w-10 h-10 fill-current drop-shadow-lg" />
            </div>
            <div className="relative mb-6 scale-110">
              <img src={getAvatar(top3[0].name)} alt="" className="w-32 h-32 rounded-full border-4 border-amber-400 shadow-2xl" />
              <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-10 h-10 bg-amber-400 text-white rounded-full flex items-center justify-center font-bold text-lg shadow-lg">1</div>
            </div>
            <div className="bg-linear-to-br from-brand-primary to-brand-secondary w-full p-8 rounded-[40px] text-center text-white shadow-2xl shadow-brand-primary/30 border-b-8 border-brand-primary/50">
              <h3 className="font-black text-2xl mb-1">{top3[0].name}</h3>
              <p className="text-white/80 font-bold text-lg">{top3[0].totalScore} QP</p>
              <div className="mt-4 pt-4 border-t border-white/10 flex justify-center gap-4 text-xs font-bold text-white/50">
                <span>{top3[0].quizzesAttempted} Quizzes</span>
              </div>
            </div>
          </motion.div>
        )}

        {/* 3rd Place */}
        {top3[2] && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center"
          >
            <div className="relative mb-6">
              <img src={getAvatar(top3[2].name)} alt="" className="w-20 h-20 rounded-full border-4 border-amber-700/30 dark:border-amber-700/20 shadow-xl" />
              <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-8 h-8 bg-amber-700 text-white rounded-full flex items-center justify-center font-bold text-sm shadow-lg">3</div>
            </div>
            <div className="glass-card w-full p-6 rounded-[32px] text-center border-b-4 border-amber-700/30">
              <h3 className="font-bold text-lg mb-1">{top3[2].name}</h3>
              <p className="text-brand-primary font-black">{top3[2].totalScore} QP</p>
              <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-center gap-4 text-xs font-bold text-slate-400">
                <span>{top3[2].quizzesAttempted} Quizzes</span>
              </div>
            </div>
          </motion.div>
        )}
      </div>

      {/* List Section */}
      <div className="glass-card rounded-[40px] overflow-hidden">
        <div className="px-10 py-6 bg-slate-50 dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-800 grid grid-cols-12 gap-4 text-xs font-black uppercase tracking-widest text-slate-400">
          <div className="col-span-1">Rank</div>
          <div className="col-span-6">User</div>
          <div className="col-span-3">Quizzes</div>
          <div className="col-span-2 text-right">Score</div>
        </div>
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {rest.map((player, idx) => (
            <div key={idx} className="px-10 py-5 grid grid-cols-12 gap-4 items-center hover:bg-slate-50 dark:hover:bg-slate-900/50 transition-colors">
              <div className="col-span-1 font-black text-slate-400">#{idx + 4}</div>
              <div className="col-span-6 flex items-center gap-4">
                <img src={getAvatar(player.name)} alt="" className="w-10 h-10 rounded-xl bg-slate-100" />
                <span className="font-bold text-slate-900 dark:text-white">{player.name}</span>
              </div>
              <div className="col-span-3 text-sm font-bold text-slate-500">{player.quizzesAttempted} Quizzes</div>
              <div className="col-span-2 text-right font-black text-brand-primary">{player.totalScore}</div>
            </div>
          ))}
          {leaderboard.length === 0 && (
            <div className="p-20 text-center text-slate-500 font-medium">No ranking data available yet.</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Leaderboard;
