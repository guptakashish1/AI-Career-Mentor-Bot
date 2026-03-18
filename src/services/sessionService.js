import { Session } from '../models/Session.js';
import { Question } from '../models/Question.js';

export class SessionService {
  static async createSession(userId, telegramId, role) {
    return Session.create({
      userId,
      telegramId,
      role,
      status: 'active'
    });
  }

  static async getActiveSession(telegramId) {
    return Session.findOne({ 
      telegramId, 
      status: 'active' 
    }).sort({ startedAt: -1 });
  }

  static async endSession(sessionId) {
    const questions = await Question.find({ sessionId });
    const scores = questions
      .filter(q => q.evaluation?.score)
      .map(q => q.evaluation.score);
    
    const averageScore = scores.length > 0
      ? scores.reduce((a, b) => a + b, 0) / scores.length
      : null;

    return Session.findByIdAndUpdate(
      sessionId,
      {
        status: 'completed',
        endedAt: new Date(),
        totalQuestions: questions.length,
        averageScore
      },
      { new: true }
    );
  }

  static async getUserStats(userId) {
    const sessions = await Session.find({ userId });
    const questions = await Question.find({ userId });
    
    const completedSessions = sessions.filter(s => s.status === 'completed');
    const evaluatedQuestions = questions.filter(q => q.evaluation?.score);
    
    return {
      totalSessions: sessions.length,
      completedSessions: completedSessions.length,
      totalQuestions: questions.length,
      averageScore: evaluatedQuestions.length > 0
        ? evaluatedQuestions.reduce((sum, q) => sum + q.evaluation.score, 0) / evaluatedQuestions.length
        : null
    };
  }
}
