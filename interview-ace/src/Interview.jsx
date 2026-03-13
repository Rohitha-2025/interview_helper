import { useEffect, useRef, useState } from "react";

export default function Interview() {
    const [messages, setMessages] = useState([
        {
            from: "ai",
            text: "Hello! I am your AI interview coach. Please introduce yourself."
        }
    ]);

    const avatarRef = useRef(null);
    const recognitionRef = useRef(null);

    /* 🔊 AI SPEAKS */
    const speakAI = (text) => {
        avatarRef.current.classList.add("talking");

        responsiveVoice.speak(text, "UK English Female", {
            rate: 0.9,
            onend: () => avatarRef.current.classList.remove("talking")
        });
    };

    /* 🎤 USER SPEAKS */
    const startListening = () => {
        recognitionRef.current.start();
    };

    useEffect(() => {
        speakAI(messages[0].text);

        const SpeechRecognition =
            window.SpeechRecognition || window.webkitSpeechRecognition;

        const recognition = new SpeechRecognition();
        recognition.lang = "en-US";
        recognition.continuous = false;

        recognition.onresult = (event) => {
            const userText = event.results[0][0].transcript;

            setMessages((prev) => [
                ...prev,
                { from: "user", text: userText }
            ]);

            // 🔁 Simulated AI Interview Logic
            const aiReply =
                "Good. Can you explain one technical project you have worked on?";

            setTimeout(() => {
                setMessages((prev) => [
                    ...prev,
                    { from: "ai", text: aiReply }
                ]);
                speakAI(aiReply);
            }, 800);
        };

        recognitionRef.current = recognition;
    }, []);

    return (
        <div className="interview-container">
            <div className="header">AI Interview Coach • Online</div>

            {/* 🤖 MINIMAL ROBOT AVATAR */}
            <div ref={avatarRef} className="robot">
                <div className="head">
                    <div className="eyes">
                        <span></span>
                        <span></span>
                    </div>
                    <div className="mouth"></div>
                </div>
            </div>

            {/* 💬 CHAT */}
            <div className="chat">
                {messages.map((msg, i) => (
                    <div key={i} className={`bubble ${msg.from}`}>
                        {msg.text}
                    </div>
                ))}
            </div>

            {/* 🎙️ MIC BUTTON */}
            <button className="mic" onClick={startListening}>
                🎤 Speak Answer
            </button>
        </div>
    );
}
