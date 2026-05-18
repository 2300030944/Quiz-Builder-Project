import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from '../api/axios';
import { Users, BookOpen, Layers, BarChart3, Star, Zap, Plus, ArrowRight } from 'lucide-react';
import StatsCard from '../components/ui/StatsCard';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  PieChart,
  Pie
} from 'recharts';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, analyticsRes] = await Promise.all([
          axios.get('/admin/stats'),
          axios.get('/admin/analytics')
        ]);
        setStats(statsRes.data);
        setAnalytics(analyticsRes.data);
      } catch (error) {
        console.error("Failed to fetch admin data", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="w-12 h-12 border-4 border-brand-primary border-t-transparent rounded-full animate-spin"></div>
    </div>
  );

  return (
    <div className="space-y-10">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden bg-linear-to-r from-brand-primary to-brand-secondary p-10 rounded-[40px] text-white shadow-2xl shadow-brand-primary/20">
        <div className="relative z-10">
          <h1 className="text-4xl font-black mb-2">Admin Command Center</h1>
          <p className="text-white/80 font-medium max-w-md">Monitor performance, manage quizzes, and grow your learning community from one central hub.</p>
          <button 
            onClick={() => navigate('/admin/create-quiz')}
            className="mt-6 px-6 py-3 bg-white text-brand-primary rounded-2xl font-bold flex items-center gap-2 hover:bg-slate-50 transition-colors shadow-lg"
          >
            <Plus className="w-5 h-5" /> Create New Quiz
          </button>
        </div>
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-white/10 rounded-full -mr-20 -mt-20 blur-3xl"></div>
        <div className="absolute bottom-0 left-1/2 w-64 h-64 bg-brand-accent/20 rounded-full blur-2xl"></div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
        <StatsCard 
          title="Total Users" 
          value={stats?.totalUsers || 0} 
          icon={Users} 
          trend="up" 
          trendValue={stats?.trends?.users}
          gradient="from-blue-500 to-indigo-500" 
        />
        <StatsCard 
          title="Total Quizzes" 
          value={stats?.totalQuizzes || 0} 
          icon={BookOpen} 
          trend="up" 
          trendValue={stats?.trends?.quizzes}
          gradient="from-purple-500 to-pink-500" 
        />
        <StatsCard 
          title="Questions" 
          value={stats?.totalQuestions || 0} 
          icon={Layers} 
          gradient="from-orange-500 to-red-500" 
        />
        <StatsCard 
          title="Attempts" 
          value={stats?.totalAttempts || 0} 
          icon={Zap} 
          trend="up" 
          trendValue={stats?.trends?.attempts}
          gradient="from-emerald-500 to-teal-500" 
        />
        <StatsCard 
          title="Avg Score" 
          value={`${stats?.averageScore || 0}%`} 
          icon={Star} 
          gradient="from-amber-500 to-yellow-500" 
        />
        <StatsCard 
          title="Active Users" 
          value={stats?.activeUsers || 0} 
          icon={BarChart3} 
          gradient="from-cyan-500 to-blue-500" 
        />
      </div>

      {/* Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="glass-card p-8 rounded-[32px]">
          <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
            <Zap className="w-5 h-5 text-brand-primary" /> Quiz Attempts (Last 7 Days)
          </h3>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={analytics?.attempts || []}>
                <defs>
                  <linearGradient id="colorAttempts" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                <Tooltip 
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Area type="monotone" dataKey="count" stroke="#8b5cf6" strokeWidth={3} fillOpacity={1} fill="url(#colorAttempts)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card p-8 rounded-[32px]">
          <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
            <Layers className="w-5 h-5 text-brand-secondary" /> Category Distribution
          </h3>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics?.categories || []}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                <Tooltip 
                  cursor={{fill: '#f1f5f9'}}
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="value" radius={[10, 10, 0, 0]}>
                  {(analytics?.categories || []).map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#8b5cf6' : '#ec4899'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Quizzes Header */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-black">Recent Quizzes</h2>
        <button 
          onClick={() => navigate('/admin/create-quiz')}
          className="text-brand-primary font-bold flex items-center gap-1 hover:gap-2 transition-all"
        >
          View All <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default AdminDashboard;
