import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from '../api/axios';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, 
  Trash2, 
  Save, 
  ArrowLeft, 
  Info, 
  Calendar, 
  Settings, 
  Image as ImageIcon,
  Type,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Sparkles
} from 'lucide-react';

const CreateQuiz = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [isEditMode, setIsEditMode] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const [quizDetails, setQuizDetails] = useState({
    title: '', 
    description: '', 
    category: 'Technology', 
    difficulty: 'Medium', 
    timeLimit: 10,
    maxAttempts: 1,
    startDateTime: '',
    endDateTime: '',
    thumbnail: '',
    status: 'published'
  });
  
  const [questions, setQuestions] = useState([{
    question: '', 
    optionA: '', 
    optionB: '', 
    optionC: '', 
    optionD: '', 
    correctAnswer: 'A',
    explanation: '',
    type: 'multiple_choice'
  }]);

  useEffect(() => {
    if (id) {
      setIsEditMode(true);
      const fetchQuiz = async () => {
        try {
          setLoading(true);
          const res = await axios.get(`/quiz/${id}`);
          const { quiz, questions: quizQuestions } = res.data;
          
          const formatDate = (dateStr) => {
            if (!dateStr) return '';
            const d = new Date(dateStr);
            return d.toISOString().slice(0, 16);
          };

          setQuizDetails({
            ...quiz,
            startDateTime: formatDate(quiz.startDateTime),
            endDateTime: formatDate(quiz.endDateTime),
            thumbnail: quiz.thumbnail || '',
            status: quiz.status || 'published'
          });
          
          setQuestions(quizQuestions.map(q => ({
            ...q,
            explanation: q.explanation || '',
            type: q.type || 'multiple_choice'
          })));
        } catch (err) {
          console.error("Failed to fetch quiz details", err);
        } finally {
          setLoading(false);
        }
      };
      fetchQuiz();
    }
  }, [id]);

  const addQuestion = () => {
    setQuestions([...questions, { 
      question: '', 
      optionA: '', 
      optionB: '', 
      optionC: '', 
      optionD: '', 
      correctAnswer: 'A',
      explanation: '',
      type: 'multiple_choice'
    }]);
  };

  const removeQuestion = (index) => {
    if (questions.length > 1) {
      setQuestions(questions.filter((_, i) => i !== index));
    }
  };

  const handleQuestionChange = (index, field, value) => {
    const updated = [...questions];
    updated[index][field] = value;
    setQuestions(updated);
  };

  const handleSave = async () => {
    if (!quizDetails.title.trim()) return alert("Quiz title is required");
    if (questions.some(q => !q.question.trim())) return alert("All questions must have text");

    try {
      setLoading(true);
      if (isEditMode) {
        await axios.put(`/quiz/update/${id}`, { ...quizDetails, questions });
      } else {
        const res = await axios.post('/quiz/create', { ...quizDetails, questions });
        alert(`Quiz created! Join Code: ${res.data.quizCode}`);
      }
      navigate('/admin');
    } catch (error) {
      console.error("Save Quiz Error:", error);
      alert("Failed to save quiz. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (loading && isEditMode) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="w-12 h-12 border-4 border-brand-primary border-t-transparent rounded-full animate-spin"></div>
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto pb-20">
      {/* Header */}
      <div className="flex items-center justify-between mb-10">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate('/admin')}
            className="p-3 glass-card hover:bg-slate-100 dark:hover:bg-slate-800 rounded-2xl transition-all group"
          >
            <ArrowLeft className="w-6 h-6 group-hover:-translate-x-1 transition-transform" />
          </button>
          <div>
            <h1 className="text-4xl font-black text-slate-900 dark:text-white">
              {isEditMode ? 'Edit Masterpiece' : 'Design New Quiz'}
            </h1>
            <p className="text-slate-500 font-medium">Configure your interactive learning experience.</p>
          </div>
        </div>
        <div className="flex gap-4">
           <button 
             onClick={() => navigate('/admin')}
             className="px-6 py-3 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-2xl font-bold border border-slate-200 dark:border-slate-700 hover:bg-slate-50 transition-all"
           >
             Discard
           </button>
           <button 
             onClick={handleSave}
             disabled={loading}
             className="btn-primary !px-8 !py-3 flex items-center gap-2 shadow-2xl shadow-brand-primary/20 disabled:opacity-70"
           >
             {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : <Save className="w-5 h-5" />}
             {isEditMode ? 'Update Quiz' : 'Publish Quiz'}
           </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Form */}
        <div className="lg:col-span-2 space-y-8">
          {/* Quiz Basic Info */}
          <section className="glass-card p-8 rounded-[40px] space-y-6">
            <div className="flex items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-5">
              <div className="w-10 h-10 bg-brand-primary/10 rounded-xl flex items-center justify-center text-brand-primary">
                <Info className="w-5 h-5" />
              </div>
              <h2 className="text-xl font-bold">Quiz Information</h2>
            </div>

            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-black uppercase tracking-widest text-slate-400 pl-1">Quiz Title</label>
                <input 
                  value={quizDetails.title}
                  onChange={e => setQuizDetails({...quizDetails, title: e.target.value})}
                  placeholder="Mastering React Patterns..."
                  className="w-full bg-slate-50 dark:bg-slate-900 border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-brand-primary/20 transition-all outline-none font-bold text-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-black uppercase tracking-widest text-slate-400 pl-1">Category</label>
                  <select 
                    value={quizDetails.category}
                    onChange={e => setQuizDetails({...quizDetails, category: e.target.value})}
                    className="w-full bg-slate-50 dark:bg-slate-900 border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-brand-primary/20 transition-all outline-none font-bold"
                  >
                    {['Technology', 'Science', 'Math', 'History', 'Arts', 'General'].map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-black uppercase tracking-widest text-slate-400 pl-1">Difficulty</label>
                  <select 
                    value={quizDetails.difficulty}
                    onChange={e => setQuizDetails({...quizDetails, difficulty: e.target.value})}
                    className="w-full bg-slate-50 dark:bg-slate-900 border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-brand-primary/20 transition-all outline-none font-bold"
                  >
                    <option value="Easy">Easy</option>
                    <option value="Medium">Medium</option>
                    <option value="Hard">Hard</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-black uppercase tracking-widest text-slate-400 pl-1">Description</label>
                <textarea 
                  value={quizDetails.description}
                  onChange={e => setQuizDetails({...quizDetails, description: e.target.value})}
                  placeholder="Tell your students what to expect..."
                  className="w-full bg-slate-50 dark:bg-slate-900 border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-brand-primary/20 transition-all outline-none font-medium h-32"
                />
              </div>
            </div>
          </section>

          {/* Questions Section */}
          <div className="space-y-6">
             <div className="flex justify-between items-center">
               <h2 className="text-2xl font-black flex items-center gap-3">
                 <HelpCircle className="w-8 h-8 text-brand-primary" /> Questions ({questions.length})
               </h2>
               <button 
                 onClick={addQuestion}
                 className="px-6 py-2 bg-brand-primary/10 text-brand-primary rounded-xl font-bold hover:bg-brand-primary/20 transition-all flex items-center gap-2"
               >
                 <Plus className="w-4 h-4" /> Add Question
               </button>
             </div>

             <AnimatePresence>
               {questions.map((q, idx) => (
                 <motion.div 
                   key={idx}
                   initial={{ opacity: 0, y: 20 }}
                   animate={{ opacity: 1, y: 0 }}
                   className="glass-card p-8 rounded-[40px] space-y-6 relative group"
                 >
                   <button 
                     onClick={() => removeQuestion(idx)}
                     className="absolute top-8 right-8 p-2 text-slate-300 hover:text-red-500 transition-colors"
                   >
                     <Trash2 className="w-5 h-5" />
                   </button>

                   <div className="flex items-center gap-3">
                     <span className="w-10 h-10 bg-slate-100 dark:bg-slate-800 rounded-xl flex items-center justify-center font-black text-slate-400">
                       {idx + 1}
                     </span>
                     <div className="flex-1">
                        <input 
                          value={q.question}
                          onChange={e => handleQuestionChange(idx, 'question', e.target.value)}
                          placeholder="Type your question here..."
                          className="w-full bg-transparent border-b border-slate-100 dark:border-slate-800 py-2 focus:border-brand-primary transition-all outline-none font-bold text-lg"
                        />
                     </div>
                   </div>

                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     {['A', 'B', 'C', 'D'].map((opt) => (
                       <div key={opt} className={`relative flex items-center group`}>
                         <div className={`absolute left-4 w-6 h-6 rounded-lg flex items-center justify-center text-[10px] font-black ${q.correctAnswer === opt ? 'bg-brand-primary text-white' : 'bg-slate-200 dark:bg-slate-800 text-slate-500'}`}>
                           {opt}
                         </div>
                         <input 
                           value={q[`option${opt}`]}
                           onChange={e => handleQuestionChange(idx, `option${opt}`, e.target.value)}
                           placeholder={`Option ${opt}`}
                           className={`w-full bg-slate-50 dark:bg-slate-900 border-none rounded-2xl py-3 pl-14 pr-4 focus:ring-2 transition-all outline-none font-medium ${q.correctAnswer === opt ? 'ring-2 ring-brand-primary/20' : ''}`}
                         />
                         <button 
                           onClick={() => handleQuestionChange(idx, 'correctAnswer', opt)}
                           className={`absolute right-4 p-1.5 rounded-lg transition-all ${q.correctAnswer === opt ? 'text-brand-primary bg-brand-primary/10' : 'text-slate-300 hover:text-slate-500 opacity-0 group-hover:opacity-100'}`}
                         >
                           <CheckCircle2 className="w-4 h-4" />
                         </button>
                       </div>
                     ))}
                   </div>

                   <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" /> Explanation (Shown after attempt)
                      </label>
                      <textarea 
                        value={q.explanation}
                        onChange={e => handleQuestionChange(idx, 'explanation', e.target.value)}
                        placeholder="Provide reasoning for the correct answer..."
                        className="w-full bg-slate-50 dark:bg-slate-900 border-none rounded-2xl py-3 px-6 focus:ring-2 focus:ring-brand-primary/20 transition-all outline-none font-medium h-20 text-sm"
                      />
                   </div>
                 </motion.div>
               ))}
             </AnimatePresence>
          </div>
        </div>

        {/* Right Column: Settings */}
        <div className="space-y-8">
           {/* Thumbnail Preview */}
           <section className="glass-card p-8 rounded-[40px] space-y-6">
             <div className="flex items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-5">
                <ImageIcon className="w-5 h-5 text-brand-secondary" />
                <h2 className="text-xl font-bold">Branding</h2>
             </div>
             
             <div className="space-y-4">
                <div className="aspect-video w-full rounded-2xl bg-slate-100 dark:bg-slate-800 overflow-hidden relative group">
                  {quizDetails.thumbnail ? (
                    <img src={quizDetails.thumbnail} alt="Preview" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-slate-400">
                      <ImageIcon className="w-10 h-10 mb-2 opacity-20" />
                      <p className="text-xs font-bold uppercase tracking-widest opacity-40">No Thumbnail</p>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <button className="px-4 py-2 bg-white text-black rounded-xl font-bold text-xs">Change Image</button>
                  </div>
                </div>
                <input 
                  value={quizDetails.thumbnail}
                  onChange={e => setQuizDetails({...quizDetails, thumbnail: e.target.value})}
                  placeholder="Paste image URL..."
                  className="w-full bg-slate-50 dark:bg-slate-900 border-none rounded-xl py-3 px-4 focus:ring-2 focus:ring-brand-primary/20 transition-all outline-none text-xs font-mono"
                />
             </div>
           </section>

           {/* Constraints */}
           <section className="glass-card p-8 rounded-[40px] space-y-6">
             <div className="flex items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-5">
                <Settings className="w-5 h-5 text-brand-accent" />
                <h2 className="text-xl font-bold">Constraints</h2>
             </div>

             <div className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Time Limit (Min)</label>
                  <input 
                    type="number"
                    value={quizDetails.timeLimit}
                    onChange={e => setQuizDetails({...quizDetails, timeLimit: parseInt(e.target.value)})}
                    className="w-full bg-slate-50 dark:bg-slate-900 border-none rounded-xl py-3 px-4 focus:ring-2 transition-all outline-none font-bold"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Max Attempts</label>
                  <input 
                    type="number"
                    value={quizDetails.maxAttempts}
                    onChange={e => setQuizDetails({...quizDetails, maxAttempts: parseInt(e.target.value)})}
                    className="w-full bg-slate-50 dark:bg-slate-900 border-none rounded-xl py-3 px-4 focus:ring-2 transition-all outline-none font-bold"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Start Time</label>
                  <input 
                    type="datetime-local"
                    value={quizDetails.startDateTime}
                    onChange={e => setQuizDetails({...quizDetails, startDateTime: e.target.value})}
                    className="w-full bg-slate-50 dark:bg-slate-900 border-none rounded-xl py-3 px-4 focus:ring-2 transition-all outline-none font-bold text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">End Time</label>
                  <input 
                    type="datetime-local"
                    value={quizDetails.endDateTime}
                    onChange={e => setQuizDetails({...quizDetails, endDateTime: e.target.value})}
                    className="w-full bg-slate-50 dark:bg-slate-900 border-none rounded-xl py-3 px-4 focus:ring-2 transition-all outline-none font-bold text-xs"
                  />
                </div>
             </div>
           </section>

           {/* Magic Card */}
           <div className="bg-linear-to-br from-indigo-900 to-slate-950 rounded-[40px] p-8 text-white relative overflow-hidden group">
              <div className="relative z-10">
                <h3 className="text-xl font-black mb-2 flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-yellow-400" /> AI Generator
                </h3>
                <p className="text-white/60 text-sm font-medium mb-6">Need inspiration? Let our AI generate questions based on your topic.</p>
                <button className="w-full py-3 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl font-bold text-sm hover:bg-white/20 transition-all">
                  Try AI Magic
                </button>
              </div>
              <div className="absolute top-0 right-0 w-32 h-32 bg-brand-primary/20 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-700"></div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default CreateQuiz;
