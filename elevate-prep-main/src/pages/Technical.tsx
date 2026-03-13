import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Play, CheckCircle, ArrowLeft, ArrowRight, Loader2, ChevronDown, ChevronUp } from "lucide-react";
import TopNav from "@/components/TopNav";
import { getTechnicalQuestionsByCompany } from "@/lib/questionLoader";
import { executeService, quizService } from "@/services/api";
import { useUserData } from "@/hooks/useUserData";

interface TechnicalQuestion {
  question: string;
  difficulty: string;
  input_format: string;
  output_format: string;
  testcases: Array<{ input: string; output: string }>;
  company?: string;
}

interface ExecutionResult {
  run: {
    stdout: string;
    stderr: string;
    code: number;
  };
}

interface TestCaseResult {
  testcaseIndex: number;
  input: string;
  expected: string;
  actual: string;
  passed: boolean;
}

interface QuestionSubmission {
  result: 1 | 0; // 1 = all tests passed, 0 = any test failed
  timestamp: string;
  language: string;
  code: string;
  testResults?: TestCaseResult[];
}

// Language-specific code templates
const getCodeTemplate = (language: string): string => {
  const templates: Record<string, string> = {
    python: `def solve():
    # Write your solution here
    pass

if __name__ == "__main__":
    solve()`,

    javascript: `function solve() {
    // Write your solution here
}

solve();`,

    cpp: `#include <iostream>
using namespace std;

int main() {
    // Write your solution here
    return 0;
}`,

    java: `public class Main {
    public static void main(String[] args) {
        // Write your solution here
    }
}`,

    c: `#include <stdio.h>

int main() {
    // Write your solution here
    return 0;
}`
  };

  return templates[language] || templates.python;
};

