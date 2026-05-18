import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import axios from '../api/axios';
import { 
  User, 
  Activity, 
  Target, 
  Key, 
  Trash2, 
  Trophy, 
  Settings, 
  BarChart3, 
  Zap, 
  Mail, 
  ShieldCheck,
  Star,
  Clock
} from 'lucide-react';
import { useDispatch } from 'react-redux';
import { logout } from '../store/authSlice';

const Profile = () => {
  const [profileData, setProfileData] = useState(null);
  const [history, setHistory] = useState([]);
  const [adminHistory, setAdminHistory] = useState([]);
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' });
  const [passwordMsg, setPasswordMsg] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(true);
  
  const navigate = useNavigate();
  const dispatch = useDispatch();

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [profileRes, historyRes] = await Promise.all([
          axios.get('/user/profile'),
          axios.get('/user/history')
        ]);
        setProfileData(profileRes.data);
        setHistory(historyRes.data);

        if (profileRes.data.user.role === 'ADMIN') {
          const adminHistoryRes = await axios.get('/quiz/history/admin');
          setAdminHistory(adminHistoryRes.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleChangePassword = async (e) => {
    e.preventDefault();
    try {
      setPasswordMsg({ type: '', text: '' });
      await axios.put('/user/profile/password', passwords);
      setPasswordMsg({ type: 'success', text: 'Security credentials updated!' });
      setPasswords({ currentPassword: '', newPassword: '' });
    } catch (err) {
      setPasswordMsg({ type: 'error', text: err.response?.data?.message || 'Update failed' });
    }
  };

  const handleDeleteAccount = async () => {
    if (window.confirm("CRITICAL: Permanent deletion? All history will be purged.")) {
      try {
        await axios.delete('/user/profile');
        dispatch(logout());
        navigate('/login');
      } catch (err) {
        alert("Operation failed");
      }
    }
  };

  const getAvatar = (name) => `https://api.dicebear.com/7.x/avataaars/svg?seed=${name}&backgroundColor=b6e3f4,c0aede,d1d4f9`;

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="w-12 h-12 border-4 border-brand-primary border-t-transparent rounded-full animate-spin"></div>
    </div>
  );

  return (
    <div className="space-y-12 pb-20">
      {/* Header / Profile Card */}
      <section className="relative overflow-hidden bg-linear-to-br from-slate-900 via-indigo-950 to-brand-primary rounded-[40px] p-12 text-white shadow-2xl">
        <div className="relative z-10 flex flex-col md:flex-row items-center gap-10">
          <div className="relative">
            <div className="w-40 h-40 rounded-[40px] bg-white/10 backdrop-blur-md p-1 border border-white/20 shadow-2xl overflow-hidden">
               <img src={getAvatar(profileData?.user?.name)} alt="" className="w-full h-full object-cover rounded-[36px]" />
            </div>
            <div className="absolute -bottom-4 -right-4 w-12 h-12 bg-brand-accent rounded-2xl flex items-center justify-center border-4 border-slate-900 shadow-lg">
               <ShieldCheck className="w-6 h-6 text-white" />
            </div>
          </div>

          <div className="text-center md:text-left flex-1">
            <div className="flex flex-col md:flex-row md:items-center gap-4 mb-4">
              <h1 className="text-5xl font-black">{profileData?.user?.name}</h1>
              <span className="px-4 py-1 bg-white/20 backdrop-blur-md text-[10px] font-black uppercase tracking-[0.2em] rounded-full border border-white/10">
                {profileData?.user?.role}
              </span>
            </div>
            <div className="flex flex-wrap justify-center md:justify-start gap-6 text-white/60 font-medium">
               <div className="flex items-center gap-2"><Mail className="w-4 h-4" /> {profileData?.user?.email}</div>
               <div className="flex items-center gap-2"><Clock className="w-4 h-4" /> Joined {new Date(profileData?.user?.createdAt).toLocaleDateString()}</div>
            </div>
          </div>

          <div className="flex gap-4">
            <button 
              onClick={() => dispatch(logout())}
              className="px-6 py-3 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/10 rounded-2xl font-bold transition-all flex items-center gap-2"
            >
              Sign Out
            </button>
          </div>
        </div>

        {/* Decor */}
        <div className="absolute -top-20 -right-20 w-80 h-80 bg-brand-secondary/20 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-brand-accent/20 rounded-full blur-3xl"></div>
      </section>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="glass-card p-8 rounded-[32px] border-b-4 border-indigo-500">
          <Target className="w-8 h-8 text-indigo-500 mb-4" />
          <p className="text-3xl font-black">{profileData?.stats?.totalQuizzes || 0}</p>
          <p className="text-xs font-black text-slate-400 uppercase tracking-widest mt-1">Total Attempts</p>
        </div>
        <div className="glass-card p-8 rounded-[32px] border-b-4 border-emerald-500">
          <Activity className="w-8 h-8 text-emerald-500 mb-4" />
          <p className="text-3xl font-black">{parseFloat(profileData?.stats?.averageScore || 0).toFixed(1)}%</p>
          <p className="text-xs font-black text-slate-400 uppercase tracking-widest mt-1">Avg Accuracy</p>
        </div>
        <div className="glass-card p-8 rounded-[32px] border-b-4 border-amber-500">
          <Star className="w-8 h-8 text-amber-500 mb-4" />
          <p className="text-3xl font-black">{profileData?.stats?.highestScore || 0}</p>
          <p className="text-xs font-black text-slate-400 uppercase tracking-widest mt-1">Peak Performance</p>
        </div>
        <div className="glass-card p-8 rounded-[32px] border-b-4 border-brand-primary">
          <Zap className="w-8 h-8 text-brand-primary mb-4" />
          <p className="text-3xl font-black">Top 5%</p>
          <p className="text-xs font-black text-slate-400 uppercase tracking-widest mt-1">Global Standing</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Settings Area */}
        <div className="space-y-8">
           <div className="glass-card p-10 rounded-[40px] space-y-8">
              <h2 className="text-2xl font-black flex items-center gap-3">
                <Key className="w-6 h-6 text-brand-primary" /> Security Center
              </h2>
              {passwordMsg.text && (
                <div className={`p-4 rounded-2xl text-sm font-bold flex items-center gap-3 ${passwordMsg.type === 'success' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                  {passwordMsg.text}
                </div>
              )}
              <form onSubmit={handleChangePassword} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 pl-1">Current Password</label>
                  <input
                    type="password"
                    value={passwords.currentPassword}
                    onChange={e => setPasswords({...passwords, currentPassword: e.target.value})}
                    className="w-full bg-slate-50 dark:bg-slate-900 border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-brand-primary/20 outline-none font-medium"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 pl-1">New Security Credential</label>
                  <input
                    type="password"
                    value={passwords.newPassword}
                    onChange={e => setPasswords({...passwords, newPassword: e.target.value})}
                    className="w-full bg-slate-50 dark:bg-slate-900 border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-brand-primary/20 outline-none font-medium"
                    required
                  />
                </div>
                <button type="submit" className="w-full btn-primary !py-4 rounded-2xl font-bold shadow-xl shadow-brand-primary/20">
                  Update Credentials
                </button>
              </form>
           </div>

           <div className="glass-card p-10 rounded-[40px] border-2 border-rose-500/10 bg-rose-500/5">
              <h2 className="text-2xl font-black text-rose-600 flex items-center gap-3 mb-4">
                <Trash2 className="w-6 h-6" /> Purge Account
              </h2>
              <p className="text-slate-500 font-medium mb-8 leading-relaxed">
                Permanently remove your identity, quiz history, and all contributions from Quiz Maker. This action is irreversible.
              </p>
              <button onClick={handleDeleteAccount} className="px-8 py-3 bg-rose-600 text-white rounded-2xl font-black shadow-xl shadow-rose-600/20 hover:scale-105 transition-transform">
                Initialize Purge
              </button>
           </div>
        </div>

        {/* History Area */}
        <div className="space-y-8">
           <div className="flex justify-between items-center px-4">
              <h2 className="text-2xl font-black flex items-center gap-3">
                <BarChart3 className="w-6 h-6 text-brand-secondary" /> Performance History
              </h2>
           </div>

           <div className="space-y-4">
             {history.length === 0 ? (
               <div className="glass-card p-20 text-center rounded-[40px]">
                  <Trophy className="w-12 h-12 text-slate-200 mx-auto mb-4" />
                  <p className="text-slate-400 font-bold">No achievements yet. Start your first quiz!</p>
               </div>
             ) : (
               history.map((item, idx) => (
                 <motion.div
                    key={item.id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    className="glass-card p-6 rounded-3xl flex items-center justify-between group hover:border-brand-primary/30 transition-all"
                 >
                    <div className="flex items-center gap-5">
                      <div className="w-14 h-14 bg-slate-50 dark:bg-slate-900 rounded-2xl flex items-center justify-center text-brand-primary font-black shadow-sm group-hover:scale-110 transition-transform">
                        {Math.round((item.score / item.totalQuestions) * 100)}%
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-900 dark:text-white mb-1">{item.title}</h4>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{new Date(item.createdAt).toLocaleDateString()} • {item.category}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                       <div className="text-right hidden md:block">
                          <p className="text-lg font-black text-brand-primary">{item.score} / {item.totalQuestions}</p>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Points Earned</p>
                       </div>
                       <button 
                         onClick={() => navigate(`/leaderboard/${item.quizId}`)}
                         className="p-3 bg-slate-50 dark:bg-slate-900 hover:bg-brand-primary hover:text-white rounded-xl transition-all shadow-sm"
                       >
                         <Trophy className="w-5 h-5" />
                       </button>
                    </div>
                 </motion.div>
               ))
             )}
           </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
