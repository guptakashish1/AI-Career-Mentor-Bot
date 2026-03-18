import { Question } from '../models/Question.js';
import { Session } from '../models/Session.js';

export class QuestionService {
  static async createQuestion(sessionId, userId, questionText) {
    const question = await Question.create({
      sessionId,
      userId,
      question: questionText
    });

    await Session.findByIdAndUpdate(sessionId, {
      $inc: { totalQuestions: 1 }
    });

    return question;
  }

  static async saveAnswer(questionId, answer) {
    return Question.findByIdAndUpdate(
      questionId,
      {
        answer,
        answeredAt: new Date()
      },
      { new: true }
    );
  }

  static async saveEvaluation(questionId, evaluation) {
    return Question.findByIdAndUpdate(
      questionId,
      {
        evaluation,
        evaluatedAt: new Date()
      },
      { new: true }
    );
  }

  static async getSessionQuestions(sessionId) {
    return Question.find({ sessionId }).sort({ askedAt: 1 });
  }

  static async getLastUnansweredQuestion(sessionId) {
    return Question.findOne({
      sessionId,
      answer: null
    }).sort({ askedAt: -1 });
  }
}
