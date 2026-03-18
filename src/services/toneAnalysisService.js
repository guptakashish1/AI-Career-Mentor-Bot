import OpenAI from 'openai';

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export class ToneAnalysisService {
  static async analyzeTone(text) {
    const prompt = `Analyze the tone and confidence level of this interview answer:

"${text}"

Provide analysis in this format:

TONE: [Confident/Nervous/Defensive/Overconfident/Balanced]

CONFIDENCE_SCORE: [1-10]

INDICATORS:
• [Indicator 1]
• [Indicator 2]
• [Indicator 3]

RECOMMENDATIONS:
• [Recommendation 1]
• [Recommendation 2]`;

    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      max_tokens: 400
    });

    return this.parseToneAnalysis(response.choices[0].message.content);
  }

  static parseToneAnalysis(text) {
    const toneMatch = text.match(/TONE:\s*(\w+)/i);
    const scoreMatch = text.match(/CONFIDENCE_SCORE:\s*(\d+)/i);

    return {
      tone: toneMatch ? toneMatch[1] : 'Unknown',
      confidenceScore: scoreMatch ? parseInt(scoreMatch[1]) : 5,
      fullAnalysis: text
    };
  }

  static analyzeTextPatterns(text) {
    const patterns = {
      hedging: /(i think|maybe|perhaps|possibly|probably|might|could be)/gi,
      certainty: /(definitely|certainly|absolutely|clearly|obviously)/gi,
      filler: /(um|uh|like|you know|basically|actually)/gi,
      technical: /\b[A-Z]{2,}\b|\b\w+\.\w+\b/g, // Acronyms and technical terms
      questions: /\?/g
    };

    const hedgingCount = (text.match(patterns.hedging) || []).length;
    const certaintyCount = (text.match(patterns.certainty) || []).length;
    const fillerCount = (text.match(patterns.filler) || []).length;
    const technicalCount = (text.match(patterns.technical) || []).length;
    const questionCount = (text.match(patterns.questions) || []).length;

    const wordCount = text.split(/\s+/).length;

    return {
      hedgingRatio: (hedgingCount / wordCount) * 100,
      certaintyRatio: (certaintyRatio / wordCount) * 100,
      fillerRatio: (fillerCount / wordCount) * 100,
      technicalDensity: (technicalCount / wordCount) * 100,
      questionRatio: (questionCount / wordCount) * 100,
      predictedTone: this.predictTone(hedgingCount, certaintyCount, fillerCount)
    };
  }

  static predictTone(hedging, certainty, filler) {
    if (certainty > hedging * 2 && filler < 3) return 'Confident';
    if (certainty > hedging * 3) return 'Overconfident';
    if (hedging > certainty * 2 || filler > 5) return 'Nervous';
    if (hedging > 3 && certainty > 3) return 'Defensive';
    return 'Balanced';
  }
}
