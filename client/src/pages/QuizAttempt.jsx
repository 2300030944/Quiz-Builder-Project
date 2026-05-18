import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from '../api/axios';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Clock, 
  CheckCircle, 
  XCircle, 
  ArrowRight, 
  ArrowLeft, 
  ShieldAlert, 
  Target, 
  Award,
  Zap,
  Info
} from 'lucide-react';

const QuizAttempt = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [result, setResult] = useState(null);
  const [warnings, setWarnings] = useState(0);
  const [showVerification, setShowVerification] = useState(false);
  const [captcha, setCaptcha] = useState({ num1: 0, num2: 0, answer: '' });
  const [captchaError, setCaptchaError] = useState('');
  const [leaderboard, setLeaderboard] = useState([]);
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isFetching, setIsFetching] = useState(true);

  const fetchQuiz = useCallback(async () => {
    try {
      const res = await axios.get(`/quiz/${id}`);
      setQuiz(res.data.quiz);
      // Ensure we are using the new 'questions' array from response
      const serverQuestions = res.data.questions || [];
      
      if (serverQuestions.length === 0) {
        throw new Error("No questions found for this quiz.");
      }

      setQuestions(serverQuestions);
      setTimeLeft(res.data.quiz.timeLimit * 60);
      setIsFetching(false);
    } catch (err) {
      setIsFetching(false);
      if (err.response && err.response.status === 403) {
        setError(err.response.data);
      } else {
        setError({ message: err.message || "Failed to load quiz questions." });
        console.error(err);
      }
    }
  }, [id]);

  useEffect(() => {
    fetchQuiz();
  }, [fetchQuiz]);

  const submitQuiz = useCallback(async () => {
    if (!quiz) return;
    try {
      setIsSubmitting(true);
      const limit = (parseInt(quiz.timeLimit) || 0) * 60;
      const timeTaken = Math.max(0, limit - timeLeft);
      
      const res = await axios.post('/quiz/submit', {
        quizId: quiz.id,
        answers,
        timeTaken: parseInt(timeTaken) || 0
      });
      setResult(res.data);
      
      try {
        const lbRes = await axios.get(`/quiz/${quiz.id}/leaderboard`);
        setLeaderboard(lbRes.data);
      } catch (lbErr) {
        console.error(lbErr);
      }
      setIsSubmitting(false);
    } catch (err) {
      setIsSubmitting(false);
      alert(err.response?.data?.message || "Submission failed");
    }
  }, [answers, quiz, timeLeft]);

  useEffect(() => {
    if (timeLeft > 0 && !result) {
      const timerId = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timerId);
    } else if (timeLeft === 0 && quiz && !result) {
      submitQuiz();
    }
  }, [timeLeft, quiz, result, submitQuiz]);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden && !result && quiz) {
        setWarnings(prev => {
          const newWarnings = prev + 1;
          if (newWarnings >= 3) {
            alert("Quiz auto-submitted due to multiple tab switches.");
            submitQuiz();
          } else {
            alert(`Anti-Cheating Warning: Tab switching is forbidden. ${3 - newWarnings} warnings left.`);
          }
          return newWarnings;
        });
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, [result, submitQuiz, quiz]);

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const handlePreSubmit = () => {
    const n1 = Math.floor(Math.random() * 10) + 1;
    const n2 = Math.floor(Math.random() * 10) + 1;
    setCaptcha({ num1: n1, num2: n2, answer: '' });
    setShowVerification(true);
  };

  const handleVerificationSubmit = (e) => {
    e.preventDefault();
    if (parseInt(captcha.answer) === captcha.num1 + captcha.num2) {
      setShowVerification(false);
      submitQuiz();
    } else {
      setCaptchaError('Incorrect. Try again.');
    }
  };

  if (error) return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 p-4">
      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="glass-card p-12 rounded-[40px] max-w-md w-full text-center border-t-4 border-red-500">
        <ShieldAlert className="w-20 h-20 text-red-500 mx-auto mb-6" />
        <h2 className="text-3xl font-black text-white mb-4 uppercase tracking-wider">{error.message}</h2>
        <p className="text-slate-400 font-medium mb-10">{error.type === 'TIMING' ? "Please check the schedule and return when active." : "Maximum attempts reached for this quiz."}</p>
        <button onClick={() => navigate('/dashboard')} className="btn-primary w-full py-4 rounded-2xl shadow-xl">Return to Hub</button>
      </motion.div>
    </div>
  );

  if (result) return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-8 overflow-y-auto">
      <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="glass-card p-12 rounded-[50px] max-w-2xl w-full relative overflow-hidden">
        {/* Animated Background Overlay */}
        <div className="absolute top-0 left-0 w-full h-1 bg-linear-to-r from-brand-primary via-brand-secondary to-brand-accent"></div>
        
        <div className="text-center mb-12">
          <motion.div initial={{ y: -20 }} animate={{ y: 0 }} className="inline-block p-4 bg-brand-primary/10 rounded-3xl mb-6">
            <Award className="w-16 h-16 text-brand-primary" />
          </motion.div>
          <h1 className="text-5xl font-black text-white mb-2">Quiz Finished!</h1>
          <p className="text-slate-400 font-bold uppercase tracking-widest text-sm">{quiz.title}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          <div className="bg-slate-900/50 p-8 rounded-[32px] border border-white/5 flex flex-col items-center">
            <Target className="w-8 h-8 text-brand-accent mb-3" />
            <p className="text-slate-500 font-black text-xs uppercase tracking-widest">Final Score</p>
            <p className="text-4xl font-black text-white mt-2">{result.score} <span className="text-lg text-slate-600">/ {result.totalQuestions}</span></p>
          </div>
          <div className="bg-slate-900/50 p-8 rounded-[32px] border border-white/5 flex flex-col items-center">
            <Zap className="w-8 h-8 text-brand-secondary mb-3" />
            <p className="text-slate-500 font-black text-xs uppercase tracking-widest">Accuracy</p>
            <p className="text-4xl font-black text-white mt-2">{result.percentage.toFixed(1)}%</p>
          </div>
        </div>

        {/* Detailed Breakdown */}
        <div className="space-y-4 mb-12">
          <h3 className="text-xl font-bold text-white px-2">Knowledge Insights</h3>
          <div className="bg-white/5 rounded-[32px] p-6 space-y-4">
             {questions.map((q, idx) => (
               <div key={idx} className="flex items-start gap-4 p-4 rounded-2xl hover:bg-white/5 transition-colors group">
                 <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 font-black text-xs ${result.breakdown[q.id]?.isCorrect ? 'bg-emerald-500/10 text-emerald-500' : 'bg-rose-500/10 text-rose-500'}`}>
                   {idx + 1}
                 </div>
                 <div>
                    <p className="text-slate-300 font-bold text-sm leading-relaxed mb-2">{q.question}</p>
                    {q.explanation && (
                      <div className="flex items-start gap-2 text-[11px] text-slate-500 font-medium bg-slate-900/40 p-3 rounded-xl border border-white/5">
                        <Info className="w-3 h-3 shrink-0 mt-0.5" />
                        <span>{q.explanation}</span>
                      </div>
                    )}
                 </div>
               </div>
             ))}
          </div>
        </div>

        <div className="flex gap-4">
          <button onClick={() => navigate(`/leaderboard/${quiz.id}`)} className="flex-1 py-5 bg-white/5 hover:bg-white/10 text-white rounded-3xl font-black transition-all border border-white/10">Leaderboard</button>
          <button onClick={() => navigate('/dashboard')} className="flex-2 py-5 btn-primary rounded-3xl font-black shadow-2xl shadow-brand-primary/20">Go Home</button>
        </div>
      </motion.div>
    </div>
  );

  if (isFetching || isSubmitting) return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-950">
      <div className="w-16 h-16 border-4 border-brand-primary border-t-transparent rounded-full animate-spin mb-6 shadow-2xl shadow-brand-primary/20"></div>
      <p className="text-slate-500 font-black uppercase tracking-[0.3em] text-xs animate-pulse">
        {isFetching ? "Initializing Quiz..." : "Calculating Score..."}
      </p>
    </div>
  );

  const q = questions[currentIdx];

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col text-white font-sans overflow-hidden">
      {/* Top Navbar */}
      <header className="h-24 bg-black/40 backdrop-blur-2xl border-b border-white/5 flex items-center justify-between px-10 shrink-0">
        <div className="flex items-center gap-6">
          <div className="w-12 h-12 bg-linear-to-br from-brand-primary to-brand-secondary rounded-2xl flex items-center justify-center shadow-xl">
             <Award className="w-7 h-7 text-white" />
          </div>
          <div>
            <h2 className="text-lg font-black tracking-tight">{quiz.title}</h2>
            <div className="flex items-center gap-4 text-xs font-black text-slate-500 uppercase tracking-widest mt-1">
              <span>Question {currentIdx + 1} of {questions.length}</span>
              <span className="w-1 h-1 bg-slate-700 rounded-full"></span>
              <span className="text-brand-primary">+{questions.length * 10} XP</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className={`flex items-center gap-3 px-6 py-3 rounded-2xl font-black text-lg border transition-colors ${timeLeft < 60 ? 'bg-rose-500/10 border-rose-500/50 text-rose-500 animate-pulse' : 'bg-brand-primary/10 border-brand-primary/30 text-brand-primary'}`}>
            <Clock className="w-6 h-6" /> {formatTime(timeLeft)}
          </div>
          <button 
            onClick={handlePreSubmit}
            className="px-8 py-3 bg-white/5 hover:bg-white/10 text-white border border-white/10 rounded-2xl font-black transition-all"
          >
            End Quiz
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col md:flex-row p-10 gap-10 overflow-hidden">
        {/* Progress Sidebar */}
        <aside className="hidden lg:flex w-72 flex-col gap-6 shrink-0">
          <div className="glass-card p-6 rounded-[32px] space-y-6">
             <p className="text-xs font-black text-slate-500 uppercase tracking-widest">Question Matrix</p>
             <div className="grid grid-cols-4 gap-3">
                {questions.map((_, idx) => (
                  <button 
                    key={idx}
                    onClick={() => setCurrentIdx(idx)}
                    className={`h-12 rounded-xl flex items-center justify-center font-black transition-all ${
                      currentIdx === idx ? 'bg-brand-primary text-white scale-110 shadow-lg shadow-brand-primary/20' : 
                      answers[questions[idx].id] ? 'bg-brand-primary/20 text-brand-primary border border-brand-primary/20' : 
                      'bg-slate-900 text-slate-600 border border-white/5 hover:bg-slate-800'
                    }`}
                  >
                    {idx + 1}
                  </button>
                ))}
             </div>
          </div>

          <div className="bg-brand-secondary/5 border border-brand-secondary/10 p-6 rounded-[32px] flex items-center gap-4">
            <div className="w-10 h-10 bg-brand-secondary/20 rounded-xl flex items-center justify-center text-brand-secondary">
               <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Active warnings</p>
              <p className="text-lg font-black text-white">{warnings} / 3</p>
            </div>
          </div>
        </aside>

        {/* Question View */}
        <div className="flex-1 flex flex-col max-w-4xl mx-auto w-full h-full relative">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentIdx}
              initial={{ x: 50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -50, opacity: 0 }}
              className="flex-1 flex flex-col justify-center pb-20"
            >
              <span className="text-xs font-black text-brand-accent uppercase tracking-[0.4em] mb-6 block">Question {currentIdx + 1}</span>
              <h1 className="text-4xl md:text-5xl font-black text-white mb-16 leading-tight max-w-3xl">
                {q.question}
              </h1>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {['A', 'B', 'C', 'D'].map((opt) => (
                  <motion.button
                    key={opt}
                    whileHover={{ scale: 1.02, y: -4 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setAnswers({...answers, [q.id]: opt})}
                    className={`text-left p-8 rounded-[32px] border-2 transition-all relative overflow-hidden group ${
                      answers[q.id] === opt 
                        ? 'border-brand-primary bg-brand-primary/20 text-white shadow-2xl shadow-brand-primary/20' 
                        : 'border-white/5 bg-slate-900/50 hover:bg-slate-800/80 text-slate-400'
                    }`}
                  >
                    <div className="flex items-center gap-6 relative z-10">
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-lg transition-colors ${
                        answers[q.id] === opt ? 'bg-brand-primary text-white' : 'bg-slate-800 text-slate-500'
                      }`}>
                        {opt}
                      </div>
                      <span className="text-lg font-bold transition-colors group-hover:text-white">
                        {q[`option${opt}`]}
                      </span>
                    </div>
                    {answers[q.id] === opt && (
                      <motion.div layoutId="selectionGlow" className="absolute inset-0 bg-brand-primary/5 blur-xl"></motion.div>
                    )}
                  </motion.button>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Bottom Bar */}
          <footer className="absolute bottom-0 left-0 right-0 h-24 flex items-center justify-between border-t border-white/5 bg-slate-950/80 backdrop-blur-md">
            <button 
              disabled={currentIdx === 0}
              onClick={() => setCurrentIdx(currentIdx - 1)}
              className="flex items-center gap-3 px-8 py-4 bg-white/5 hover:bg-white/10 text-white rounded-3xl font-black transition-all border border-white/5 disabled:opacity-30 disabled:pointer-events-none"
            >
              <ArrowLeft className="w-5 h-5" /> Back
            </button>

            <div className="flex items-center gap-2">
               {questions.map((_, i) => (
                 <div key={i} className={`w-2 h-2 rounded-full transition-all duration-500 ${currentIdx === i ? 'w-8 bg-brand-primary' : 'bg-slate-800'}`}></div>
               ))}
            </div>

            {currentIdx === questions.length - 1 ? (
              <button 
                onClick={handlePreSubmit}
                className="px-12 py-4 btn-primary rounded-3xl font-black shadow-2xl shadow-brand-primary/20 hover:scale-105 transition-all"
              >
                Finalize & Submit
              </button>
            ) : (
              <button 
                onClick={() => setCurrentIdx(currentIdx + 1)}
                className="flex items-center gap-3 px-10 py-4 bg-white text-black rounded-3xl font-black transition-all hover:bg-slate-200"
              >
                Continue <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </footer>
        </div>
      </main>

      {/* Verification Modal */}
      {showVerification && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-2xl flex items-center justify-center z-[100] p-8">
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="glass-card p-12 rounded-[50px] max-w-md w-full text-center border-t-4 border-brand-primary">
            <ShieldAlert className="w-16 h-16 text-brand-primary mx-auto mb-6" />
            <h3 className="text-3xl font-black text-white mb-4">Final Check</h3>
            <p className="text-slate-400 font-medium mb-10">Resolve this challenge to verify your identity before submission.</p>
            
            <form onSubmit={handleVerificationSubmit} className="space-y-8">
              <div className="text-5xl font-black text-white tracking-widest mb-4">
                {captcha.num1} + {captcha.num2}
              </div>
              <input
                type="number"
                value={captcha.answer}
                onChange={(e) => setCaptcha({ ...captcha, answer: e.target.value })}
                className="w-full bg-slate-900 border-2 border-white/10 rounded-3xl py-6 px-4 text-center text-3xl font-black text-white focus:border-brand-primary focus:ring-4 focus:ring-brand-primary/10 transition-all outline-none"
                required
                autoFocus
              />
              {captchaError && <p className="text-rose-500 font-bold animate-shake">{captchaError}</p>}
              
              <div className="flex gap-4">
                <button type="button" onClick={() => setShowVerification(false)} className="flex-1 py-4 bg-white/5 text-white rounded-2xl font-black">Hold on</button>
                <button type="submit" className="flex-2 py-4 btn-primary rounded-2xl font-black shadow-2xl">Confirm</button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default QuizAttempt;
