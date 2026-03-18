import OpenAI from 'openai';

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export class AIService {
  static async generateQuestion(role, previousQuestions = []) {
    const systemPrompt = `You are an expert technical interviewer with 15+ years of experience hiring for ${role} positions at top tech companies (Google, Meta, Amazon).

Your goal: Generate ONE challenging but fair interview question that:
- Tests real-world problem-solving skills
- Is appropriate for mid to senior level candidates
- Covers different aspects: technical skills, system design, behavioral, or situational
- Avoids repetition of previous questions

Question types to rotate:
1. Technical/Coding problems
2. System design scenarios
3. Behavioral (STAR method)
4. Problem-solving scenarios
5. Domain-specific knowledge`;

    const userPrompt = `Generate interview question #${previousQuestions.length + 1} for ${role}.
${previousQuestions.length > 0 ? `\nPrevious questions asked:\n${previousQuestions.map((q, i) => `${i + 1}. ${q}`).join('\n')}` : ''}

Provide ONLY the question text, no preamble or explanation.`;

    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      temperature: 0.8,
      max_tokens: 300
    });

    return response.choices[0].message.content.trim();
  }

  static async evaluateAnswer(role, question, answer) {
    const systemPrompt = `You are a senior technical interviewer evaluating candidates for ${role} positions.

Evaluation criteria:
1. Technical accuracy and depth
2. Communication clarity
3. Problem-solving approach
4. Real-world applicability
5. Completeness of answer

Provide constructive, encouraging feedback that helps candidates improve.`;

    const userPrompt = `Evaluate this interview response:

ROLE: ${role}
QUESTION: ${question}
CANDIDATE'S ANSWER: ${answer}

Provide evaluation in this EXACT format:

SCORE: [X/10]

STRENGTHS:
• [Strength 1]
• [Strength 2]
• [Strength 3]

AREAS FOR IMPROVEMENT:
• [Improvement 1]
• [Improvement 2]
• [Improvement 3]

SUGGESTED BETTER ANSWER:
[Provide a concise, improved version of the answer that demonstrates best practices]

OVERALL FEEDBACK:
[2-3 sentences of encouraging, actionable feedback]`;

    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      temperature: 0.7,
      max_tokens: 800
    });

    const evaluation = response.choices[0].message.content.trim();
    return this.parseEvaluation(evaluation);
  }

  static parseEvaluation(evaluationText) {
    const scoreMatch = evaluationText.match(/SCORE:\s*(\d+)/i);
    const score = scoreMatch ? parseInt(scoreMatch[1]) : null;

    const strengthsMatch = evaluationText.match(/STRENGTHS:(.*?)(?=AREAS FOR IMPROVEMENT:|$)/is);
    const strengths = strengthsMatch 
      ? strengthsMatch[1].split('•').filter(s => s.trim()).map(s => s.trim())
      : [];

    const improvementsMatch = evaluationText.match(/AREAS FOR IMPROVEMENT:(.*?)(?=SUGGESTED BETTER ANSWER:|$)/is);
    const improvements = improvementsMatch
      ? improvementsMatch[1].split('•').filter(s => s.trim()).map(s => s.trim())
      : [];

    const suggestedMatch = evaluationText.match(/SUGGESTED BETTER ANSWER:(.*?)(?=OVERALL FEEDBACK:|$)/is);
    const suggestedAnswer = suggestedMatch ? suggestedMatch[1].trim() : '';

    return {
      score,
      strengths,
      improvements,
      suggestedAnswer,
      fullFeedback: evaluationText
    };
  }
}
