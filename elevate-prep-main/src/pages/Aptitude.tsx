import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSearchParams, useNavigate } from "react-router-dom";
import { Clock, ChevronLeft, ChevronRight, CheckCircle, XCircle, ArrowLeft } from "lucide-react";
import TopNav from "@/components/TopNav";
import { quizService } from "@/services/api";
import { getAptitudeQuestions, getAptitudeQuestionsByCompany } from "@/lib/questionLoader";
import { useUserData } from "@/hooks/useUserData";
interface AptitudeQuestion {
  q: string;
  options: string[];
  answer: number;
  company?: string;
}

const Aptitude = () => {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const isTest = params.get("mode") === "test";
  const [current, setCurrent] = useState(0);
  const [aptitudeQuestions, setAptitudeQuestions] = useState<AptitudeQuestion[]>([]);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [time, setTime] = useState(0); // Count up from 0 seconds
  const [loading, setLoading] = useState(true);
  const [selectedCompany, setSelectedCompany] = useState<string>("");
  const [availableCompanies, setAvailableCompanies] = useState<string[]>([]);
  const [quizStarted, setQuizStarted] = useState(false);

  const { user, profile } = useUserData();

  // Load available companies on mount
  useEffect(() => {
    const loadCompanies = async () => {
      try {
        const response = await fetch('/datasets/aptitude_questions.json');
        const data = await response.json();
        const companies = Object.keys(data).sort();
        setAvailableCompanies(companies);

        // Get initial company from useUserData or use first available
        const savedCompany = profile?.dreamCompany || "";

        if (savedCompany && companies.includes(savedCompany)) {
          setSelectedCompany(savedCompany);
        } else if (companies.length > 0) {
          setSelectedCompany(companies[0]);
        }

        setLoading(false);
      } catch (error) {
        console.error('Error loading companies:', error);
        setLoading(false);
      }
    };
    loadCompanies();
  }, []);

  // Load questions when company is selected and quiz is started
  useEffect(() => {
    if (!quizStarted || !selectedCompany) return;

    const loadQuestions = async () => {
      setLoading(true);
      try {
        const response = await fetch('/datasets/aptitude_questions.json');
        const allData = await response.json();

        const companyData = allData[selectedCompany];
        if (!companyData || !companyData.questions) {
          console.warn(`No questions found for ${selectedCompany}`);
          setLoading(false);
          return;
        }

        const questions: AptitudeQuestion[] = companyData.questions.map((q: any) => ({
          q: q.q,
          options: q.options,
          answer: typeof q.answer === 'string' ? q.options.indexOf(q.answer) : q.answer,
          company: selectedCompany
        }));

        console.log(`Loaded ${questions.length} questions for ${selectedCompany}`);
        setAptitudeQuestions(questions);
        setAnswers(new Array(questions.length).fill(null));
        setSubmitted(false);
        setCurrent(0);
        setTime(0);
        setLoading(false);
      } catch (error) {
        console.error('Error loading questions:', error);
        setLoading(false);
      }
    };

    loadQuestions();
  }, [quizStarted, selectedCompany]);

  useEffect(() => {
    if (!quizStarted || submitted) return;
    const t = setInterval(() => setTime(prev => prev + 1), 1000);
    return () => clearInterval(t);
  }, [quizStarted, submitted]);

  const selectAnswer = (idx: number) => {
    if (submitted) return;
    const newAnswers = [...answers];
    newAnswers[current] = idx;
    setAnswers(newAnswers);
  };

  const score = answers.reduce((acc, a, i) => acc + (a === aptitudeQuestions[i].answer ? 1 : 0), 0);
  const minutes = Math.floor(time / 60);
  const seconds = time % 60;

  // Get failed questions list
  const failedQuestions = aptitudeQuestions
    .map((q, i) => ({ index: i, question: q, userAnswer: answers[i], isCorrect: answers[i] === q.answer }))
    .filter(q => !q.isCorrect && q.userAnswer !== null);

  const saveQuizResult = async () => {
    try {
      if (!user || (!user.id && !user.email)) {
        alert('Error: User not logged in. Please sign in first.');
        return;
      }

      console.log('Syncing result to database...');
      const result = await quizService.saveResult(user.id, "aptitude", score, aptitudeQuestions.length);

      if (result.error) {
        throw new Error(result.error);
      }

      console.log('✅ Synced to database successfully', result);

      // Dispatch event to force the global useUserData hook to refetch fresh stats from the backend!
      window.dispatchEvent(new Event('userDataUpdated'));

      if (result.stats) {
        alert(`✅ Result saved successfully!\nCredits earned: ${result.stats.creditsEarned}\nCurrent streak: ${result.stats.currentStreak} day(s)`);
      } else {
        alert('✅ Result saved successfully!');
      }

    } catch (error: any) {
      console.error("Error saving quiz result:", error);
      alert('Error: ' + error.message);
    }
  };

  if (loading && quizStarted) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <TopNav />
        <motion.div animate={{ opacity: [0.5, 1, 0.5] }} transition={{ duration: 1.5, repeat: Infinity }} className="text-center">
          <div className="text-4xl mb-4">📚</div>
          <p className="text-foreground text-lg">Loading questions...</p>
        </motion.div>
      </div>
    );
  }

  // Company Selection Screen
  if (!quizStarted) {
    return (
      <div className="min-h-screen bg-background">
        <TopNav />
        <main className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-strong rounded-3xl p-8 sm:p-12">
            <h1 className="text-4xl font-display font-bold text-foreground mb-2">Aptitude Quiz</h1>
            <p className="text-muted-foreground mb-10">Select a company to practice aptitude questions</p>

            {/* Company Selector */}
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-foreground mb-3">Choose Company</label>
                <select
                  value={selectedCompany}
                  onChange={(e) => setSelectedCompany(e.target.value)}
                  className="w-full px-5 py-3 glass rounded-xl text-foreground border border-border/20 focus:border-primary/50 focus:outline-none focus:ring-1 focus:ring-primary/30 text-base"
                >
                  {availableCompanies.map((company) => (
                    <option key={company} value={company}>
                      {company}
                    </option>
                  ))}
                </select>
              </div>

              {/* Quiz Info */}
              <div className="grid sm:grid-cols-3 gap-4 p-4 bg-background/50 rounded-xl border border-border/20">
                <div className="text-center">
                  <div className="text-2xl font-bold gradient-text">20</div>
                  <div className="text-xs text-muted-foreground mt-1">Questions</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold gradient-text">Time</div>
                  <div className="text-xs text-muted-foreground mt-1">Stopwatch Starts</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold gradient-text">1.5</div>
                  <div className="text-xs text-muted-foreground mt-1">Min/Question</div>
                </div>
              </div>

              {/* Start Button */}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setQuizStarted(true)}
                className="w-full py-4 gradient-primary text-primary-foreground font-semibold rounded-xl text-lg glow hover:shadow-lg transition-all"
              >
                Start Quiz
              </motion.button>

              {/* Tips */}
              <div className="space-y-3 p-4 bg-info/5 border border-info/20 rounded-xl">
                <p className="text-sm font-semibold text-foreground">📌 Tips:</p>
                <ul className="text-sm text-muted-foreground space-y-2">
                  <li>• Answer all 20 questions within 30 minutes</li>
                  <li>• Each question has 4 options</li>
                  <li>• Review your answers before submitting</li>
                  <li>• Get instant feedback on wrong answers</li>
                </ul>
              </div>
            </div>
          </motion.div>
        </main>
      </div>
    );
  }

  // Show loading while questions are being fetched after quiz start
  if (quizStarted && aptitudeQuestions.length === 0) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <TopNav />
        <motion.div animate={{ opacity: [0.5, 1, 0.5] }} transition={{ duration: 1.5, repeat: Infinity }} className="text-center">
          <div className="text-4xl mb-4">📚</div>
          <p className="text-foreground text-lg">Loading questions for {selectedCompany}...</p>
        </motion.div>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-background">
        <TopNav />
        <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="space-y-8">
            {/* Score Card */}
            <div className="glass-strong rounded-2xl p-8 sm:p-12 text-center glow">
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.3, type: "spring" }}>
                {score >= 3 ? <CheckCircle className="h-20 w-20 text-success mx-auto mb-6" /> : <XCircle className="h-20 w-20 text-destructive mx-auto mb-6" />}
              </motion.div>
              <h2 className="text-3xl font-display font-bold text-foreground mb-2">Test Complete!</h2>
              <p className="text-5xl font-bold gradient-text mb-3">{score}/{aptitudeQuestions.length}</p>
              <p className="text-muted-foreground mb-4">
                {score >= 4 ? "🎉 Excellent! You're interview ready!" : score >= 3 ? "👍 Good job! Keep practicing!" : "💪 Keep going! Practice makes perfect."}
              </p>
              <p className="text-sm text-foreground font-medium mb-8 bg-muted/30 py-2 px-4 rounded-full inline-block">
                ⏱️ Time Spent: {Math.floor(time / 60)}m {time % 60}s
              </p>
              <div className="grid grid-cols-2 gap-4 mb-8 max-w-xs mx-auto">
                <div className="glass rounded-xl p-4"><div className="text-success font-bold text-2xl">{score}</div><div className="text-xs text-muted-foreground">Correct</div></div>
                <div className="glass rounded-xl p-4"><div className="text-destructive font-bold text-2xl">{aptitudeQuestions.length - score}</div><div className="text-xs text-muted-foreground">Incorrect</div></div>
              </div>
            </div>

            {/* Failed Questions Analysis */}
            {failedQuestions.length > 0 && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="glass rounded-2xl p-8">
                <div className="flex items-center gap-3 mb-6">
                  <XCircle className="h-6 w-6 text-destructive" />
                  <h3 className="text-xl font-semibold text-foreground">Areas to Improve</h3>
                </div>
                <div className="space-y-4">
                  {failedQuestions.map((item, idx) => (
                    <div key={idx} className="border border-destructive/20 bg-destructive/5 rounded-xl p-4">
                      <p className="font-medium text-foreground mb-2">❌ Question {item.index + 1}</p>
                      <p className="text-sm text-muted-foreground mb-3">{item.question.q}</p>
                      <div className="grid sm:grid-cols-2 gap-3 text-sm">
                        <div>
                          <p className="text-xs font-medium text-destructive mb-1">Your Answer:</p>
                          <p className="text-destructive/90">{item.question.options[item.userAnswer]} (Option {String.fromCharCode(65 + item.userAnswer)})</p>
                        </div>
                        <div>
                          <p className="text-xs font-medium text-success mb-1">Correct Answer:</p>
                          <p className="text-success/90">{item.question.options[item.question.answer]} (Option {String.fromCharCode(65 + item.question.answer)})</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto w-full">
              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={saveQuizResult} className="flex-1 px-6 py-3 bg-success/20 text-success rounded-xl font-semibold hover:bg-success/30 transition-colors">
                💾 Save Result
              </motion.button>
              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={() => navigate("/home")} className="flex-1 px-6 py-3 gradient-primary rounded-xl font-semibold text-primary-foreground">
                🏠 Home
              </motion.button>
            </div>
          </motion.div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <TopNav />
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate("/home")} className="p-2 glass rounded-xl hover:bg-muted/50 transition-colors"><ArrowLeft className="h-5 w-5 text-foreground" /></button>
            <div>
              <h2 className="font-display font-semibold text-xl text-foreground">
                Aptitude {isTest ? "Test" : "Practice"}
                {selectedCompany && <span className="text-sm text-muted-foreground ml-2">- {selectedCompany}</span>}
              </h2>
              <p className="text-xs text-muted-foreground mt-1">
                {aptitudeQuestions.length} questions total
              </p>
            </div>
          </div>
          {quizStarted && (
            <div className="flex items-center gap-2 px-4 py-2 glass rounded-xl">
              <Clock className="h-4 w-4 text-primary" />
              <span className="text-sm font-mono font-medium text-foreground">{minutes}:{seconds.toString().padStart(2, "0")}</span>
            </div>
          )}
        </div>

        {/* Progress */}
        <div className="w-full h-2 bg-muted rounded-full mb-8 overflow-hidden">
          <motion.div className="h-full gradient-primary rounded-full" animate={{ width: `${((current + 1) / aptitudeQuestions.length) * 100}%` }} />
        </div>

        <div className="grid lg:grid-cols-[200px_1fr] gap-8">
          {/* Question Nav Sidebar */}
          <div className="flex flex-wrap gap-2 lg:content-start">
            {aptitudeQuestions.map((_, i) => (
              <button key={i} onClick={() => setCurrent(i)}
                className={`w-[46%] sm:w-16 lg:w-14 h-12 sm:h-14 rounded-xl text-sm font-bold transition-all flex items-center justify-center ${i === current ? "gradient-primary text-primary-foreground glow-sm" :
                  answers[i] !== null ? "bg-primary/20 text-primary border border-primary/20" : "bg-muted text-muted-foreground hover:bg-muted/80 border border-transparent"
                  }`}
              >
                {i + 1}
              </button>
            ))}
          </div>

          {/* Question Content */}
          <div>
            <AnimatePresence mode="wait">
              <motion.div key={current} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="glass rounded-2xl p-6 sm:p-8 mb-6">
                <p className="text-xs text-primary font-medium mb-3">Question {current + 1} of {aptitudeQuestions.length}</p>
                <p className="text-foreground font-medium text-lg mb-8">{aptitudeQuestions[current].q}</p>
                <div className="space-y-3">
                  {aptitudeQuestions[current].options.map((opt, i) => (
                    <motion.button key={i} whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }} onClick={() => selectAnswer(i)}
                      className={`w-full text-left p-4 rounded-xl border transition-all ${answers[current] === i ?
                        "border-primary bg-primary/10 text-foreground" :
                        "border-border bg-muted/30 text-foreground/80 hover:border-primary/50"
                        }`}
                    >
                      <span className="font-medium text-muted-foreground mr-3">{String.fromCharCode(65 + i)}.</span>
                      {opt}
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Navigation */}
            <div className="flex gap-4">
              <button onClick={() => setCurrent(Math.max(0, current - 1))} disabled={current === 0}
                className="flex-1 py-3 glass rounded-xl text-sm font-medium text-foreground disabled:opacity-30 flex items-center justify-center gap-2">
                <ChevronLeft className="h-4 w-4" /> Previous
              </button>
              {current === aptitudeQuestions.length - 1 ? (
                <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={() => setSubmitted(true)}
                  className="flex-1 py-3 gradient-primary rounded-xl text-sm font-semibold text-primary-foreground glow-sm">
                  Submit
                </motion.button>
              ) : (
                <button onClick={() => setCurrent(Math.min(aptitudeQuestions.length - 1, current + 1))}
                  className="flex-1 py-3 glass rounded-xl text-sm font-medium text-foreground flex items-center justify-center gap-2">
                  Next <ChevronRight className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </main >
    </div >
  );

  // Quiz Display - show when questions are loaded and quiz is active
  if (quizStarted && !submitted && aptitudeQuestions.length > 0) {
    return (
      <div className="min-h-screen bg-background">
        <TopNav />
        <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Timer & Back */}
          <div className="flex justify-between items-center mb-8">
            <button onClick={() => { setQuizStarted(false); setCurrent(0); }}
              className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors">
              <ArrowLeft className="h-4 w-4" /> Back
            </button>
            <div className="flex items-center gap-2 glass px-4 py-2 rounded-lg">
              <Clock className="h-5 w-5 text-primary" />
              <span className={`font-mono font-semibold text-foreground`}>
                {Math.floor(time / 60)}:{String(time % 60).padStart(2, '0')}
              </span>
            </div>
          </div>

          <div className="grid lg:grid-cols-[200px_1fr] gap-8">
            {/* Question Nav Sidebar */}
            <div className="flex flex-wrap gap-2 lg:content-start">
              {aptitudeQuestions.map((_, i) => (
                <button key={i} onClick={() => setCurrent(i)}
                  className={`w-[46%] sm:w-16 lg:w-14 h-12 sm:h-14 rounded-xl text-sm font-bold transition-all flex items-center justify-center ${i === current ? "gradient-primary text-primary-foreground glow-sm" :
                    answers[i] !== null ? "bg-primary/20 text-primary border border-primary/20" : "bg-muted text-muted-foreground hover:bg-muted/80 border border-transparent"
                    }`}
                >
                  {i + 1}
                </button>
              ))}
            </div>

            {/* Question Content */}
            <div>
              <AnimatePresence mode="wait">
                <motion.div key={current} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="glass rounded-2xl p-6 sm:p-8 mb-6">
                  <p className="text-xs text-primary font-medium mb-3">Question {current + 1} of {aptitudeQuestions.length}</p>
                  <p className="text-foreground font-medium text-lg mb-8">{aptitudeQuestions[current].q}</p>
                  <div className="space-y-3">
                    {aptitudeQuestions[current].options.map((opt, i) => (
                      <motion.button key={i} whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }} onClick={() => selectAnswer(i)}
                        className={`w-full text-left p-4 rounded-xl border transition-all ${answers[current] === i ?
                          "border-primary bg-primary/10 text-foreground" :
                          "border-border bg-muted/30 text-foreground/80 hover:border-primary/50"
                          }`}
                      >
                        <span className="font-medium text-muted-foreground mr-3">{String.fromCharCode(65 + i)}.</span>
                        {opt}
                      </motion.button>
                    ))}
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* Navigation */}
              <div className="flex gap-4">
                <button onClick={() => setCurrent(Math.max(0, current - 1))} disabled={current === 0}
                  className="flex-1 py-3 glass rounded-xl text-sm font-medium text-foreground disabled:opacity-30 flex items-center justify-center gap-2">
                  <ChevronLeft className="h-4 w-4" /> Previous
                </button>
                {current === aptitudeQuestions.length - 1 ? (
                  <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={() => setSubmitted(true)}
                    className="flex-1 py-3 gradient-primary rounded-xl text-sm font-semibold text-primary-foreground glow-sm">
                    Submit
                  </motion.button>
                ) : (
                  <button onClick={() => setCurrent(Math.min(aptitudeQuestions.length - 1, current + 1))}
                    className="flex-1 py-3 glass rounded-xl text-sm font-medium text-foreground flex items-center justify-center gap-2">
                    Next <ChevronRight className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return null;
};

export default Aptitude;
