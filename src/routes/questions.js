import express from 'express';
import OpenAI from 'openai';
import dotenv from 'dotenv';
dotenv.config();

const router = express.Router();
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const ROLE_QUESTION_CONFIG = {
  'Software Engineer':       { technical: 3, coding: 2, behavioral: 2, system_design: 1 },
  'Frontend Developer':      { technical: 3, coding: 2, behavioral: 2, system_design: 1 },
  'Backend Developer':       { technical: 3, coding: 2, behavioral: 2, system_design: 1 },
  'Full Stack Developer':    { technical: 2, coding: 2, behavioral: 2, system_design: 2 },
  'Data Scientist':          { technical: 3, coding: 2, behavioral: 2, system_design: 1 },
  'Data Analyst':            { technical: 3, coding: 1, behavioral: 3, system_design: 1 },
  'Machine Learning Engineer': { technical: 3, coding: 2, behavioral: 2, system_design: 1 },
  'DevOps Engineer':         { technical: 3, coding: 1, behavioral: 2, system_design: 2 },
  'Product Manager':         { technical: 1, coding: 0, behavioral: 4, system_design: 2 },
  'UI/UX Designer':          { technical: 2, coding: 0, behavioral: 4, system_design: 1 },
  'QA Engineer':             { technical: 3, coding: 2, behavioral: 2, system_design: 1 },
  'Business Analyst':        { technical: 2, coding: 0, behavioral: 4, system_design: 1 },
};

// POST /api/questions/generate
router.post('/generate', async (req, res) => {
  const { role, previousQuestions = [] } = req.body;

  if (!role) {
    return res.status(400).json({ error: 'Role is required' });
  }

  const config = ROLE_QUESTION_CONFIG[role] || { technical: 3, coding: 2, behavioral: 2, system_design: 1 };

  try {
    const allQuestions = [];

    // Generate each question type in parallel
    const tasks = [];

    if (config.technical > 0) {
      tasks.push(generateQuestions(role, 'technical', config.technical, previousQuestions));
    }
    if (config.coding > 0) {
      // Always generate exactly 2 coding questions
      tasks.push(generateQuestions(role, 'coding', 2, previousQuestions));
    }
    if (config.behavioral > 0) {
      tasks.push(generateQuestions(role, 'behavioral', config.behavioral, previousQuestions));
    }
    if (config.system_design > 0) {
      tasks.push(generateQuestions(role, 'system_design', config.system_design, previousQuestions));
    }

    const results = await Promise.all(tasks);
    results.forEach(qs => allQuestions.push(...qs));

    res.json({ role, questions: allQuestions, total: allQuestions.length });
  } catch (error) {
    console.error('Question generation error:', error);
    res.status(500).json({ error: 'Failed to generate questions' });
  }
});

async function generateQuestions(role, type, count, previousQuestions) {
  const typeDescriptions = {
    technical: 'technical knowledge and concepts',
    coding: 'coding problems with clear problem statements (include expected input/output)',
    behavioral: 'behavioral scenarios using STAR method (Situation, Task, Action, Result)',
    system_design: 'system design and architecture'
  };

  const prompt = `Generate exactly ${count} ${type} interview question(s) for a ${role} position.
Focus on: ${typeDescriptions[type]}
${previousQuestions.length > 0 ? `Avoid repeating these: ${previousQuestions.slice(-5).join('; ')}` : ''}

Return ONLY a valid JSON array like:
[
  {
    "type": "${type}",
    "difficulty": "medium",
    "question": "question text here",
    "hint": "brief hint or what to look for in answer"
  }
]`;

  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [{ role: 'user', content: prompt }],
    temperature: 0.8,
    max_tokens: 800
  });

  const content = response.choices[0].message.content.trim();
  const jsonMatch = content.match(/\[[\s\S]*\]/);
  if (!jsonMatch) return [];

  return JSON.parse(jsonMatch[0]);
}

// POST /api/questions/evaluate
router.post('/evaluate', async (req, res) => {
  const { role, question, answer, type } = req.body;

  if (!role || !question || !answer) {
    return res.status(400).json({ error: 'role, question, and answer are required' });
  }

  try {
    const prompt = `You are a senior ${role} interviewer. Evaluate this answer:

Question (${type || 'general'}): ${question}
Answer: ${answer}

Respond with ONLY valid JSON:
{
  "score": <1-10>,
  "strengths": ["strength1", "strength2"],
  "improvements": ["improvement1", "improvement2"],
  "suggestedAnswer": "brief ideal answer",
  "tone": "Confident|Nervous|Defensive|Overconfident",
  "overallFeedback": "2-3 sentence summary"
}`;

    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      max_tokens: 600
    });

    const content = response.choices[0].message.content.trim();
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('Invalid response format');

    res.json(JSON.parse(jsonMatch[0]));
  } catch (error) {
    console.error('Evaluation error:', error);
    res.status(500).json({ error: 'Failed to evaluate answer' });
  }
});

export default router;
