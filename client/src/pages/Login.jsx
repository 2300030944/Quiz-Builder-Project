import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { loginSuccess } from '../store/authSlice';
import axios from '../api/axios';
import { motion } from 'framer-motion';
import { Mail, Lock, ArrowRight, BookOpen, ShieldCheck } from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await axios.post('/auth/login', { email, password });
      dispatch(loginSuccess(res.data));
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col lg:flex-row">
      {/* Left Side - Visuals */}
      <div className="hidden lg:flex lg:w-1/2 bg-linear-to-br from-brand-primary via-indigo-600 to-brand-secondary p-12 flex-col justify-between relative overflow-hidden">
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-12">
            <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-brand-primary shadow-xl">
              <BookOpen className="w-7 h-7" />
            </div>
            <span className="text-3xl font-black text-white">Quiz Maker</span>
          </div>
          
          <h1 className="text-6xl font-black text-white leading-tight mb-6">
            The world's most <br /> 
            <span className="text-white/60">engaging quiz platform.</span>
          </h1>
          <p className="text-xl text-white/70 max-w-md font-medium">
            Join 5 million+ users who use Quiz Maker to learn, teach, and challenge themselves every single day.
          </p>
        </div>

        <div className="relative z-10 flex gap-12">
          <div className="flex flex-col gap-1">
            <p className="text-3xl font-black text-white">99%</p>
            <p className="text-sm font-bold text-white/50 uppercase tracking-widest">Satisfaction</p>
          </div>
          <div className="flex flex-col gap-1">
            <p className="text-3xl font-black text-white">50M+</p>
            <p className="text-sm font-bold text-white/50 uppercase tracking-widest">Quizzes Taken</p>
          </div>
        </div>

        {/* Decorative elements */}
        <motion.div 
          animate={{ scale: [1, 1.2, 1], rotate: [0, 90, 0] }}
          transition={{ duration: 20, repeat: Infinity }}
          className="absolute -top-20 -right-20 w-96 h-96 bg-white/10 rounded-full blur-3xl"
        />
        <div className="absolute bottom-1/4 -left-10 w-64 h-64 bg-brand-accent/20 rounded-full blur-3xl"></div>
      </div>

      {/* Right Side - Form */}
      <div className="flex-1 flex flex-col justify-center items-center p-8 lg:p-24 relative">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <div className="mb-10 text-center lg:text-left">
            <h2 className="text-4xl font-black text-slate-900 dark:text-white mb-3">Welcome Back</h2>
            <p className="text-slate-500 font-medium">Ready to continue your learning journey?</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-black uppercase tracking-[0.2em] text-slate-400 pl-1">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full bg-slate-100 dark:bg-slate-900 border-none rounded-2xl py-4 pl-12 pr-4 focus:ring-2 focus:ring-brand-primary/20 outline-none transition-all font-medium"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center px-1">
                <label className="text-xs font-black uppercase tracking-[0.2em] text-slate-400">Password</label>
                <Link to="/forgot-password" size="sm" className="text-xs font-bold text-brand-primary hover:underline">Forgot password?</Link>
              </div>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-slate-100 dark:bg-slate-900 border-none rounded-2xl py-4 pl-12 pr-4 focus:ring-2 focus:ring-brand-primary/20 outline-none transition-all font-medium"
                  required
                />
              </div>
            </div>

            {error && (
              <div className="p-4 bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-900/20 rounded-2xl flex items-center gap-3 text-red-600 dark:text-red-400 text-sm font-bold animate-shake">
                <ShieldCheck className="w-5 h-5" />
                {error}
              </div>
            )}

            <button 
              type="submit" 
              disabled={loading}
              className="w-full btn-primary !py-4 flex items-center justify-center gap-2 text-lg shadow-2xl shadow-brand-primary/40 disabled:opacity-70"
            >
              {loading ? (
                <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                <>Sign In <ArrowRight className="w-5 h-5" /></>
              )}
            </button>
          </form>

          <p className="mt-10 text-center text-slate-500 font-medium">
            Don't have an account? <Link to="/register" className="text-brand-primary font-black hover:underline">Join for free</Link>
          </p>
        </motion.div>

        {/* Floating background blobs for mobile */}
        <div className="lg:hidden absolute top-0 left-0 w-64 h-64 bg-brand-primary/5 rounded-full blur-3xl -ml-20 -mt-20 -z-10"></div>
        <div className="lg:hidden absolute bottom-0 right-0 w-64 h-64 bg-brand-secondary/5 rounded-full blur-3xl -mr-20 -mb-20 -z-10"></div>
      </div>
    </div>
  );
};

export default Login;
