import { useNavigate } from 'react-router-dom';
import { Home, ArrowLeft, Ghost } from 'lucide-react';
import { motion } from 'framer-motion';

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-8 overflow-hidden relative">
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-brand-primary/10 rounded-full blur-[120px] animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-brand-secondary/10 rounded-full blur-[120px] animate-pulse delay-700"></div>
      </div>

      <div className="relative z-10 text-center max-w-2xl">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="mb-12 relative"
        >
          <div className="text-[200px] font-black text-white/5 select-none leading-none">
            404
          </div>
          <motion.div 
            animate={{ y: [0, -20, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            className="absolute inset-0 flex items-center justify-center"
          >
            <Ghost className="w-40 h-40 text-brand-primary drop-shadow-[0_0_30px_rgba(139,92,246,0.5)]" />
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <h1 className="text-5xl font-black text-white mb-6">Lost in the Void?</h1>
          <p className="text-slate-400 text-xl font-medium mb-12 max-w-md mx-auto leading-relaxed">
            Even the best explorers get lost sometimes. The page you're seeking has drifted into the digital abyss.
          </p>

          <div className="flex flex-col sm:flex-row gap-6 justify-center">
            <button
              onClick={() => navigate(-1)}
              className="px-10 py-4 bg-white/5 hover:bg-white/10 text-white border border-white/10 rounded-[32px] font-black transition-all flex items-center justify-center gap-3"
            >
              <ArrowLeft className="w-5 h-5" /> Retrace Steps
            </button>
            
            <button
              onClick={() => navigate('/')}
              className="px-10 py-4 btn-primary rounded-[32px] font-black shadow-2xl shadow-brand-primary/20 flex items-center justify-center gap-3"
            >
              <Home className="w-5 h-5" /> Back to Base
            </button>
          </div>
        </motion.div>
      </div>

      {/* Floating particles or something? */}
      {[...Array(6)].map((_, i) => (
        <motion.div
          key={i}
          animate={{ 
            y: [0, -100], 
            x: [0, Math.random() * 50 - 25],
            opacity: [0, 1, 0] 
          }}
          transition={{ 
            duration: 5 + Math.random() * 5, 
            repeat: Infinity, 
            delay: i * 2,
            ease: "linear"
          }}
          className="absolute w-1 h-1 bg-white rounded-full pointer-events-none"
          style={{ 
            left: `${10 + Math.random() * 80}%`, 
            bottom: '0%' 
          }}
        />
      ))}
    </div>
  );
};

export default NotFound;
