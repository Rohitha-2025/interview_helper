import express from 'express';
import QuizResult from '../models/QuizResult.js';
import UserStats from '../models/UserStats.js';
import Profile from '../models/Profile.js';

const router = express.Router();

// POST /api/quiz/save-result
router.post('/save-result', async (req, res) => {
  try {
    const { user_id, quiz_type, score, total_questions } = req.body;

    if (!user_id || !quiz_type || score === undefined || !total_questions) {
      return res.status(400).json({ error: 'user_id, quiz_type, score, and total_questions are required' });
    }

    console.log('\n=== SAVING QUIZ RESULT (MongoDB) ===');
    console.log('User ID:', user_id, '| Quiz:', quiz_type, '| Score:', score + '/' + total_questions);

    // Ensure profile exists in MongoDB
    const existingProfile = await Profile.findById(user_id);
    if (!existingProfile) {
      await Profile.create({
        _id: user_id,
        email: 'unknown@' + user_id.substring(0, 8) + '.local',
        username: 'User_' + user_id.substring(0, 8),
        full_name: 'User_' + user_id.substring(0, 8),
      });
      console.log('✅ Auto-created profile');
    }

    // Save quiz result to MongoDB
    const quizResult = await QuizResult.create({ user_id, quiz_type, score, total_questions });
    console.log('✅ Quiz result saved to MongoDB:', quizResult._id);

    // Update user stats
    const today = new Date().toISOString().split('T')[0];
    const creditsEarned = Math.round((score / total_questions) * 100);
    const existingStats = await UserStats.findOne({ user_id });

    let newTestsTaken = 1;
    let newStreak = 1;
    let newCredits = creditsEarned;
    let newQuestionsSolved = score;

    if (existingStats) {
      newTestsTaken = (existingStats.tests_taken || 0) + 1;
      newCredits = (existingStats.credits_available || 0) + creditsEarned;
      newQuestionsSolved = (existingStats.questions_solved || 0) + score;
      const lastDate = existingStats.last_test_date;
      newStreak = lastDate !== today ? (existingStats.current_streak || 0) + 1 : existingStats.current_streak || 1;
    }

    await UserStats.findOneAndUpdate(
      { user_id },
      { tests_taken: newTestsTaken, current_streak: newStreak, credits_available: newCredits, questions_solved: newQuestionsSolved, last_test_date: today },
      { upsert: true, new: true }
    );
    console.log('✅ User stats updated in MongoDB');

    res.status(201).json({
      message: 'Quiz result saved successfully',
      data: [quizResult],
      stats: { testsTaken: newTestsTaken, currentStreak: newStreak, creditsEarned }
    });
  } catch (error) {
    console.error('❌ Error saving quiz result:', error.message);
    res.status(500).json({ error: error.message || 'Internal server error' });
  }
});

// GET /api/quiz/results/:user_id
router.get('/results/:user_id', async (req, res) => {
  try {
    const { user_id } = req.params;
    const data = await QuizResult.find({ user_id }).sort({ createdAt: -1 });
    res.json({ data });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/quiz/stats/:user_id
router.get('/stats/:user_id', async (req, res) => {
  try {
    const { user_id } = req.params;
    const data = await QuizResult.find({ user_id });
    res.json({
      total_attempts: data.length,
      average_score: data.length > 0 ? (data.reduce((sum, q) => sum + q.score, 0) / data.length).toFixed(2) : 0,
      high_score: data.length > 0 ? Math.max(...data.map(q => q.score)) : 0,
      results: data
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
