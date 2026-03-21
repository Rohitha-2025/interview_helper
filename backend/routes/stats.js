import express from 'express';
import UserStats from '../models/UserStats.js';

const router = express.Router();

// GET /api/stats/:user_id
router.get('/:user_id', async (req, res) => {
  const { user_id } = req.params;
  try {
    const data = await UserStats.findOne({ user_id });

    if (!data) {
      return res.json({
        testsTaken: 0,
        currentStreak: 0,
        bestAptitudeTime: null,
        questionsSolved: 0,
        creditsAvailable: 0,
        lastTestDate: null
      });
    }

    res.json({
      testsTaken: data.tests_taken,
      currentStreak: data.current_streak,
      bestAptitudeTime: null,
      questionsSolved: data.questions_solved,
      creditsAvailable: data.credits_available,
      lastTestDate: data.last_test_date
    });
  } catch (error) {
    console.error('Error fetching user stats:', error);
    res.status(500).json({ error: 'Failed to fetch user stats' });
  }
});

// POST /api/stats/update
router.post('/update', async (req, res) => {
  const { user_id, tests_taken, current_streak, questions_solved, credits_available, last_test_date } = req.body;

  if (!user_id) return res.status(400).json({ error: 'user_id is required' });

  try {
    const data = await UserStats.findOneAndUpdate(
      { user_id },
      { tests_taken, current_streak, questions_solved, credits_available, last_test_date },
      { upsert: true, new: true }
    );
    res.json({ message: 'Stats updated successfully', data });
  } catch (error) {
    console.error('Error updating user stats:', error);
    res.status(500).json({ error: 'Failed to update user stats' });
  }
});

export default router;
