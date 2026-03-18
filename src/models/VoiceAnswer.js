import mongoose from 'mongoose';

const voiceAnswerSchema = new mongoose.Schema({
  questionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Question',
    required: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  transcription: {
    text: String,
    duration: Number,
    words: Array
  },
  analysis: {
    totalWords: Number,
    wordsPerMinute: Number,
    fillerWords: Array,
    totalFillers: Number,
    fillerPercentage: Number,
    longPauses: Number,
    clarityScore: Number,
    fluencyRating: String
  },
  feedback: String,
  communicationScore: Number,
  createdAt: {
    type: Date,
    default: Date.now
  }
});

export const VoiceAnswer = mongoose.model('VoiceAnswer', voiceAnswerSchema);
