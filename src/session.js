export class InterviewSession {
  constructor(role, openai) {
    this.role = role;
    this.openai = openai;
    this.questions = [];
    this.currentQuestion = null;
    this.lastAnswer = null;
    this.questionCount = 0;
  }

  async generateQuestion() {
    this.questionCount++;
    
    const prompt = `You are an expert interviewer for ${this.role} positions. 
Generate a relevant interview question (question #${this.questionCount}).
${this.questions.length > 0 ? 'Previous questions: ' + this.questions.join(', ') : ''}
Provide only the question, no additional text.`;

    const response = await this.openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.8,
    });

    this.currentQuestion = response.choices[0].message.content.trim();
    this.questions.push(this.currentQuestion);
    return this.currentQuestion;
  }

  async evaluateAnswer() {
    const prompt = `You are an expert interviewer evaluating a candidate for ${this.role}.

Question: ${this.currentQuestion}
Candidate's Answer: ${this.lastAnswer}

Provide a structured evaluation with:
1. Score (1-10)
2. Strengths
3. Areas for improvement
4. Suggested better answer

Format your response in a clear, encouraging way using markdown.`;

    const response = await this.openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
    });

    return response.choices[0].message.content.trim();
  }
}
