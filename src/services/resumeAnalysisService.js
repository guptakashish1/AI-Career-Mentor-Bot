import OpenAI from 'openai';

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export class ResumeAnalysisService {
  static async analyzeResume(resumeText) {
    const prompt = `Analyze this resume and provide detailed feedback:

${resumeText}

Provide analysis in this format:

OVERALL SCORE: [X/10]

WEAK BULLET POINTS:
• [Bullet 1] - [Why it's weak]
• [Bullet 2] - [Why it's weak]

IMPROVED VERSIONS:
• [Original] → [Improved with metrics]
• [Original] → [Improved with metrics]

MISSING ELEMENTS:
• [Element 1]
• [Element 2]

QUANTIFICATION OPPORTUNITIES:
• [Where to add numbers/metrics]
• [Where to add numbers/metrics]

ACTION ITEMS:
• [Specific improvement 1]
• [Specific improvement 2]
• [Specific improvement 3]`;

    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      max_tokens: 1000
    });

    return this.parseResumeAnalysis(response.choices[0].message.content);
  }

  static parseResumeAnalysis(text) {
    const scoreMatch = text.match(/OVERALL SCORE:\s*(\d+)/i);
    
    return {
      score: scoreMatch ? parseInt(scoreMatch[1]) : 5,
      fullAnalysis: text,
      timestamp: new Date()
    };
  }

  static async improveResumeBullet(bullet) {
    const prompt = `Improve this resume bullet point by adding quantified metrics and impact:

Original: "${bullet}"

Provide 3 improved versions with:
- Quantified metrics (numbers, percentages, time saved)
- Clear impact/results
- Action verbs
- Technical specifics

Format:
1. [Improved version 1]
2. [Improved version 2]
3. [Improved version 3]`;

    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.8,
      max_tokens: 300
    });

    return response.choices[0].message.content;
  }

  static detectWeakBullets(resumeText) {
    const bullets = resumeText.match(/[•\-\*]\s*(.+)/g) || [];
    
    const weakPatterns = {
      noMetrics: /^(?!.*\d).*$/,
      vague: /(responsible for|worked on|helped with|involved in)/i,
      passive: /(was|were|been)/i,
      noImpact: /^(?!.*(improv|increas|reduc|optim|enhanc|achiev)).*$/i
    };

    return bullets.filter(bullet => {
      return Object.values(weakPatterns).some(pattern => pattern.test(bullet));
    }).slice(0, 5);
  }

  static async generateResumeQuestions(resumeText, role) {
    const prompt = `Based on this resume, generate 5 targeted interview questions for a ${role} position:

${resumeText}

Questions should:
- Target specific projects/experiences mentioned
- Test depth of knowledge
- Probe for details and metrics
- Challenge claims made

Format:
1. [Question about specific project]
2. [Question about technical skill]
3. [Question about achievement]
4. [Question about challenge]
5. [Question about impact]`;

    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.8,
      max_tokens: 500
    });

    return response.choices[0].message.content;
  }
}
