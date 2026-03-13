import { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { Send, ArrowLeft, Mic, Volume2, VolumeX } from "lucide-react";
import { useNavigate } from "react-router-dom";
import TopNav from "@/components/TopNav";

interface Message {
  role: "user" | "ai" | "assistant";
  text?: string;
  content?: string;
  speaker?: string;
}

const GDInterview = () => {
  const navigate = useNavigate();
  const [mode, setMode] = useState<null | 'hr' | 'gd'>(null);

  const [messages, setMessages] = useState<Message[]>([
    { role: "ai", text: "Hello! I am your AI HR interview coach. To get started, please tell me your target company/role, your key skills, and your years of experience." },
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [isListening, setIsListening] = useState(false);

  const [timeLeft, setTimeLeft] = useState(600); // 10 minutes in seconds
  const [interviewState, setInterviewState] = useState<'interviewing' | 'reviewing' | 'completed'>('interviewing');
  const [isMuted, setIsMuted] = useState(false);

  // GD state
  const [gdTopic, setGdTopic] = useState<string | null>(null);
  const [gdMessages, setGdMessages] = useState<Message[]>([]);
  const [gdIsTyping, setGdIsTyping] = useState(false);
  const [gdInput, setGdInput] = useState('');
  const [gdCompleted, setGdCompleted] = useState(false);
  const [gdTimeLeft, setGdTimeLeft] = useState(600); // 10 minutes
  const [gdFeedbackGiven, setGdFeedbackGiven] = useState(false);
  const gdUsername = (() => {
    try { return JSON.parse(localStorage.getItem('user') || '{}').username || 'Participant'; }
    catch { return 'Participant'; }
  })();

  const GD_TOPICS = [
    'Is Artificial Intelligence a threat to employment?',
    'Social media does more harm than good.',
    'Remote work is the future of employment.',
    'Is the education system preparing students for the real world?',
    'Climate change: individual vs corporate responsibility.',
    'Should college education be free for everyone?',
  ];

  const chatEndRef = useRef<HTMLDivElement>(null);
  const avatarRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);
  const isMountedRef = useRef(true);
  const gdSendRef = useRef<(text: string) => void>(() => {});
  const gdAutoTriggerRef = useRef<((triggerText: string) => void) | null>(null);
  const lastGdUserMsgRef = useRef<number>(Date.now());

  // Cleanup on component unmount - STOP ALL SPEECH AND TIMERS
  useEffect(() => {
    return () => {
      isMountedRef.current = false;
      
      // Stop the AI voice immediately
      if ((window as any).responsiveVoice) {
        (window as any).responsiveVoice.cancel();
      }
      
      // Remove talking animation
      if (avatarRef.current) {
        avatarRef.current.classList.remove("talking");
      }
      
      // Stop listening
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  // Timer Logic
  useEffect(() => {
    if (interviewState !== 'interviewing') return;

    if (timeLeft <= 0) {
      // Time is up, transition to review phase
      setInterviewState('reviewing');
      handleSendMessage("The 10-minute interview time is up. Please provide a detailed review and constructive feedback on my performance based on our conversation so far. Conclude the interview.", true);
      return;
    }

    const timerId = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);

    return () => clearInterval(timerId);
  }, [timeLeft, interviewState]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // GD Timer: 10 minutes, 1-min auto-feedback, end at 0
  useEffect(() => {
    if (!gdTopic || gdCompleted) return;
    if (gdTimeLeft <= 0) {
      setGdCompleted(true);
      gdAutoTriggerRef.current?.(`[TIME UP: 10 minutes ended. Provide the complete GD Score Card for ${gdUsername}. Score their Communication, Content Quality, and Confidence out of 10.]`);
      return;
    }
    if (gdTimeLeft === 540 && !gdFeedbackGiven) {
      setGdFeedbackGiven(true);
      gdAutoTriggerRef.current?.(`[1 MINUTE CHECKPOINT: As Moderator, address ${gdUsername} by name. Give them 2-sentence feedback on their participation style. Note if they need to elaborate more or stay on topic. Then resume the GD.]`);
    }
    const id = setInterval(() => setGdTimeLeft(prev => prev - 1), 1000);
    return () => clearInterval(id);
  }, [gdTimeLeft, gdTopic, gdCompleted, gdFeedbackGiven]);

  // Auto-continue: if user hasn't typed for 20s, AI participants keep debating
  // After 60s, moderator specifically calls on the user
  const gdIdleCountRef = useRef(0);
  useEffect(() => {
    if (!gdTopic || gdCompleted || gdIsTyping) return;
    const idleCheck = setInterval(() => {
      const elapsed = Date.now() - lastGdUserMsgRef.current;
      if (elapsed >= 60000 && gdIdleCountRef.current < 5) {
        lastGdUserMsgRef.current = Date.now();
        gdIdleCountRef.current++;
        gdAutoTriggerRef.current?.(`[IDLE USER: ${gdUsername} has been silent for a while. As the Moderator, directly address ${gdUsername} by name and invite them to share their thoughts with a specific question.]`);
      } else if (elapsed >= 20000 && gdIdleCountRef.current < 5) {
        lastGdUserMsgRef.current = Date.now();
        gdIdleCountRef.current++;
        gdAutoTriggerRef.current?.(`[CONTINUE: ${gdUsername} hasn't spoken yet. Do NOT wait for them. Have one or two AI participants (Priya, Rahul, or Meera) continue debating the topic among themselves. They should build on previous points, disagree with each other, or introduce a new angle. Do NOT address ${gdUsername} directly — just keep the discussion going naturally.]`);
      }
    }, 10000);
    return () => clearInterval(idleCheck);
  }, [gdTopic, gdCompleted, gdIsTyping]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [gdMessages, gdIsTyping]);

  /* 🔊 AI SPEAKS (HR mode) */
  const speakAI = (text: string) => {
    if (!isMountedRef.current || isMuted) return;
    if (avatarRef.current) avatarRef.current.classList.add("talking");
    if ((window as any).responsiveVoice) {
      (window as any).responsiveVoice.speak(text, "UK English Female", {
        rate: 1.5,
        onend: () => {
          if (isMountedRef.current && avatarRef.current) avatarRef.current.classList.remove("talking");
        }
      });
    }
  };

  /* 🔊 Voice config per GD participant */
  const getVoiceConfig = (speaker: string) => {
    switch (speaker) {
      case 'Priya': return { voice: 'UK English Female', pitch: 1.15, rate: 1.3 };
      case 'Rahul': return { voice: 'UK English Male', pitch: 0.85, rate: 1.5 };
      case 'Meera': return { voice: 'US English Female', pitch: 1.2, rate: 1.4 };
      default:      return { voice: 'US English Female', pitch: 1.0, rate: 1.2 }; // Moderator
    }
  };

  /* Split a multi-participant AI response into separate parts */
  const splitGdResponse = (text: string): { speaker: string; text: string }[] => {
    const parts: { speaker: string; text: string }[] = [];
    const lines = text.split('\n');
    let currentSpeaker = 'Moderator';
    let currentText = '';

    for (const line of lines) {
      // Filter out meta-commentary like "(Priya is chosen to respond)"
      if (/^\s*\(.*\)\s*$/.test(line)) continue;
      const match = line.match(/^(Priya|Rahul|Meera|Moderator)\s*:\s*(.*)/i);
      if (match) {
        if (currentText.trim()) {
          parts.push({ speaker: currentSpeaker, text: currentText.trim() });
        }
        currentSpeaker = match[1].charAt(0).toUpperCase() + match[1].slice(1).toLowerCase();
        currentText = match[2];
      } else {
        currentText += (currentText ? '\n' : '') + line;
      }
    }
    if (currentText.trim()) {
      parts.push({ speaker: currentSpeaker, text: currentText.trim() });
    }
    return parts.length > 0 ? parts : [{ speaker: 'Moderator', text: text.trim() }];
  };

  /* Display split messages one by one and speak each sequentially */
  const displayAndSpeakSequential = async (parts: { speaker: string; text: string }[]) => {
    for (const part of parts) {
      if (!isMountedRef.current) return;
      setGdMessages(prev => [...prev, { role: 'ai', text: part.text, speaker: part.speaker }]);

      // Short delay between messages for visual effect
      await new Promise<void>(resolve => {
        if (isMuted || !(window as any).responsiveVoice) {
          setTimeout(resolve, 400);
          return;
        }
        const { voice, pitch, rate } = getVoiceConfig(part.speaker);
        // 8 second max timeout — if voice doesn't finish, move on
        const timeout = setTimeout(() => { resolve(); }, 8000);
        try {
          (window as any).responsiveVoice.speak(part.text, voice, {
            rate, pitch,
            onend: () => { clearTimeout(timeout); resolve(); },
            onerror: () => { clearTimeout(timeout); resolve(); }
          });
        } catch {
          clearTimeout(timeout);
          resolve();
        }
      });
    }
  };

  useEffect(() => {
    // Initialize voice/recognition for both HR and GD modes
    if (mode === null) return;

    // Only speak HR greeting when entering HR mode
    if (mode === 'hr' && !isMuted && messages.length > 0 && messages[0].role === 'ai') {
      speakAI(messages[0].text || "");
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.lang = "en-US";
      recognition.continuous = false;

      recognition.onstart = () => setIsListening(true);
      recognition.onend = () => setIsListening(false);

      recognition.onresult = (event: any) => {
        const userText = event.results[0][0].transcript;
        if (mode === 'gd') {
          gdSendRef.current(userText); // Route to GD handler
        } else {
          handleSendMessage(userText); // Route to HR handler
        }
      };

      recognitionRef.current = recognition;
    }
  }, [mode]);

  const startListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.start();
    }
  };

  // Handle navigation - stop speech first
  const handleNavigateHome = () => {
    isMountedRef.current = false;
    if ((window as any).responsiveVoice) (window as any).responsiveVoice.cancel();
    if (avatarRef.current) avatarRef.current.classList.remove("talking");
    if (recognitionRef.current) recognitionRef.current.stop();
    // Reset HR state for a fresh session next time
    setMessages([
      { role: "ai", text: "Hello! I am your AI HR interview coach. To get started, please tell me your target company/role, your key skills, and your years of experience." },
    ]);
    setInput("");
    setTimeLeft(600);
    setInterviewState('interviewing');
    setMode(null); // Go back to mode selection
    setTimeout(() => { isMountedRef.current = true; }, 0);
  };

  const handleSendMessage = async (textToSend: string, isSystemAutoMsg: boolean = false) => {
    // Don't process if component is unmounted or user left the page
    if (!isMountedRef.current) return;
    if (!textToSend.trim() || isTyping || (interviewState !== 'interviewing' && !isSystemAutoMsg)) return;

    if (!isSystemAutoMsg) {
      setInput("");
      setMessages(prev => [...prev, { role: "user", text: textToSend }]);
    }

    setIsTyping(true);

    try {
      const apiUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

      // Format messages for Sarvam API (OpenAI compatible)
      const apiMessages = messages.map(m => ({
        role: m.role === 'ai' ? 'assistant' : 'user',
        content: m.text || m.content || ""
      }));

      const systemPrompt = {
        role: "system",
        content: `You are an expert, highly realistic human HR recruiter conducting a fast-paced, very casual phone-style interview. 
The interview has a strict 10-minute time limit.
The user has been asked to provide their Target Company/Role, Key Skills, and Years of Experience in their first response.

1. First, wait for the user to provide this context.
2. If they miss any of those 3 details, naturally ask for them. Start with something casual like "Hey, just before we start..."
3. Once you have all 3 details, YOUR VERY FIRST INTERVIEW QUESTION MUST ALWAYS BE asking them to introduce themselves casually. (e.g. "Alright, thanks for that! So, to kick things off, tell me a little bit about yourself.")
4. After they introduce themselves, proceed with the rest of the HR interview.
5. YOU MUST ONLY ASK QUESTIONS FROM THE FOLLOWING LIST. Pick questions based on the flow of conversation, you do not need to ask all of them, but DO NOT make up new questions outside of this list:

[Basic HR Questions]
- Tell me about yourself.
- Why should we hire you?
- What are your strengths?
- What are your weaknesses?
- Where do you see yourself in 5 years?
- Can you describe yourself in one word?
[Company & Role–Related]
- Why do you want to work for our company?
- What do you know about our organization?
- Why did you apply for this role?
- What do you expect from this job?
- Why should we not hire you?
[Behavioural Questions]
- Tell me about a challenge you faced and how you handled it.
- Describe a time you failed. What did you learn?
- How do you handle stress and pressure?
- Have you ever had a conflict with a teammate? How did you resolve it?
- Give an example of when you showed leadership.
[Teamwork & Communication]
- Do you prefer working alone or in a team?
- How do you handle criticism?
- How do you communicate with difficult people?
- Describe your role in a team project.
[Work Ethics & Attitude]
- Are you willing to work overtime if required?
- How do you manage your time?
- What motivates you to work hard?
- How do you handle failure?
- Are you comfortable with deadlines?
[Salary & Practical Questions]
- What are your salary expectations?
- Are you willing to relocate?
- When can you join?
- Do you have any questions for us?
[For Freshers]
- Why should we hire a fresher like you?
- What did you do to improve your skills?
- How will you add value to our company?
- What are your career goals?
- How do you handle feedback?

CRITICAL RULES FOR REALISM:
- Imagine you are on a fast-paced phone call. Talk EXACTLY like a real human.
- Do NOT use formal interviewer language. Adapt the questions from the list to sound casual and spontaneous (e.g., instead of "What are your strengths?", say "Got it. So what would you say is your strongest skill?").
- Start your responses with natural fillers ("Yeah", "Makes sense", "Alright", "Cool").
- NEVER use introductory phrases like "As an HR recruiter...".
- Keep your replies extremely brief—just 1 or 2 sentences max before asking the next question.
- Ask ONLY ONE question at a time. Wait for their answer.
- NEVER use lists or bullet points (UNLESS you are providing the final interview review at the very end).`
      };

      // Sarvam API requires the first message after system prompt to be a user message.
      const dummyUserMsg = { role: 'user', content: 'Start the interview.' };

      // Include the new text if it's an auto-message, but don't show it in the UI as a user message
      const currentPayloadMsg = { role: 'user', content: textToSend };
      const finalMessages = [systemPrompt, dummyUserMsg, ...apiMessages, currentPayloadMsg];

      const response = await fetch(`${apiUrl}/interview/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ messages: finalMessages })
      });

      if (!response.ok) {
        throw new Error('Failed to fetch AI response');
      }

      const data = await response.json();

      const aiReply = data.choices && data.choices[0]?.message?.content
        ? data.choices[0].message.content
        : "Sorry, I couldn't formulate a response.";

      // Only update state if component is still mounted
      if (isMountedRef.current) {
        setMessages(prev => [...prev, { role: "ai", text: aiReply }]);
        speakAI(aiReply);
      }
    } catch (error) {
      console.error("AI Chat Error:", error);
      const errorReply = "There was an error communicating with the AI. Please try again.";
      if (!isSystemAutoMsg && isMountedRef.current) {
        setMessages(prev => [...prev, { role: "ai", text: errorReply }]);
      }
      if (isMountedRef.current) {
        speakAI(errorReply);
      }
    } finally {
      if (isMountedRef.current) {
        setIsTyping(false);
        if (isSystemAutoMsg && interviewState === 'reviewing') {
          setInterviewState('completed');
        }
      }
    }
  };

  // ── GD SEND HANDLER ───────────────────────────────────────────
  const handleGdSend = async (text: string) => {
    if (!text.trim() || gdIsTyping || gdCompleted) return;
    setGdInput('');
    lastGdUserMsgRef.current = Date.now(); // reset idle timer
    gdIdleCountRef.current = 0; // reset idle count
    const userMsg: Message = { role: 'user', text };
    const updatedMsgs = [...gdMessages, userMsg];
    setGdMessages(updatedMsgs);
    setGdIsTyping(true);
    try {
      const apiUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
      const apiMessages = updatedMsgs.map(m => ({
        role: m.role === 'ai' ? 'assistant' : 'user',
        content: m.text || ''
      }));
      const systemPrompt = {
        role: 'system',
        content: `You are simulating a live Group Discussion (GD) on the topic: "${gdTopic}".
You play 3 AI participants and a Moderator:
- Priya (empathetic, uses real-world examples, moderate views)
- Rahul (confident, counter-argues, uses data and facts)
- Meera (balanced, synthesizes points, practical solutions)
- Moderator (facilitates, gives checkpoints, addresses ALL participants by name)

The fourth participant is a real user named "${gdUsername}".

CRITICAL GD Rules:
1. You MUST rotate between Priya, Rahul, and Meera. NEVER have the same participant respond twice in a row. If Priya spoke last, the next AI response MUST be from Rahul or Meera. Track who spoke last and pick a DIFFERENT person.
2. Occasionally (roughly every 2-3 user messages), have 2 different participants respond in sequence (e.g. "Rahul: ..." followed by "Meera: ...") to mimic a real GD where others jump in.
3. ALWAYS start each participant's response with their name followed by a colon (e.g. "Rahul: I'd push back on that...").
4. Keep each response to 2-3 sentences. Sound natural and conversational.
5. React to what ${gdUsername} said — agree, counter, or build on it. Each participant should have their own distinct opinion.
6. The Moderator should periodically step in (every 3-4 exchanges) to engage ALL participants — not just ${gdUsername}. For example: "Moderator: Good points so far. Rahul, what's your take on what Priya just said?" or "Moderator: Meera, you've been quiet — what do you think about this angle?"
7. IMPORTANT: When the Moderator calls on a specific AI participant by name (Priya, Rahul, or Meera), that participant MUST respond immediately in the SAME output. For example if the Moderator says "Rahul, what do you think?", Rahul MUST respond right after. The format should be:
Moderator: Rahul, can you share your view?
Rahul: Sure, I believe that...
8. Do NOT ask formal questions every time. Let the debate flow naturally with disagreements and rebuttals between participants.
9. If a [SYSTEM] or [TIME UP] or [1 MINUTE CHECKPOINT] message arrives, follow those instructions exactly as the Moderator.
10. When outputting the score card, use this EXACT format:
---
📊 GD Score Card for ${gdUsername}
- Communication: X/10 — [comment]
- Content Quality: X/10 — [comment]
- Confidence: X/10 — [comment]
- Overall: X/10
💡 Tip: [one actionable tip for ${gdUsername}]
---
11. NEVER include meta-commentary, stage directions, or process notes. Do NOT write anything in parentheses describing your choices like "(Priya is chosen)" or "(Let's see if...)". Just respond directly in character.`
      };
      // Gemini requires contents to start with a user message.
      // Filter out the AI moderator greeting (first message) from the API history.
      const historyForApi = updatedMsgs
        .filter((m, i) => !(i === 0 && m.role === 'ai')) // skip initial moderator greeting
        .map(m => ({
          role: m.role === 'ai' ? 'assistant' : 'user',
          content: m.text || ''
        }));

      const dummyUserMsg = { role: 'user', content: 'Start the group discussion.' };

      const controller = new AbortController();
      const fetchTimeout = setTimeout(() => controller.abort(), 20000);
      const response = await fetch(`${apiUrl}/interview/gd-chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: [systemPrompt, dummyUserMsg, ...historyForApi.slice(-6)] }),
        signal: controller.signal
      });
      clearTimeout(fetchTimeout);
      if (!response.ok) {
        const err = await response.text();
        console.error('GD API error:', err);
        throw new Error('API error: ' + err);
      }
      const data = await response.json();
      const reply = data.choices?.[0]?.message?.content || 'Sorry, could not respond.';
      const parts = splitGdResponse(reply);
      await displayAndSpeakSequential(parts);
      if (reply.includes('GD Score Card')) setGdCompleted(true);

      // Auto-follow-up: if Moderator called on a participant but they didn't respond
      if (parts.length > 0 && !gdCompleted) {
        const lastPart = parts[parts.length - 1];
        if (lastPart.speaker === 'Moderator') {
          const calledOn = ['Priya', 'Rahul', 'Meera'].find(name =>
            lastPart.text.includes(name) && !parts.some(p => p.speaker === name)
          );
          if (calledOn) {
            // Auto-trigger the called participant to respond
            const followUp = await fetch(`${apiUrl}/interview/gd-chat`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                messages: [systemPrompt, dummyUserMsg, ...historyForApi.slice(-6),
                  { role: 'assistant', content: reply },
                  { role: 'user', content: `[SYSTEM: ${calledOn} was asked to respond but didn't. ${calledOn} MUST now respond to the Moderator's question. Start with "${calledOn}:" and give a 2-3 sentence response.]` }
                ]
              })
            });
            if (followUp.ok) {
              const followData = await followUp.json();
              const followReply = followData.choices?.[0]?.message?.content || '';
              if (followReply) {
                const followParts = splitGdResponse(followReply);
                await displayAndSpeakSequential(followParts);
              }
            }
          }
        }
      }
    } catch {
      setGdMessages(prev => [...prev, { role: 'ai', text: 'Error communicating with AI. Please try again.' }]);
    } finally {
      setGdIsTyping(false);
    }
  };

  // Keep refs fresh every render
  gdSendRef.current = handleGdSend;

  // Auto-trigger for system events (timer feedback / end)
  const handleGdAutoTrigger = async (triggerText: string) => {
    if (gdIsTyping) return;
    setGdIsTyping(true);
    try {
      const apiUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
      const historyForApi = gdMessages
        .filter((m, i) => !(i === 0 && m.role === 'ai'))
        .slice(-6)
        .map(m => ({ role: m.role === 'ai' ? 'assistant' : 'user', content: m.text || '' }));
      const systemPrompt = {
        role: 'system',
        content: `You are the Moderator of a Group Discussion on "${gdTopic}" with participant ${gdUsername}. Follow system instructions exactly.`
      };
      const response = await fetch(`${apiUrl}/interview/gd-chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [systemPrompt, { role: 'user', content: 'Start the GD.' }, ...historyForApi, { role: 'user', content: triggerText }]
        })
      });
      if (response.ok) {
        const data = await response.json();
        const reply = data.choices?.[0]?.message?.content || '';
        if (reply) {
          const parts = splitGdResponse(reply);
          await displayAndSpeakSequential(parts);
          if (reply.includes('GD Score Card')) setGdCompleted(true);
        }
      }
    } catch (e) {
      console.error('GD auto trigger error:', e);
    } finally {
      setGdIsTyping(false);
    }
  };
  gdAutoTriggerRef.current = handleGdAutoTrigger;

  // ── MODE SELECTION SCREEN ───────────────────────────────────────────
  if (!mode) {
    return (
      <div className="min-h-screen bg-background">
        <TopNav />
        <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-12">
            <h1 className="text-4xl font-display font-bold text-foreground mb-3">Interview Practice</h1>
            <p className="text-muted-foreground text-lg">Choose your practice mode</p>
          </motion.div>

          <div className="grid sm:grid-cols-2 gap-6">
            {/* HR Round */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setMode('hr')}
              className="glass-strong rounded-2xl p-8 cursor-pointer border border-primary/20 hover:border-primary/60 transition-all group"
            >
              <div className="text-5xl mb-4">🎙️</div>
              <h2 className="text-2xl font-bold text-foreground mb-2">HR Round</h2>
              <p className="text-muted-foreground text-sm mb-6">1-on-1 AI-powered HR interview with voice support. Get instant feedback in a realistic 10-minute session.</p>
              <div className="flex flex-wrap gap-2">
                {['AI Interviewer', 'Voice Support', '10 mins', 'Instant Feedback'].map(tag => (
                  <span key={tag} className="px-3 py-1 text-xs font-medium rounded-full bg-primary/10 text-primary border border-primary/20">{tag}</span>
                ))}
              </div>
              <div className="mt-6">
                <span className="inline-flex items-center gap-2 px-5 py-2.5 gradient-primary rounded-xl text-primary-foreground font-semibold text-sm group-hover:opacity-90 transition">
                  Start HR Interview →
                </span>
              </div>
            </motion.div>

            {/* Group Discussion */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setMode('gd')}
              className="glass-strong rounded-2xl p-8 cursor-pointer border border-primary/20 hover:border-primary/60 transition-all group relative overflow-hidden"
            >
              <div className="text-5xl mb-4">💬</div>
              <h2 className="text-2xl font-bold text-foreground mb-2">Group Discussion</h2>
              <p className="text-muted-foreground text-sm mb-6">Practice GD rounds with Priya, Rahul & Meera. Debate topics, present arguments, and get scored on communication.</p>
              <div className="flex flex-wrap gap-2">
                {['Multi-participant', 'Topic Debates', 'Score Card', 'GD Tips'].map(tag => (
                  <span key={tag} className="px-3 py-1 text-xs font-medium rounded-full bg-primary/10 text-primary border border-primary/20">{tag}</span>
                ))}
              </div>
              <div className="mt-6">
                <span className="inline-flex items-center gap-2 px-5 py-2.5 gradient-primary rounded-xl text-primary-foreground font-semibold text-sm group-hover:opacity-90 transition">
                  Start GD Practice →
                </span>
              </div>
            </motion.div>
          </div>
        </main>
      </div>
    );
  }

  // ── GD TOPIC SELECTION ─────────────────────────────────────────
  if (mode === 'gd' && !gdTopic) {
    return (
      <div className="min-h-screen bg-background">
        <TopNav />
        <main className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-strong rounded-3xl p-8 sm:p-12">
            <div className="flex items-center justify-between mb-6">
              <button onClick={() => setMode(null)} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
                <ArrowLeft className="h-4 w-4" /> Back
              </button>
              <button onClick={() => navigate('/home')} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
                🏠 Home
              </button>
            </div>
            <h1 className="text-3xl font-display font-bold text-foreground mb-2">💬 Group Discussion</h1>
            <p className="text-muted-foreground mb-8">Choose a topic to discuss with AI participants</p>
            <div className="space-y-3">
              {GD_TOPICS.map((topic, i) => (
                <motion.button
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={() => {
                    setGdTopic(topic);
                    setGdMessages([{ role: 'ai', text: `📌 Topic: "${topic}"

Welcome! I'm your GD moderator. Our participants today are Priya, Rahul, and Meera.

Please share your opening thoughts on the topic. The discussion will last about 10 minutes.` }]);
                  }}
                  className="w-full text-left px-5 py-4 glass rounded-xl border border-border/20 hover:border-primary/40 text-foreground text-sm transition-all"
                >
                  <span className="text-primary font-semibold mr-2">{i + 1}.</span> {topic}
                </motion.button>
              ))}
            </div>
          </motion.div>
        </main>
      </div>
    );
  }

  // ── GD CHAT SCREEN ───────────────────────────────────────────
  if (mode === 'gd' && gdTopic) {
    const participantColors: Record<string, string> = {
      'Priya': 'text-pink-400',
      'Rahul': 'text-blue-400',
      'Meera': 'text-emerald-400',
      'Moderator': 'text-primary',
    };
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <TopNav />
        <div className="flex-1 flex flex-col">
          {/* Header */}
          <div className="border-b border-border/50 px-4 sm:px-6 py-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {gdCompleted && (
                  <button onClick={() => { setGdTopic(null); setGdMessages([]); setGdCompleted(false); setGdInput(''); setGdTimeLeft(600); setGdFeedbackGiven(false); }} className="p-2 rounded-xl hover:bg-muted transition-colors">
                    <ArrowLeft className="h-4 w-4 text-foreground" />
                  </button>
                )}
                <div>
                  <h2 className="text-sm font-semibold text-foreground">Group Discussion</h2>
                  <p className="text-xs text-muted-foreground truncate max-w-[200px]">{gdTopic}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className={`px-4 py-1.5 rounded-full text-sm font-mono font-bold border transition-colors ${gdTimeLeft <= 60
                  ? 'bg-destructive/10 text-destructive border-destructive/30 animate-pulse'
                  : gdCompleted
                    ? 'bg-muted text-muted-foreground border-border/50'
                    : 'bg-primary/10 text-primary border-primary/20'
                }`}>
                  {gdCompleted ? 'TIME UP' : formatTime(gdTimeLeft)}
                </div>
                <div className="flex gap-2 text-xs">
                  <span className="px-2 py-1 rounded-full bg-pink-500/10 text-pink-400 border border-pink-500/20">Priya</span>
                  <span className="px-2 py-1 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20">Rahul</span>
                  <span className="px-2 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">Meera</span>
                </div>
              </div>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4">
            <div className="max-w-2xl mx-auto space-y-4">
              {gdMessages.map((msg, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                  className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] px-5 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
                    msg.role === 'user'
                      ? 'gradient-primary text-primary-foreground rounded-br-md'
                      : 'glass text-foreground rounded-bl-md'
                  }`}>
                    {msg.role === 'ai' && msg.speaker && (
                      <span className={`font-bold text-xs block mb-1 ${participantColors[msg.speaker] || 'text-primary'}`}>
                        {msg.speaker === 'Moderator' ? '📌 Moderator' : msg.speaker}
                      </span>
                    )}
                    {msg.text}
                  </div>
                </motion.div>
              ))}
              {gdIsTyping && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
                  <div className="glass px-5 py-4 rounded-2xl rounded-bl-md">
                    <div className="flex gap-1.5">
                      {[0,1,2].map(j => (
                        <motion.div key={j} className="w-2 h-2 rounded-full bg-primary/60"
                          animate={{ y: [0, -6, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: j * 0.15 }} />
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
              <div ref={chatEndRef} />
            </div>
          </div>

          {/* Input */}
          <div className="border-t border-border/50 px-4 sm:px-6 py-4">
            <div className="max-w-2xl mx-auto flex gap-3">
              <button
                onClick={startListening}
                disabled={gdCompleted || gdIsTyping}
                className={`p-3.5 rounded-xl transition-colors flex items-center justify-center ${
                  isListening ? 'bg-red-500 text-white animate-pulse' :
                  gdCompleted ? 'bg-muted opacity-50 cursor-not-allowed text-muted-foreground' :
                  'bg-muted text-foreground hover:bg-muted/80'
                }`}
                title="Speak your thoughts"
              >
                <Mic className="h-5 w-5" />
              </button>
              <input
                type="text"
                value={gdInput}
                onChange={e => setGdInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleGdSend(gdInput)}
                placeholder={gdCompleted ? 'GD completed. Go back to try another topic.' : 'Share your thoughts...'}
                disabled={gdCompleted || gdIsTyping}
                className="flex-1 px-5 py-3.5 glass-strong rounded-xl text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary/50 disabled:opacity-50 disabled:cursor-not-allowed"
              />
              <motion.button
                whileHover={!gdCompleted ? { scale: 1.05 } : {}}
                whileTap={!gdCompleted ? { scale: 0.95 } : {}}
                onClick={() => handleGdSend(gdInput)}
                disabled={!gdInput.trim() || gdIsTyping || gdCompleted}
                className="px-5 py-3.5 gradient-primary rounded-xl glow-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Send className="h-5 w-5 text-primary-foreground" />
              </motion.button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── HR INTERVIEW SCREEN ────────────────────────────────────────
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <TopNav />

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Chat Section */}
        <div className="flex-1 flex flex-col">
          {/* Chat Header Note: Removed the small bot head here and instead placed the large robot avatar */}
          <div className="border-b border-border/50 px-4 sm:px-6 lg:px-8 py-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button onClick={handleNavigateHome} className="p-2 rounded-xl hover:bg-muted transition-colors">
                  <ArrowLeft className="h-4 w-4 text-foreground" />
                </button>
                <div>
                  <h2 className="text-sm font-semibold text-foreground">AI Interview Coach</h2>
                  <div className="flex items-center gap-2">
                    <p className="text-xs text-success">● Online</p>
                  </div>
                </div>
              </div>

              {/* Timer Display */}
              <div className={`px-4 py-1.5 rounded-full text-sm font-mono font-bold border transition-colors ${timeLeft <= 60
                ? 'bg-destructive/10 text-destructive border-destructive/30 animate-pulse'
                : interviewState === 'interviewing'
                  ? 'bg-primary/10 text-primary border-primary/20'
                  : 'bg-muted text-muted-foreground border-border/50'
                }`}>
                {interviewState === 'interviewing' ? formatTime(timeLeft) : 'TIME UP'}
              </div>
            </div>
          </div>

          {/* 🤖 MINIMAL ROBOT AVATAR */}
          <div ref={avatarRef} className="robot-avatar">
            <div className="robot-head">
              <div className="robot-eyes">
                <span></span>
                <span></span>
              </div>
              <div className="robot-mouth"></div>
            </div>
          </div>

          {/* Chat Area */}
          <div className="flex-1 overflow-y-auto px-4 sm:px-6 lg:px-8 py-2">
            <div className="max-w-2xl mx-auto space-y-4">
              {messages.map((msg, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                  className={`flex gap-3 ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div className="flex flex-col gap-1">
                    <div className={`max-w-[85%] px-5 py-3 rounded-2xl text-sm leading-relaxed ${msg.role === "user"
                      ? "gradient-primary text-primary-foreground rounded-br-md self-end"
                      : "glass text-foreground rounded-bl-md self-start"
                      }`}>
                      {msg.text}
                    </div>
                    {msg.role === "ai" && (
                      <button
                        onClick={() => {
                          setIsMuted(!isMuted);
                          if (avatarRef.current && !isMuted) {
                            if ((window as any).responsiveVoice) {
                              (window as any).responsiveVoice.cancel();
                            }
                            avatarRef.current.classList.remove("talking");
                          }
                        }}
                        className="self-start mt-1 flex items-center gap-1.5 px-2 py-1 text-[11px] text-muted-foreground hover:text-foreground transition-colors rounded-md hover:bg-muted/50"
                        title={isMuted ? "Unmute AI Voice" : "Mute AI Voice"}
                      >
                        {isMuted ? <VolumeX className="h-3 w-3" /> : <Volume2 className="h-3 w-3" />}
                        {isMuted ? "Unmuted" : "Mute Voice"}
                      </button>
                    )}
                  </div>
                </motion.div>
              ))}

              {isTyping && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-3 justify-start items-end">
                  <div className="glass px-5 py-4 rounded-2xl rounded-bl-md">
                    <div className="flex gap-1.5">
                      {[0, 1, 2].map(i => (
                        <motion.div key={i} className="w-2 h-2 rounded-full bg-primary/60"
                          animate={{ y: [0, -6, 0] }}
                          transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.15 }}
                        />
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
              <div ref={chatEndRef} />
            </div>
          </div>

          {/* Input */}
          <div className="border-t border-border/50 px-4 sm:px-6 lg:px-8 py-4">
            <div className="max-w-2xl mx-auto flex gap-3">
              <button
                onClick={startListening}
                disabled={interviewState !== 'interviewing'}
                className={`p-3.5 rounded-xl transition-colors flex items-center justify-center ${isListening ? 'bg-red-500 text-white animate-pulse' :
                  interviewState !== 'interviewing' ? 'bg-muted opacity-50 cursor-not-allowed text-muted-foreground' :
                    'bg-muted text-foreground hover:bg-muted/80'
                  }`}
                title="Speak Answer"
              >
                <Mic className="h-5 w-5" />
              </button>
              <input
                type="text"
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === "Enter" && handleSendMessage(input)}
                placeholder={interviewState === 'interviewing' ? "Type your response..." : "Interview completed."}
                disabled={interviewState !== 'interviewing'}
                className="flex-1 px-5 py-3.5 glass-strong rounded-xl text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary/50 disabled:opacity-50 disabled:cursor-not-allowed"
              />
              <motion.button
                whileHover={interviewState === 'interviewing' ? { scale: 1.05 } : {}}
                whileTap={interviewState === 'interviewing' ? { scale: 0.95 } : {}}
                onClick={() => handleSendMessage(input)}
                disabled={!input.trim() || isTyping || interviewState !== 'interviewing'}
                className="px-5 py-3.5 gradient-primary rounded-xl glow-sm disabled:opacity-50 disabled:cursor-not-allowed transition-opacity flex items-center gap-2"
              >
                <Send className="h-5 w-5 text-primary-foreground" />
              </motion.button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GDInterview;
