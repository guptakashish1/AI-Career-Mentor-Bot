import mongoose from 'mongoose';

const questionSchema = new mongoose.Schema({
  sessionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Session',
    required: true,
    index: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  question: {
    type: String,
    required: true
  },
  answer: String,
  evaluation: {
    score: Number,
    strengths: [String],
    improvements: [String],
    suggestedAnswer: String,
    fullFeedback: String
  },
  askedAt: {
    type: Date,
    default: Date.now
  },
  answeredAt: Date,
  evaluatedAt: Date
});

export const Question = mongoose.model('Question', questionSchema);
