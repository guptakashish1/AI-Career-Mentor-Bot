import OpenAI from 'openai';
import fs from 'fs';
import path from 'path';

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export class SpeechService {
  static async transcribeAudio(audioPath) {
    try {
      const audioFile = fs.createReadStream(audioPath);
      
      const transcription = await openai.audio.transcriptions.create({
        file: audioFile,
        model: 'whisper-1',
        language: 'en',
        response_format: 'verbose_json',
        timestamp_granularities: ['word']
      });

      return {
        text: transcription.text,
        duration: transcription.duration,
        words: transcription.words || []
      };
    } finally {
      // Clean up audio file
      if (fs.existsSync(audioPath)) {
        fs.unlinkSync(audioPath);
      }
    }
  }

  static analyzeSpeech(transcription) {
    const text = transcription.text.toLowerCase();
    const words = text.split(/\s+/).filter(w => w.length > 0);
    const totalWords = words.length;

    // Detect filler words
    const fillerWords = {
      'um': 0, 'umm': 0, 'uh': 0, 'uhh': 0,
      'like': 0, 'you know': 0, 'basically': 0,
      'actually': 0, 'literally': 0, 'sort of': 0,
      'kind of': 0, 'i mean': 0, 'right': 0,
      'so': 0, 'well': 0, 'just': 0
    };

    // Count filler words
    Object.keys(fillerWords).forEach(filler => {
      const regex = new RegExp(`\\b${filler}\\b`, 'gi');
      const matches = text.match(regex);
      fillerWords[filler] = matches ? matches.length : 0;
    });

    const totalFillers = Object.values(fillerWords).reduce((a, b) => a + b, 0);
    const fillerPercentage = totalWords > 0 ? (totalFillers / totalWords) * 100 : 0;

    // Calculate speech metrics
    const duration = transcription.duration || 0;
    const wordsPerMinute = duration > 0 ? (totalWords / duration) * 60 : 0;

    // Detect pauses (if word timestamps available)
    const longPauses = this.detectPauses(transcription.words);

    // Calculate clarity score
    const clarityScore = this.calculateClarityScore({
      fillerPercentage,
      wordsPerMinute,
      totalWords,
      longPauses: longPauses.length
    });

    return {
      totalWords,
      duration: Math.round(duration),
      wordsPerMinute: Math.round(wordsPerMinute),
      fillerWords: Object.entries(fillerWords)
        .filter(([_, count]) => count > 0)
        .sort((a, b) => b[1] - a[1]),
      totalFillers,
      fillerPercentage: fillerPercentage.toFixed(1),
      longPauses: longPauses.length,
      clarityScore,
      fluencyRating: this.getFluencyRating(clarityScore)
    };
  }

  static detectPauses(words) {
    if (!words || words.length < 2) return [];
    
    const pauses = [];
    for (let i = 1; i < words.length; i++) {
      const gap = words[i].start - words[i - 1].end;
      if (gap > 1.5) { // Pause longer than 1.5 seconds
        pauses.push({
          position: i,
          duration: gap.toFixed(1)
        });
      }
    }
    return pauses;
  }

  static calculateClarityScore(metrics) {
    let score = 100;

    // Deduct for filler words (max -30 points)
    const fillerPenalty = Math.min(metrics.fillerPercentage * 3, 30);
    score -= fillerPenalty;

    // Deduct for speaking too fast or too slow (max -20 points)
    if (metrics.wordsPerMinute < 120) {
      score -= (120 - metrics.wordsPerMinute) / 5;
    } else if (metrics.wordsPerMinute > 180) {
      score -= (metrics.wordsPerMinute - 180) / 5;
    }

    // Deduct for long pauses (max -15 points)
    score -= Math.min(metrics.longPauses * 5, 15);

    // Deduct for very short answers (max -15 points)
    if (metrics.totalWords < 30) {
      score -= (30 - metrics.totalWords) / 2;
    }

    return Math.max(Math.round(score), 0);
  }

  static getFluencyRating(score) {
    if (score >= 90) return 'Excellent';
    if (score >= 80) return 'Very Good';
    if (score >= 70) return 'Good';
    if (score >= 60) return 'Fair';
    if (score >= 50) return 'Needs Improvement';
    return 'Poor';
  }

  static async generateSpeechFeedback(transcription, analysis, role, question) {
    const prompt = `You are a professional communication coach evaluating a candidate's spoken interview response.

ROLE: ${role}
QUESTION: ${question}
TRANSCRIBED ANSWER: ${transcription.text}

SPEECH METRICS:
- Words: ${analysis.totalWords}
- Duration: ${analysis.duration}s
- Speaking Rate: ${analysis.wordsPerMinute} WPM
- Filler Words: ${analysis.totalFillers} (${analysis.fillerPercentage}%)
- Long Pauses: ${analysis.longPauses}
- Clarity Score: ${analysis.clarityScore}/100

Provide feedback in this format:

COMMUNICATION SCORE: [X/10]

STRENGTHS:
• [Communication strength 1]
• [Communication strength 2]

AREAS TO IMPROVE:
• [Improvement 1]
• [Improvement 2]

TIPS:
• [Actionable tip 1]
• [Actionable tip 2]

Keep feedback encouraging and actionable.`;

    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      max_tokens: 500
    });

    return response.choices[0].message.content.trim();
  }
}
