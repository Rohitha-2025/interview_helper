import express from 'express';

const router = express.Router();

// ── HR Interview Chat (Groq primary → Gemini fallback) ─────────────────────
router.post('/chat', async (req, res) => {
  try {
    const { messages } = req.body;
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: 'messages array is required' });
    }

    const groqApiKey = process.env.GROQ_API_KEY;
    const geminiApiKey = process.env.GEMINI_API_KEY;

    // ── TRY GROQ FIRST ───────────────────────────────────────────────────────
    if (groqApiKey) {
      try {
        const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${groqApiKey}`
          },
          body: JSON.stringify({
            model: 'llama-3.1-8b-instant',
            messages,
            temperature: 0.7,
            max_tokens: 400
          })
        });

        if (groqRes.ok) {
          const groqData = await groqRes.json();
          const aiText = groqData.choices?.[0]?.message?.content || "Sorry, I couldn't formulate a response.";
          return res.json({ choices: [{ message: { content: aiText } }] });
        }

        const groqErr = await groqRes.text();
        console.warn('Groq failed for HR, falling back to Gemini:', groqErr);
      } catch (e) {
        console.warn('Groq error for HR, falling back to Gemini:', e.message);
      }
    }

    // ── FALLBACK: GEMINI ──────────────────────────────────────────────────────
    if (!geminiApiKey) {
      return res.status(500).json({ error: 'No AI API key configured. Set GROQ_API_KEY or GEMINI_API_KEY' });
    }

    let systemInstruction = null;
    const contents = [];
    for (const m of messages) {
      if (m.role === 'system') {
        systemInstruction = { parts: [{ text: m.content }] };
      } else {
        contents.push({
          role: m.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: m.content }]
        });
      }
    }

    const requestBody = { contents, generationConfig: { temperature: 0.7 } };
    if (systemInstruction) requestBody.systemInstruction = systemInstruction;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiApiKey}`,
      { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(requestBody) }
    );

    if (!response.ok) {
      const errorData = await response.text();
      console.error('Gemini API Error:', errorData);
      return res.status(502).json({ error: 'Failed to communicate with AI', details: errorData });
    }

    const data = await response.json();
    const aiText = data.candidates?.[0]?.content?.parts?.[0]?.text || "Sorry, I couldn't formulate a response.";
    res.json({ choices: [{ message: { content: aiText } }] });

  } catch (error) {
    console.error('HR chat error:', error);
    res.status(500).json({ error: error.message });
  }
});

// ── GD Chat (Groq — Llama 3.1) ────────────────────────────────────────────
router.post('/gd-chat', async (req, res) => {
  try {
    const { messages } = req.body;
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: 'messages array is required' });
    }

    const groqApiKey = process.env.GROQ_API_KEY;
    if (!groqApiKey) {
      return res.status(500).json({ error: 'GROQ_API_KEY is not configured' });
    }

    const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${groqApiKey}`
      },
      body: JSON.stringify({
        model: 'llama-3.1-8b-instant',
        messages,
        temperature: 0.8,
        max_tokens: 400
      })
    });

    if (!groqRes.ok) {
      const errorData = await groqRes.text();
      console.error('Groq API Error:', errorData);
      return res.status(502).json({ error: 'Failed to communicate with AI', details: errorData });
    }

    const groqData = await groqRes.json();
    const aiText = groqData.choices?.[0]?.message?.content || "Sorry, I couldn't formulate a response.";
    res.json({ choices: [{ message: { content: aiText } }] });

  } catch (error) {
    console.error('GD chat error:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
