import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB } from './lib/mongodb.js';
import authRoutes from './routes/auth.js';
import quizRoutes from './routes/quiz.js';
import profileRoutes from './routes/profile.js';
import interviewRoutes from './routes/interview.js';
import executeRoutes from './routes/execute.js';
import statsRoutes from './routes/stats.js';

dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Root route
app.get('/', (req, res) => {
  res.json({
    message: 'InterviewAce Backend API',
    status: 'Server is running',
    version: '1.0.0',
    time: new Date(),
    endpoints: {
      auth: '/api/auth',
      quiz: '/api/quiz',
      profile: '/api/profile',
      interview: '/api/interview',
      execute: '/api/execute',
      health: '/api/health'
    }
  });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/quiz', quizRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/interview', interviewRoutes);
app.use('/api/execute', executeRoutes);
app.use('/api/stats', statsRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'Server is running', time: new Date() });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: err.message || 'Internal Server Error' });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

app.listen(PORT, '127.0.0.1', () => {
  console.log(`🚀 Server running on http://127.0.0.1:${PORT}`);
});
