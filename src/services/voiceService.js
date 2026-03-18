import { VoiceAnswer } from '../models/VoiceAnswer.js';
import { SpeechService } from './speechService.js';

export class VoiceService {
  static async processVoiceAnswer(questionId, userId, audioPath, role, question) {
    // Transcribe audio
    const transcription = await SpeechService.transcribeAudio(audioPath);
    
    // Analyze speech
    const analysis = SpeechService.analyzeSpeech(transcription);
    
    // Generate feedback
    const feedback = await SpeechService.generateSpeechFeedback(
      transcription,
      analysis,
      role,
      question
    );
    
    // Extract communication score
    const scoreMatch = feedback.match(/COMMUNICATION SCORE:\s*(\d+)/i);
    const communicationScore = scoreMatch ? parseInt(scoreMatch[1]) : null;
    
    // Save to database
    const voiceAnswer = await VoiceAnswer.create({
      questionId,
      userId,
      transcription,
      analysis,
      feedback,
      communicationScore
    });
    
    return voiceAnswer;
  }

  static async getVoiceAnswersByUser(userId) {
    return VoiceAnswer.find({ userId })
      .populate('questionId')
      .sort({ createdAt: -1 });
  }

  static async getUserVoiceStats(userId) {
    const voiceAnswers = await VoiceAnswer.find({ userId });
    
    if (voiceAnswers.length === 0) {
      return null;
    }
    
    const avgClarityScore = voiceAnswers.reduce((sum, va) => 
      sum + (va.analysis?.clarityScore || 0), 0) / voiceAnswers.length;
    
    const avgWPM = voiceAnswers.reduce((sum, va) => 
      sum + (va.analysis?.wordsPerMinute || 0), 0) / voiceAnswers.length;
    
    const avgFillerPercentage = voiceAnswers.reduce((sum, va) => 
      sum + parseFloat(va.analysis?.fillerPercentage || 0), 0) / voiceAnswers.length;
    
    return {
      totalVoiceAnswers: voiceAnswers.length,
      avgClarityScore: Math.round(avgClarityScore),
      avgWPM: Math.round(avgWPM),
      avgFillerPercentage: avgFillerPercentage.toFixed(1)
    };
  }
}
