import { motion } from 'framer-motion';
import { Play, Sparkles, Zap, Trophy, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const HeroSection = () => {
  const navigate = useNavigate();

  return (
    <div className="relative min-h-[600px] w-full rounded-[60px] overflow-hidden mb-20 shadow-[0_40px_100px_-20px_rgba(0,0,0,0.5)]">
      {/* Video / Animated Background Overlay */}
      <div className="absolute inset-0 bg-slate-950">
        <video 
          autoPlay 
          muted 
          loop 
          playsInline
          className="absolute inset-0 w-full h-full object-cover opacity-50 mix-blend-overlay"
        >
          <source src="https://assets.mixkit.co/videos/preview/mixkit-abstract-glowing-particles-in-the-dark-32630-large.mp4" type="video/mp4" />
        </video>
        
        {/* Deep Gradient Overlay for better contrast */}
        <div className="absolute inset-0 bg-linear-to-br from-indigo-950 via-brand-primary/40 to-brand-secondary/40"></div>
        <div className="absolute inset-0 bg-linear-to-t from-slate-950 via-transparent to-transparent"></div>
        
        {/* Animated Particles */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {[...Array(30)].map((_, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0 }}
              animate={{ 
                opacity: [0, 0.7, 0],
                scale: [0, 1.2, 0.6],
                x: [Math.random() * 1200, Math.random() * 1200],
                y: [Math.random() * 600, Math.random() * 600]
              }}
              transition={{ 
                duration: 8 + Math.random() * 12, 
                repeat: Infinity, 
                delay: Math.random() * 10 
              }}
              className="absolute w-1.5 h-1.5 bg-white rounded-full blur-[2px]"
            />
          ))}
        </div>
      </div>

      {/* Floating Elements - Adjusted positions to avoid overlap */}
      <motion.div 
        animate={{ y: [0, -30, 0], rotate: [0, 15, 0] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-20 right-20 p-6 glass-morphism rounded-[40px] text-white shadow-2xl z-20 hidden lg:block"
      >
        <Sparkles className="w-12 h-12 text-yellow-300 drop-shadow-[0_0_15px_rgba(253,224,71,0.5)]" />
      </motion.div>

      <motion.div 
        animate={{ y: [0, 40, 0], rotate: [0, -15, 0] }}
        transition={{ duration: 9, repeat: Infinity, ease: "easeInOut", delay: 2 }}
        className="absolute top-1/2 right-1/3 p-6 glass-morphism rounded-[40px] text-white shadow-2xl z-20 hidden xl:block"
      >
        <Trophy className="w-12 h-12 text-amber-400 drop-shadow-[0_0_15px_rgba(251,191,36,0.5)]" />
      </motion.div>

      {/* Content */}
      <div className="relative z-10 h-full flex flex-col justify-center px-12 md:px-24 py-20 text-white">
        <div className="max-w-3xl">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease: "easeOut" }}
          >
            <span className="px-6 py-2 bg-white/10 backdrop-blur-2xl rounded-full text-[10px] font-black uppercase tracking-[0.4em] border border-white/20 mb-10 inline-block shadow-2xl">
              Elevate Your Learning
            </span>
            <h1 className="text-6xl md:text-8xl font-black mb-8 leading-[1.05] drop-shadow-2xl">
              Knowledge is <br /> 
              <span className="text-transparent bg-clip-text bg-linear-to-r from-brand-accent via-white to-brand-secondary italic drop-shadow-sm">The Ultimate Power</span>
            </h1>
            <p className="text-xl md:text-2xl text-white/70 mb-14 font-medium leading-relaxed max-w-xl">
              Join the elite league of learners. Challenge your mind with curated quizzes and track your ascent to the top.
            </p>
            
            <div className="flex flex-col sm:flex-row items-start gap-8">
              <motion.button 
                whileHover={{ scale: 1.05, y: -5, boxShadow: "0 25px 50px -12px rgba(139,92,246,0.6)" }}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate('/study-materials')}
                className="px-12 py-6 bg-linear-to-r from-brand-primary to-brand-secondary text-white rounded-[32px] font-black text-xl flex items-center gap-4 group shadow-2xl relative overflow-hidden"
              >
                <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                <Zap className="w-7 h-7 fill-current group-hover:animate-pulse" /> 
                <span>Start Learning Now</span>
              </motion.button>
              
              <motion.button 
                whileHover={{ scale: 1.05, y: -5, backgroundColor: "rgba(255,255,255,0.25)" }}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate('/leaderboard')}
                className="px-12 py-6 bg-white/10 text-white border-2 border-white/30 backdrop-blur-3xl rounded-[32px] font-black text-xl flex items-center gap-4 shadow-2xl"
              >
                <span>Global Ranking</span>
                <ArrowRight className="w-6 h-6" />
              </motion.button>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Decorative Bottom Glow */}
      <div className="absolute bottom-0 left-0 right-0 h-40 bg-linear-to-t from-slate-950/80 to-transparent pointer-events-none"></div>
    </div>
  );
};

export default HeroSection;
