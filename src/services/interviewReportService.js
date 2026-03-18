import OpenAI from 'openai';
import { Question } from '../models/Question.js';
import { VoiceAnswer } from '../models/VoiceAnswer.js';

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export class InterviewReportService {
  static async generateFullReport(sessionId, userId, role) {
    // Get all questions and answers
    const questions = await Question.find({ sessionId })
      .sort({ askedAt: 1 });
    
    const voiceAnswers = await VoiceAnswer.find({ 
      questionId: { $in: questions.map(q => q._id) }
    });

    // Analyze performance
    const analysis = this.analyzePerformance(questions, voiceAnswers);
    
    // Generate AI insights
    const insights = await this.generateAIInsights(questions, role, analysis);
    
    // Create improvement roadmap
    const roadmap = this.createRoadmap(analysis, role);
    
    // Generate study resources
    const resources = this.generateResources(analysis.weakAreas, role);

    return {
      sessionSummary: {
        role,
        totalQuestions: questions.length,
        averageScore: analysis.averageScore,
        duration: analysis.duration,
        completedAt: new Date()
      },
      transcript: this.formatTranscript(questions),
      performanceAnalysis: analysis,
      aiInsights: insights,
      improvementRoadmap: roadmap,
      studyResources: resources,
      placementReadinessScore: this.calculateReadinessScore(analysis)
    };
  }

  static analyzePerformance(questions, voiceAnswers) {
    const scores = questions
      .filter(q => q.evaluation?.score)
      .map(q => q.evaluation.score);

    const averageScore = scores.length > 0
      ? scores.reduce((a, b) => a + b, 0) / scores.length
      : 0;

    // Identify weak areas
    const weakQuestions = questions.filter(q => 
      q.evaluation?.score && q.evaluation.score < 6
    );

    const weakAreas = this.identifyWeakAreas(weakQuestions);
    const strongAreas = this.identifyStrongAreas(
      questions.filter(q => q.evaluation?.score >= 8)
    );

    // Voice analysis
    const voiceMetrics = voiceAnswers.length > 0 ? {
      avgClarityScore: voiceAnswers.reduce((sum, v) => 
        sum + (v.analysis?.clarityScore || 0), 0) / voiceAnswers.length,
      avgFillerPercentage: voiceAnswers.reduce((sum, v) => 
        sum + parseFloat(v.analysis?.fillerPercentage || 0), 0) / voiceAnswers.length,
      avgWPM: voiceAnswers.reduce((sum, v) => 
        sum + (v.analysis?.wordsPerMinute || 0), 0) / voiceAnswers.length
    } : null;

    return {
      averageScore: averageScore.toFixed(1),
      totalQuestions: questions.length,
      weakAreas,
      strongAreas,
      voiceMetrics,
      scoreDistribution: this.getScoreDistribution(scores),
      duration: this.calculateDuration(questions)
    };
  }

  static identifyWeakAreas(weakQuestions) {
    const topics = {
      'System Design': /system|design|architect|scale|distribut/i,
      'Data Structures': /array|tree|graph|hash|linked.?list|stack|queue/i,
      'Algorithms': /algorithm|complexity|sort|search|dynamic.?program/i,
      'Databases': /database|sql|nosql|query|index|transaction/i,
      'APIs': /api|rest|graphql|endpoint|http/i,
      'Behavioral': /tell me|describe|experience|situation|conflict/i,
      'Problem Solving': /problem|solution|approach|debug|optimize/i
    };

    const weakTopics = {};
    weakQuestions.forEach(q => {
      Object.entries(topics).forEach(([topic, regex]) => {
        if (regex.test(q.question)) {
          weakTopics[topic] = (weakTopics[topic] || 0) + 1;
        }
      });
    });

    return Object.entries(weakTopics)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([topic]) => topic);
  }

  static identifyStrongAreas(strongQuestions) {
    const topics = {
      'System Design': /system|design|architect|scale|distribut/i,
      'Data Structures': /array|tree|graph|hash|linked.?list|stack|queue/i,
      'Algorithms': /algorithm|complexity|sort|search|dynamic.?program/i,
      'Databases': /database|sql|nosql|query|index|transaction/i,
      'APIs': /api|rest|graphql|endpoint|http/i,
      'Behavioral': /tell me|describe|experience|situation|conflict/i
    };

    const strongTopics = {};
    strongQuestions.forEach(q => {
      Object.entries(topics).forEach(([topic, regex]) => {
        if (regex.test(q.question)) {
          strongTopics[topic] = (strongTopics[topic] || 0) + 1;
        }
      });
    });

    return Object.entries(strongTopics)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([topic]) => topic);
  }

  static getScoreDistribution(scores) {
    return {
      excellent: scores.filter(s => s >= 9).length,
      good: scores.filter(s => s >= 7 && s < 9).length,
      average: scores.filter(s => s >= 5 && s < 7).length,
      poor: scores.filter(s => s < 5).length
    };
  }

  static calculateDuration(questions) {
    if (questions.length < 2) return 0;
    const start = questions[0].askedAt;
    const end = questions[questions.length - 1].evaluatedAt || questions[questions.length - 1].askedAt;
    return Math.round((end - start) / 1000 / 60); // minutes
  }

  static formatTranscript(questions) {
    return questions.map((q, i) => ({
      number: i + 1,
      question: q.question,
      answer: q.answer || '[No answer provided]',
      score: q.evaluation?.score || 'N/A',
      timestamp: q.askedAt
    }));
  }

  static async generateAIInsights(questions, role, analysis) {
    const prompt = `As a senior career coach, analyze this interview performance:

Role: ${role}
Questions Answered: ${questions.length}
Average Score: ${analysis.averageScore}/10
Weak Areas: ${analysis.weakAreas.join(', ')}
Strong Areas: ${analysis.strongAreas.join(', ')}

Provide insights in this format:

KEY STRENGTHS:
• [Strength 1]
• [Strength 2]

CRITICAL GAPS:
• [Gap 1]
• [Gap 2]

NEXT STEPS:
• [Action 1]
• [Action 2]

INTERVIEW READINESS:
[Assessment paragraph]`;

    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      max_tokens: 500
    });

    return response.choices[0].message.content;
  }

  static createRoadmap(analysis, role) {
    const weeks = 4;
    const roadmap = [];

    analysis.weakAreas.forEach((area, index) => {
      roadmap.push({
        week: index + 1,
        focus: area,
        goals: this.getWeeklyGoals(area, role),
        resources: this.getTopicResources(area)
      });
    });

    return roadmap;
  }

  static getWeeklyGoals(area, role) {
    const goals = {
      'System Design': [
        'Study 3 system design patterns',
        'Complete 2 design problems',
        'Review scalability concepts'
      ],
      'Data Structures': [
        'Master 2 new data structures',
        'Solve 10 related problems',
        'Understand time/space complexity'
      ],
      'Algorithms': [
        'Learn 2 algorithm patterns',
        'Solve 15 coding problems',
        'Practice complexity analysis'
      ],
      'Databases': [
        'Study indexing strategies',
        'Practice query optimization',
        'Learn transaction management'
      ],
      'Behavioral': [
        'Prepare 5 STAR stories',
        'Practice with mock interviews',
        'Record and review answers'
      ]
    };

    return goals[area] || ['Study fundamentals', 'Practice problems', 'Review concepts'];
  }

  static getTopicResources(area) {
    const resources = {
      'System Design': [
        'System Design Primer (GitHub)',
        'Designing Data-Intensive Applications',
        'Grokking System Design Interview'
      ],
      'Data Structures': [
        'LeetCode Data Structures',
        'GeeksforGeeks DS Guide',
        'Cracking the Coding Interview'
      ],
      'Algorithms': [
        'LeetCode Patterns',
        'Introduction to Algorithms (CLRS)',
        'AlgoExpert'
      ]
    };

    return resources[area] || ['Online tutorials', 'Practice platforms', 'Documentation'];
  }

  static generateResources(weakAreas, role) {
    return weakAreas.map(area => ({
      topic: area,
      studyLinks: this.getTopicResources(area),
      practiceProblems: `LeetCode ${area} tag`,
      estimatedTime: '1-2 weeks'
    }));
  }

  static calculateReadinessScore(analysis) {
    let score = 0;

    // Base score from average
    score += parseFloat(analysis.averageScore) * 6; // Max 60 points

    // Bonus for consistency
    const dist = analysis.scoreDistribution;
    if (dist.excellent > dist.poor) score += 10;
    if (dist.good + dist.excellent > analysis.totalQuestions / 2) score += 10;

    // Voice metrics bonus
    if (analysis.voiceMetrics) {
      if (analysis.voiceMetrics.avgClarityScore > 80) score += 10;
      if (analysis.voiceMetrics.avgFillerPercentage < 5) score += 5;
      if (analysis.voiceMetrics.avgWPM >= 120 && analysis.voiceMetrics.avgWPM <= 160) score += 5;
    }

    return Math.min(Math.round(score), 100);
  }
}