const Technical = () => {
  const navigate = useNavigate();
  const { user, profile } = useUserData();

  const [current, setCurrent] = useState(0);
  const [techQuestions, setTechQuestions] = useState<TechnicalQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCompany, setSelectedCompany] = useState<string>("");
  const [availableCompanies, setAvailableCompanies] = useState<string[]>([]);
  const [quizStarted, setQuizStarted] = useState(false);
  const [language, setLanguage] = useState<string>("python");
  const [executing, setExecuting] = useState(false);
  const [testSubmitted, setTestSubmitted] = useState(false);

  // Store code for each question separately
  const [questionCodes, setQuestionCodes] = useState<Record<number, string>>({});
  const [testResults, setTestResults] = useState<TestCaseResult[]>([]);
  const [showTestResults, setShowTestResults] = useState(false);
  const [submittedQuestions, setSubmittedQuestions] = useState<Record<number, QuestionSubmission>>({});
  const [questionLanguages, setQuestionLanguages] = useState<Record<number, string>>({});

  // Load available companies on mount
  useEffect(() => {
    const loadCompanies = async () => {
      try {
        const response = await fetch('/datasets/technical_questions.json');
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
        const questions = await getTechnicalQuestionsByCompany(selectedCompany);
        setTechQuestions(questions);

        // Initialize code and language for all questions
        const initialCodes: Record<number, string> = {};
        const initialLanguages: Record<number, string> = {};
        questions.forEach((_, idx) => {
          initialCodes[idx] = getCodeTemplate("python");
          initialLanguages[idx] = "python";
        });
        setQuestionCodes(initialCodes);
        setQuestionLanguages(initialLanguages);

        // Always start fresh — no restored submissions
        setSubmittedQuestions({});
      } catch (error) {
        console.error('Error loading questions:', error);
      } finally {
        setLoading(false);
      }
    };
    loadQuestions();
  }, [quizStarted, selectedCompany]);

  const currentQuestion = techQuestions[current];
  const currentCode = questionCodes[current] || getCodeTemplate(language);
  const isCurrentQuestionSubmitted = submittedQuestions[current] !== undefined;
  const currentQuestionLanguage = questionLanguages[current] || language;

  // Handle language change - update code for current question
  const handleLanguageChange = (newLanguage: string) => {
    setLanguage(newLanguage);
    setQuestionLanguages(prev => ({
      ...prev,
      [current]: newLanguage
    }));
    const newTemplate = getCodeTemplate(newLanguage);
    setQuestionCodes(prev => ({
      ...prev,
      [current]: newTemplate
    }));
    setTestResults([]);
    setShowTestResults(false);
  };

  // Handle code change
  const handleCodeChange = (newCode: string) => {
    setQuestionCodes(prev => ({
      ...prev,
      [current]: newCode
    }));
  };

  // Execute code against test cases via backend API
  const executeCode = async () => {
    const currentCode = questionCodes[current] || getCodeTemplate(language);
    const currentQuestionLanguage = questionLanguages[current] || language;

    if (!currentCode.trim()) {
      alert('Please write some code first!');
      return;
    }

    setExecuting(true);
    try {
      // Build test cases array
      const testCasesData = currentQuestion.testcases.map(tc => ({
        input: tc.input || '',
        expectedOutput: tc.output.trim()
      }));

      console.log(`Executing ${currentQuestionLanguage} code with ${testCasesData.length} test case(s)...`);

      // Call backend through service
      const apiResponse = await executeService.executeCode(
        currentQuestionLanguage,
        currentCode,
        testCasesData
      );

      console.log('Execution response:', apiResponse);

      if (!apiResponse.success) {
        alert(`❌ Execution failed: ${apiResponse.error}`);
        setExecuting(false);
        return;
      }

      // Format results for display
      const results: TestCaseResult[] = apiResponse.results.map((result: any) => ({
        testcaseIndex: result.testCaseNumber,
        input: result.input,
        expected: result.expectedOutput,
        actual: result.actualOutput || (result.error ? `Error: ${result.error}` : 'No output'),
        passed: result.passed
      }));

      setTestResults(results);
      setShowTestResults(true);

      console.log(`✅ Complete: ${apiResponse.totalPassed}/${apiResponse.totalTests} tests passed`);
    } catch (error) {
      console.error('Code execution error:', error);
      alert(`❌ Error: ${error instanceof Error ? error.message : 'Code execution failed'}`);
    } finally {
      setExecuting(false);
    }
  };

  const getFileExtension = (lang: string) => {
    const extensions: Record<string, string> = {
      'python': 'py',
      'javascript': 'js',
      'cpp': 'cpp',
      'java': 'java',
      'c': 'c'
    };
    return extensions[lang] || 'py';
  };

  const handleSubmitQuestion = async () => {
    if (isCurrentQuestionSubmitted) {
      alert('❌ You have already submitted an answer for this question. No second chances are allowed.');
      return;
    }

    // Check if test cases have been run
    if (testResults.length === 0) {
      alert('⚠️ Please run the code and check test cases before submitting!');
      return;
    }

    // Check if all test cases passed
    const allPassed = testResults.every(r => r.passed);
    const result: 1 | 0 = allPassed ? 1 : 0;

    // Record submission
    const newSubmission: QuestionSubmission = {
      result: result,
      timestamp: new Date().toISOString(),
      language: currentQuestionLanguage,
      code: currentCode,
      testResults: testResults
    };

    // Update submitted questions
    const updatedSubmissions = {
      ...submittedQuestions,
      [current]: newSubmission
    };
    setSubmittedQuestions(updatedSubmissions);

    // Save to localStorage
    localStorage.setItem(`technicalSubmissions_${selectedCompany}`, JSON.stringify(updatedSubmissions));

    // Save to quiz results
    try {
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      const userId = user.id || user.email;

      const savedResults = JSON.parse(localStorage.getItem("quizResults") || "[]");
      const questionResult = {
        id: Date.now(),
        userId: userId,
        quizType: "technical",
        company: selectedCompany,
        questionIndex: current,
        questionTitle: currentQuestion.question,
        result: result,
        language: currentQuestionLanguage,
        timestamp: new Date().toISOString(),
        testsPassed: testResults.filter(r => r.passed).length,
        testsTotal: testResults.length
      };

      savedResults.push(questionResult);
      localStorage.setItem("quizResults", JSON.stringify(savedResults));

      console.log('✅ Question submitted successfully:', questionResult);
      alert(allPassed ? '✅ Perfect! All test cases passed. Score: 1 recorded.' : '⚠️ Some test cases failed. Score: 0 recorded. No second chances.');
    } catch (error) {
      console.error("Error saving quiz result:", error);
      alert('⚠️ Submission recorded locally but failed to save to database.');
    }
  };

  const saveTechnicalTestResult = async () => {
    try {
      if (!user || (!user.id && !user.email)) {
        alert('Error: User not logged in. Please sign in first.');
        return;
      }

      const totalPassed = Object.values(submittedQuestions).filter(sub => sub.result === 1).length;

      console.log('Syncing technical result to database...');
      const result = await quizService.saveResult(user.id, "technical", totalPassed, techQuestions.length);
      
      if (result.error) {
        throw new Error(result.error);
      }
      
      console.log('✅ Synced to database successfully', result);

      // Force the global hook to fetch the newly earned stats
      window.dispatchEvent(new Event('userDataUpdated'));

      if (result.stats) {
        alert(`✅ Test saved!\nCredits earned: ${result.stats.creditsEarned} | Streak: ${result.stats.currentStreak} day(s)\n\nYou can try again or go home.`);
      } else {
        alert('✅ Test result saved!');
      }

      // Reset quiz so user can take another test immediately
      setTestSubmitted(false);
      setQuizStarted(false);
      setCurrent(0);
      setSubmittedQuestions({});
      setTechQuestions([]);
      setQuestionCodes({});
    } catch (error: any) {
      console.error("Error saving quiz result:", error);
      alert('⚠️ Result failed to sync with server. Error: ' + error.message);
    }
  };


  if (loading && quizStarted) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <TopNav />
        <motion.div animate={{ opacity: [0.5, 1, 0.5] }} transition={{ duration: 1.5, repeat: Infinity }} className="text-center">
          <div className="text-4xl mb-4">💻</div>
          <p className="text-foreground text-lg">Loading technical questions for {selectedCompany}...</p>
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
            <h1 className="text-4xl font-display font-bold text-foreground mb-2">Technical Challenge</h1>
            <p className="text-muted-foreground mb-10">Select a company and solve coding problems</p>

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

              {/* Challenge Info */}
              <div className="grid sm:grid-cols-3 gap-4 p-4 bg-background/50 rounded-xl border border-border/20">
                <div className="text-center">
                  <div className="text-2xl font-bold gradient-text">3</div>
                  <div className="text-xs text-muted-foreground mt-1">Coding Problems</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold gradient-text">Multiple</div>
                  <div className="text-xs text-muted-foreground mt-1">Languages</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold gradient-text">High</div>
                  <div className="text-xs text-muted-foreground mt-1">Difficulty</div>
                </div>
              </div>

              {/* Start Button */}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setQuizStarted(true)}
                className="w-full py-4 gradient-primary text-primary-foreground font-semibold rounded-xl text-lg glow hover:shadow-lg transition-all"
              >
                Start Challenge
              </motion.button>

              {/* Tips */}
              <div className="space-y-3 p-4 bg-info/5 border border-info/20 rounded-xl">
                <p className="text-sm font-semibold text-foreground">📌 Tips:</p>
                <ul className="text-sm text-muted-foreground space-y-2">
                  <li>• Solve 3 coding problems</li>
                  <li>• Support for Python, JavaScript, C++, Java, C</li>
                  <li>• Run tests before submitting</li>
                  <li>• Review failed test cases</li>
                </ul>
              </div>
            </div>
          </motion.div>
        </main>
      </div>
    );
  }

  if (techQuestions.length === 0) {
    return (
      <div className="min-h-screen bg-background">
        <TopNav />
        <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center">
          <div className="glass-strong rounded-2xl p-12">
            <div className="text-6xl mb-4">⚠️</div>
            <h2 className="text-2xl font-bold text-foreground mb-4">No Questions Available</h2>
            <p className="text-muted-foreground mb-6">Technical questions are not available for this company yet.</p>
            <button onClick={() => { setQuizStarted(false); setCurrent(0); }} className="px-6 py-3 gradient-primary rounded-xl font-semibold text-primary-foreground">
              Back to Company Selection
            </button>
          </div>
        </main>
      </div>
    );
  }

  const failedQuestions = Object.entries(submittedQuestions)
    .filter(([_, submission]) => submission.result === 0)
    .map(([idx]) => ({ index: parseInt(idx), question: techQuestions[parseInt(idx)] }));

  // Show test results page if submitted
  if (testSubmitted) {
    const totalPassed = Object.values(submittedQuestions).filter(sub => sub.result === 1).length;
    const totalQuestions = Object.keys(submittedQuestions).length;

    return (
      <div className="min-h-screen bg-background flex flex-col">
        <TopNav />

        <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex-1">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8"
          >
            {/* Score Card */}
            <div className="glass-strong rounded-2xl p-12 text-center space-y-6">
              <div className="text-6xl">
                {totalPassed === totalQuestions ? '🎉' : totalPassed >= 15 ? '🚀' : totalPassed >= 10 ? '💪' : '📚'}
              </div>

              <div>
                <div className="text-5xl font-bold gradient-text mb-2">
                  {totalPassed}/{totalQuestions}
                </div>
                <p className="text-lg text-muted-foreground">
                  {totalPassed === totalQuestions
                    ? 'Perfect Score! You have mastered this assessment!'
                    : totalPassed >= 15
                      ? 'Excellent performance! Keep it up!'
                      : totalPassed >= 10
                        ? 'Good effort! Practice more to improve.'
                        : 'Keep practicing to improve your score.'}
                </p>
              </div>

              <div className="text-sm text-muted-foreground">
                Passed: <span className="text-success font-semibold">{totalPassed}</span> | Failed: <span className="text-destructive font-semibold">{failedQuestions.length}</span>
              </div>
            </div>

            {/* Failed Questions Analysis */}
            {failedQuestions.length > 0 && (
              <div className="glass-strong rounded-2xl p-8 space-y-6">
                <h2 className="text-2xl font-bold text-foreground">📋 Improve these areas:</h2>

                <div className="space-y-6">
                  {failedQuestions.map(({ index, question }) => {
                    const submission = submittedQuestions[index];
                    return (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="border border-destructive/30 rounded-xl p-6 bg-destructive/5 space-y-4"
                      >
                        <div className="flex items-center justify-between">
                          <h3 className="text-lg font-bold text-foreground">
                            Q{index + 1}: {question.question}
                          </h3>
                          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-destructive/20 text-destructive">
                            Not Passed
                          </span>
                        </div>

                        {submission?.testResults && submission.testResults.length > 0 && (
                          <div className="space-y-4">
                            {submission.testResults.map((result: any, tcIdx: number) => (
                              <div key={tcIdx} className="bg-background/50 p-4 rounded-lg space-y-3">
                                <div className="flex items-center justify-between">
                                  <span className="text-sm font-semibold text-foreground">Test Case {result.testcaseIndex}</span>
                                  <span className="px-2 py-1 rounded text-xs font-bold bg-destructive/20 text-destructive">
                                    {result.passed ? '✓ PASS' : '✗ FAIL'}
                                  </span>
                                </div>

                                {!result.passed && (
                                  <div className="space-y-2 text-xs">
                                    <div>
                                      <span className="text-muted-foreground font-semibold">Input:</span>
                                      <p className="text-foreground font-mono bg-muted/20 p-2 rounded mt-1 whitespace-pre-wrap">{result.input}</p>
                                    </div>
                                    <div>
                                      <span className="text-muted-foreground font-semibold">Expected:</span>
                                      <p className="text-success font-mono bg-muted/20 p-2 rounded mt-1 whitespace-pre-wrap">{result.expected}</p>
                                    </div>
                                    <div>
                                      <span className="text-muted-foreground font-semibold">Actual:</span>
                                      <p className="text-destructive font-mono bg-muted/20 p-2 rounded mt-1 whitespace-pre-wrap">{result.actual || 'No output'}</p>
                                    </div>
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-4 justify-center pt-4 flex-wrap">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={saveTechnicalTestResult}
                className="px-8 py-3 gradient-primary rounded-xl font-semibold text-primary-foreground"
              >
                Save Result
              </motion.button>


              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => navigate("/home")}
                className="px-8 py-3 glass rounded-xl font-semibold text-foreground hover:bg-muted/50 transition-colors"
              >
                Back to Home
              </motion.button>
            </div>
          </motion.div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <TopNav />

      {/* Header */}
      <div className="border-b border-border px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => { setQuizStarted(false); setCurrent(0); }} className="p-2 glass rounded-xl hover:bg-muted/50 transition-colors" title="Back to company selection">
            <ArrowLeft className="h-5 w-5 text-foreground" />
          </button>
          <div>
            <h2 className="font-display font-semibold text-lg text-foreground">Technical Challenge</h2>
            <p className="text-xs text-muted-foreground">{selectedCompany}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {/* Show Run and Submit for questions that are not at 3-question boundaries */}
          {(current + 1) % 3 !== 0 && current !== techQuestions.length - 1 && (
            <>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={executeCode}
                disabled={executing}
                className="flex items-center gap-2 px-4 py-2 bg-blue-500/20 text-blue-400 rounded-lg font-semibold hover:bg-blue-500/30 disabled:opacity-50 transition-colors"
              >
                {executing ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Running...
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4" />
                    Run
                  </>
                )}
              </motion.button>
            </>
          )}

          {/* Show Submit button after every 3 questions (Q3, Q6, Q9, Q12, Q15, Q18) and for other questions */}
          {(current + 1) % 3 !== 0 && current !== techQuestions.length - 1 && (
            <motion.button
              whileHover={isCurrentQuestionSubmitted ? {} : { scale: 1.02 }}
              whileTap={isCurrentQuestionSubmitted ? {} : { scale: 0.98 }}
              onClick={handleSubmitQuestion}
              disabled={isCurrentQuestionSubmitted}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold transition-colors ${isCurrentQuestionSubmitted
                ? 'bg-success/20 text-success cursor-not-allowed opacity-75'
                : 'gradient-primary text-primary-foreground hover:opacity-90'
                }`}
            >
              <CheckCircle className="h-4 w-4" />
              {isCurrentQuestionSubmitted ? '✓ Submitted' : 'Submit'}
            </motion.button>
          )}

          {/* Show Submit button after every 3 questions (Q3, Q6, Q9, Q12, Q15, Q18) */}
          {(current + 1) % 3 === 0 && current !== techQuestions.length - 1 && (
            <>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={executeCode}
                disabled={executing}
                className="flex items-center gap-2 px-4 py-2 bg-blue-500/20 text-blue-400 rounded-lg font-semibold hover:bg-blue-500/30 disabled:opacity-50 transition-colors"
              >
                {executing ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Running...
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4" />
                    Run
                  </>
                )}
              </motion.button>

              <motion.button
                whileHover={isCurrentQuestionSubmitted ? {} : { scale: 1.02 }}
                whileTap={isCurrentQuestionSubmitted ? {} : { scale: 0.98 }}
                onClick={handleSubmitQuestion}
                disabled={isCurrentQuestionSubmitted}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold transition-colors ${isCurrentQuestionSubmitted
                  ? 'bg-success/20 text-success cursor-not-allowed opacity-75'
                  : 'gradient-primary text-primary-foreground hover:opacity-90'
                  }`}
              >
                <CheckCircle className="h-4 w-4" />
                {isCurrentQuestionSubmitted ? '✓ Submitted' : `Submit Group ${Math.ceil((current + 1) / 3)}`}
              </motion.button>
            </>
          )}

          {/* Show Submit Test button for last question (Q20) */}
          {current === techQuestions.length - 1 && (
            <>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={executeCode}
                disabled={executing}
                className="flex items-center gap-2 px-4 py-2 bg-blue-500/20 text-blue-400 rounded-lg font-semibold hover:bg-blue-500/30 disabled:opacity-50 transition-colors"
              >
                {executing ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Running...
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4" />
                    Run
                  </>
                )}
              </motion.button>

              <motion.button
                whileHover={isCurrentQuestionSubmitted ? {} : { scale: 1.02 }}
                whileTap={isCurrentQuestionSubmitted ? {} : { scale: 0.98 }}
                onClick={handleSubmitQuestion}
                disabled={isCurrentQuestionSubmitted}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold transition-colors ${isCurrentQuestionSubmitted
                  ? 'bg-success/20 text-success cursor-not-allowed opacity-75'
                  : 'gradient-primary text-primary-foreground hover:opacity-90'
                  }`}
              >
                <CheckCircle className="h-4 w-4" />
                {isCurrentQuestionSubmitted ? '✓ Submitted' : 'Submit'}
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  if (Object.keys(submittedQuestions).length === techQuestions.length) {
                    setTestSubmitted(true);
                  } else {
                    alert('⚠️ Please submit all questions before completing the test.');
                  }
                }}
                className="flex items-center gap-2 px-6 py-2 bg-yellow-500/20 text-yellow-400 rounded-lg font-semibold hover:bg-yellow-500/30 transition-colors"
              >
                <CheckCircle className="h-4 w-4" />
                Submit Test
              </motion.button>
            </>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left: Code Editor */}
        <div className="flex-1 flex flex-col border-r border-border">
          {/* Language Selector */}
          <div className="px-6 py-4 border-b border-border flex items-center gap-4">
            <label className="text-sm text-muted-foreground font-semibold">Language:</label>
            <select
              value={currentQuestionLanguage}
              onChange={(e) => handleLanguageChange(e.target.value)}
              disabled={isCurrentQuestionSubmitted}
              className={`rounded-lg px-3 py-2 text-sm border outline-none ${isCurrentQuestionSubmitted
                ? 'bg-muted/30 text-muted-foreground border-muted cursor-not-allowed opacity-60'
                : 'bg-muted/50 text-foreground border-border focus:border-primary'
                }`}
            >
              <option value="python">Python</option>
              <option value="javascript">JavaScript</option>
              <option value="cpp">C++</option>
              <option value="java">Java</option>
              <option value="c">C</option>
            </select>
          </div>

          {/* Code Editor */}
          <textarea
            value={currentCode}
            onChange={(e) => !isCurrentQuestionSubmitted && handleCodeChange(e.target.value)}
            className={`flex-1 p-6 font-mono text-sm resize-none outline-none border-none ${isCurrentQuestionSubmitted
              ? 'bg-muted/20 text-muted-foreground cursor-not-allowed'
              : 'bg-muted/30 text-foreground'
              }`}
            placeholder={isCurrentQuestionSubmitted ? "This submission is locked" : "Write your code here..."}
            spellCheck="false"
            readOnly={isCurrentQuestionSubmitted}
          />
        </div>

        {/* Right: Problem Statement */}
        <div className="w-96 flex flex-col border-l border-border overflow-hidden">
          {/* Question Tabs */}
          <div className="flex gap-1 px-4 py-3 border-b border-border overflow-x-auto bg-muted/20">
            {techQuestions.map((q, idx) => {
              const isSubmitted = submittedQuestions[idx] !== undefined;
              return (
                <motion.button
                  key={idx}
                  onClick={() => setCurrent(idx)}
                  className={`flex-shrink-0 px-4 py-2 rounded-lg text-sm font-semibold transition-colors relative ${idx === current
                    ? 'gradient-primary text-primary-foreground'
                    : isSubmitted
                      ? 'bg-success/20 text-success hover:bg-success/30'
                      : 'bg-muted text-muted-foreground hover:bg-muted/80'
                    }`}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  Q{idx + 1}
                  {isSubmitted && <span className="ml-1">✓</span>}
                </motion.button>
              );
            })}
          </div>

          {/* Problem Details */}
          <div className="flex-1 overflow-y-auto px-4 py-6 space-y-6">
            {currentQuestion && (
              <>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-bold text-foreground">{currentQuestion.question}</h3>
                    <span className={`px-2 py-1 rounded text-xs font-semibold ${currentQuestion.difficulty === 'Easy' ? 'bg-success/20 text-success' :
                      currentQuestion.difficulty === 'Medium' ? 'bg-yellow-500/20 text-yellow-500' :
                        'bg-destructive/20 text-destructive'
                      }`}>
                      {currentQuestion.difficulty}
                    </span>
                  </div>
                </div>

                <div>
                  <p className="text-xs text-muted-foreground font-semibold mb-2">INPUT FORMAT</p>
                  <p className="text-xs text-foreground bg-muted/50 p-3 rounded">{currentQuestion.input_format}</p>
                </div>

                <div>
                  <p className="text-xs text-muted-foreground font-semibold mb-2">OUTPUT FORMAT</p>
                  <p className="text-xs text-foreground bg-muted/50 p-3 rounded">{currentQuestion.output_format}</p>
                </div>

                <div>
                  <p className="text-xs text-muted-foreground font-semibold mb-2">EXAMPLES</p>
                  <div className="space-y-3">
                    {currentQuestion.testcases.map((tc, idx) => (
                      <div key={idx} className="bg-muted/50 p-3 rounded text-xs space-y-2">
                        <div>
                          <span className="text-muted-foreground font-semibold">Input:</span>
                          <p className="text-foreground font-mono mt-1 whitespace-pre-wrap">{tc.input}</p>
                        </div>
                        <div>
                          <span className="text-muted-foreground font-semibold">Output:</span>
                          <p className="text-success font-mono mt-1 whitespace-pre-wrap">{tc.output}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Test Results Panel */}
      {showTestResults && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          className="border-t border-border bg-muted/20"
        >
          <div
            className="px-6 py-4 flex items-center justify-between cursor-pointer hover:bg-muted/30 transition-colors"
            onClick={() => setShowTestResults(!showTestResults)}
          >
            <div className="flex items-center gap-3">
              <h3 className="font-semibold text-foreground">Test Cases</h3>
              <span className="text-xs px-2 py-1 rounded bg-muted text-muted-foreground">
                {testResults.filter(r => r.passed).length}/{testResults.length} passed
              </span>
            </div>
            {showTestResults ? (
              <ChevronUp className="h-5 w-5 text-muted-foreground" />
            ) : (
              <ChevronDown className="h-5 w-5 text-muted-foreground" />
            )}
          </div>

          {showTestResults && (
            <div className="max-h-64 overflow-y-auto px-6 pb-4 space-y-3">
              {testResults.map((result) => (
                <motion.div
                  key={result.testcaseIndex}
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`border rounded-lg p-4 ${result.passed
                    ? 'border-success/30 bg-success/5'
                    : 'border-destructive/30 bg-destructive/5'
                    }`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-semibold text-foreground">Test Case {result.testcaseIndex}</span>
                    <span className={`px-2 py-1 rounded text-xs font-bold ${result.passed
                      ? 'bg-success/20 text-success'
                      : 'bg-destructive/20 text-destructive'
                      }`}>
                      {result.passed ? '✓ PASS' : '✗ FAIL'}
                    </span>
                  </div>

                  <div className="space-y-2 text-xs">
                    <div>
                      <span className="text-muted-foreground font-semibold">Input:</span>
                      <p className="text-foreground font-mono bg-background/50 p-2 rounded mt-1 whitespace-pre-wrap">{result.input}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground font-semibold">Expected:</span>
                      <p className="text-success font-mono bg-background/50 p-2 rounded mt-1 whitespace-pre-wrap">{result.expected}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground font-semibold">Actual:</span>
                      <p className={`font-mono bg-background/50 p-2 rounded mt-1 whitespace-pre-wrap ${result.passed ? 'text-success' : 'text-destructive'
                        }`}>
                        {result.actual}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      )}

      {/* Navigation Buttons */}
      <div className="border-t border-border px-6 py-4 flex items-center justify-between bg-muted/5">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => current > 0 && setCurrent(current - 1)}
          disabled={current === 0}
          className="flex items-center gap-2 px-4 py-2 glass rounded-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed hover:bg-muted/50 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Previous
        </motion.button>

        <div className="text-sm text-muted-foreground">
          Question <span className="font-bold text-foreground">{current + 1}</span> of <span className="font-bold text-foreground">{techQuestions.length}</span>
        </div>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => current < techQuestions.length - 1 && setCurrent(current + 1)}
          disabled={current === techQuestions.length - 1}
          className="flex items-center gap-2 px-4 py-2 glass rounded-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed hover:bg-muted/50 transition-colors"
        >
          Next
          <ArrowRight className="h-4 w-4" />
        </motion.button>
      </div>
    </div>
  );
};

export default Technical;
