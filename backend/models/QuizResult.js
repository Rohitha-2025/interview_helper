import mongoose from 'mongoose';

const quizResultSchema = new mongoose.Schema({
  user_id: { type: String, required: true, index: true },
  quiz_type: { type: String, required: true },
  score: { type: Number, required: true },
  total_questions: { type: Number, required: true },
}, { timestamps: true });

export default mongoose.model('QuizResult', quizResultSchema);
