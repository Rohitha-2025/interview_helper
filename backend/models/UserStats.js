import mongoose from 'mongoose';

const userStatsSchema = new mongoose.Schema({
  user_id: { type: String, required: true, unique: true, index: true },
  tests_taken: { type: Number, default: 0 },
  current_streak: { type: Number, default: 0 },
  credits_available: { type: Number, default: 0 },
  questions_solved: { type: Number, default: 0 },
  last_test_date: { type: String, default: null },
}, { timestamps: true });

export default mongoose.model('UserStats', userStatsSchema);
