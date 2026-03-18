import TelegramBot from 'node-telegram-bot-api';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { connectDB } from './config/database.js';
import { UserService } from './services/userService.js';
import { SessionService } from './services/sessionService.js';
import { QuestionService } from './services/questionService.js';
import { AIService } from './services/aiService.js';
import { VoiceService } from './services/voiceService.js';

dotenv.config();

// Connect to database
await connectDB();

const bot = new TelegramBot(process.env.TELEGRAM_BOT_TOKEN, { polling: true });

// Store current question IDs per chat
const currentQuestions = new Map();

// Create temp directory for audio files
const tempDir = path.join(process.cwd(), 'temp');
if (!fs.existsSync(tempDir)) {
  fs.mkdirSync(tempDir, { recursive: true });
}

// Start command
bot.onText(/\/start/, async (msg) => {
  const chatId = msg.chat.id;
  
  // Create or update user
  await UserService.findOrCreate(msg.from);
  
  bot.sendMessage(chatId, 
    '👋 Welcome to AI Career Mentor!\n\n' +
    'I can help you prepare for interviews by:\n' +
    '✅ Generating relevant interview questions\n' +
    '✅ Evaluating your answers (text or voice)\n' +
    '✅ Analyzing speech clarity & fluency 🎤\n' +
    '✅ Detecting filler words\n' +
    '✅ Providing improvement suggestions\n' +
    '✅ Tracking your progress\n\n' +
    'Commands:\n' +
    '/interview <role> - Start interview session\n' +
    '/question - Get next question\n' +
    '/evaluate - Evaluate your answer\n' +
    '/stats - View your statistics\n' +
    '/end - End current session\n' +
    '/help - Show help\n\n' +
    '💡 You can answer with text OR voice messages!'
  );
});

// Help command
bot.onText(/\/help/, (msg) => {
  const chatId = msg.chat.id;
  bot.sendMessage(chatId,
    '📚 Available Commands:\n\n' +
    '/interview <role> - Start interview session\n' +
    '/question - Get next question\n' +
    '/evaluate - Evaluate your last answer\n' +
    '/stats - View your statistics\n' +
    '/end - End current session\n' +
    '/help - Show this message\n\n' +
    '💡 How to Answer:\n' +
    '• Type your answer as text\n' +
    '• OR send a voice message 🎤\n\n' +
    '🎤 Voice messages include:\n' +
    '• Speech-to-text transcription\n' +
    '• Clarity & fluency analysis\n' +
    '• Filler word detection\n' +
    '• Communication score\n\n' +
    'Example:\n' +
    '/interview Software Engineer\n' +
    '[Send voice or text answer]\n' +
    '/evaluate'
  );
});

// Start interview session
bot.onText(/\/interview (.+)/, async (msg, match) => {
  const chatId = msg.chat.id;
  const role = match[1].trim();
  
  try {
    // Get or create user
    const user = await UserService.findOrCreate(msg.from);
    
    // End any existing active session
    const existingSession = await SessionService.getActiveSession(chatId.toString());
    if (existingSession) {
      await SessionService.endSession(existingSession._id);
    }
    
    // Create new session
    const session = await SessionService.createSession(user._id, chatId.toString(), role);
    
    await bot.sendMessage(chatId, `🎯 Starting interview for: ${role}\n\nGenerating your first question...`);
    
    // Generate first question
    const questionText = await AIService.generateQuestion(role);
    const question = await QuestionService.createQuestion(session._id, user._id, questionText);
    currentQuestions.set(chatId, question._id);
    
    await UserService.incrementQuestions(user._id);
    
    await bot.sendMessage(chatId, `❓ Question 1:\n\n${questionText}\n\nType your answer or send a voice message 🎤, then use /evaluate for feedback.`);
  } catch (error) {
    await bot.sendMessage(chatId, '❌ Error starting interview. Please try again.');
    console.error(error);
  }
});

// Generate new question
bot.onText(/\/question/, async (msg) => {
  const chatId = msg.chat.id;
  
  try {
    const session = await SessionService.getActiveSession(chatId.toString());
    
    if (!session) {
      return bot.sendMessage(chatId, '⚠️ No active session. Use /interview <role> to start.');
    }
    
    // Get previous questions
    const previousQuestions = await QuestionService.getSessionQuestions(session._id);
    const previousTexts = previousQuestions.map(q => q.question);
    
    await bot.sendMessage(chatId, '🤔 Generating next question...');
    
    const questionText = await AIService.generateQuestion(session.role, previousTexts);
    const question = await QuestionService.createQuestion(session._id, session.userId, questionText);
    currentQuestions.set(chatId, question._id);
    
    const user = await UserService.incrementQuestions(session.userId);
    
    await bot.sendMessage(chatId, 
      `❓ Question ${previousQuestions.length + 1}:\n\n${questionText}\n\nType your answer or send a voice message 🎤, then use /evaluate for feedback.`
    );
  } catch (error) {
    await bot.sendMessage(chatId, '❌ Error generating question. Please try again.');
    console.error(error);
  }
});

// Evaluate answer
bot.onText(/\/evaluate/, async (msg) => {
  const chatId = msg.chat.id;
  
  try {
    const session = await SessionService.getActiveSession(chatId.toString());
    
    if (!session) {
      return bot.sendMessage(chatId, '⚠️ No active session. Use /interview <role> to start.');
    }
    
    const questionId = currentQuestions.get(chatId);
    if (!questionId) {
      return bot.sendMessage(chatId, '⚠️ No question to evaluate. Use /question to get one.');
    }
    
    const question = await QuestionService.getLastUnansweredQuestion(session._id);
    
    if (!question || !question.answer) {
      return bot.sendMessage(chatId, '⚠️ No answer to evaluate. Please answer the question first.');
    }
    
    await bot.sendMessage(chatId, '🤔 Evaluating your answer...');
    
    const evaluation = await AIService.evaluateAnswer(session.role, question.question, question.answer);
    await QuestionService.saveEvaluation(question._id, evaluation);
    
    const feedbackMessage = 
      `📊 EVALUATION\n\n` +
      `Score: ${evaluation.score}/10\n\n` +
      `✅ STRENGTHS:\n${evaluation.strengths.map(s => `• ${s}`).join('\n')}\n\n` +
      `📈 AREAS FOR IMPROVEMENT:\n${evaluation.improvements.map(i => `• ${i}`).join('\n')}\n\n` +
      `💡 SUGGESTED ANSWER:\n${evaluation.suggestedAnswer}\n\n` +
      `Use /question for next question or /end to finish.`;
    
    await bot.sendMessage(chatId, feedbackMessage);
  } catch (error) {
    await bot.sendMessage(chatId, '❌ Error evaluating answer. Please try again.');
    console.error(error);
  }
});

// Stats command
bot.onText(/\/stats/, async (msg) => {
  const chatId = msg.chat.id;
  
  try {
    const user = await UserService.findOrCreate(msg.from);
    const stats = await SessionService.getUserStats(user._id);
    const voiceStats = await VoiceService.getUserVoiceStats(user._id);
    
    let message = 
      `📊 YOUR STATISTICS\n\n` +
      `📝 TEXT ANSWERS:\n` +
      `Total Sessions: ${stats.totalSessions}\n` +
      `Completed: ${stats.completedSessions}\n` +
      `Total Questions: ${stats.totalQuestions}\n` +
      `Average Score: ${stats.averageScore ? stats.averageScore.toFixed(1) + '/10' : 'N/A'}\n`;
    
    if (voiceStats) {
      message += 
        `\n🎤 VOICE ANSWERS:\n` +
        `Total Voice Responses: ${voiceStats.totalVoiceAnswers}\n` +
        `Avg Clarity Score: ${voiceStats.avgClarityScore}/100\n` +
        `Avg Speaking Rate: ${voiceStats.avgWPM} WPM\n` +
        `Avg Filler Words: ${voiceStats.avgFillerPercentage}%\n`;
    }
    
    message += `\nKeep practicing to improve! 💪`;
    
    await bot.sendMessage(chatId, message);
  } catch (error) {
    await bot.sendMessage(chatId, '❌ Error fetching statistics.');
    console.error(error);
  }
});

// End session
bot.onText(/\/end/, async (msg) => {
  const chatId = msg.chat.id;
  
  try {
    const session = await SessionService.getActiveSession(chatId.toString());
    
    if (!session) {
      return bot.sendMessage(chatId, '⚠️ No active session to end.');
    }
    
    const completedSession = await SessionService.endSession(session._id);
    await UserService.updateStats(session.userId, true);
    currentQuestions.delete(chatId);
    
    const message = 
      `✅ Interview session completed!\n\n` +
      `Role: ${completedSession.role}\n` +
      `Questions: ${completedSession.totalQuestions}\n` +
      `Average Score: ${completedSession.averageScore ? completedSession.averageScore.toFixed(1) + '/10' : 'N/A'}\n\n` +
      `Great job! Use /interview <role> to start a new session.`;
    
    await bot.sendMessage(chatId, message);
  } catch (error) {
    await bot.sendMessage(chatId, '❌ Error ending session.');
    console.error(error);
  }
});

// Handle voice messages
bot.on('voice', async (msg) => {
  const chatId = msg.chat.id;
  
  try {
    const session = await SessionService.getActiveSession(chatId.toString());
    const questionId = currentQuestions.get(chatId);
    
    if (!session || !questionId) {
      return bot.sendMessage(chatId, '⚠️ Please start an interview session first with /interview <role>');
    }
    
    await bot.sendMessage(chatId, '🎤 Processing voice message...');
    
    // Download voice file
    const fileId = msg.voice.file_id;
    const file = await bot.getFile(fileId);
    const fileUrl = `https://api.telegram.org/file/bot${process.env.TELEGRAM_BOT_TOKEN}/${file.file_path}`;
    
    // Download to temp file
    const tempFilePath = path.join(tempDir, `${chatId}_${Date.now()}.ogg`);
    const response = await fetch(fileUrl);
    const buffer = await response.arrayBuffer();
    fs.writeFileSync(tempFilePath, Buffer.from(buffer));
    
    // Get question details
    const question = await QuestionService.getLastUnansweredQuestion(session._id);
    
    if (!question) {
      fs.unlinkSync(tempFilePath);
      return bot.sendMessage(chatId, '⚠️ No active question found.');
    }
    
    // Process voice answer
    const voiceAnswer = await VoiceService.processVoiceAnswer(
      question._id,
      session.userId,
      tempFilePath,
      session.role,
      question.question
    );
    
    // Save transcription as text answer
    await QuestionService.saveAnswer(question._id, voiceAnswer.transcription.text);
    
    // Send results
    const message = 
      `🎤 VOICE ANALYSIS\n\n` +
      `📝 Transcription:\n"${voiceAnswer.transcription.text}"\n\n` +
      `📊 SPEECH METRICS:\n` +
      `• Words: ${voiceAnswer.analysis.totalWords}\n` +
      `• Duration: ${voiceAnswer.analysis.duration}s\n` +
      `• Speaking Rate: ${voiceAnswer.analysis.wordsPerMinute} WPM\n` +
      `• Clarity Score: ${voiceAnswer.analysis.clarityScore}/100\n` +
      `• Fluency: ${voiceAnswer.analysis.fluencyRating}\n\n` +
      `🗣️ FILLER WORDS (${voiceAnswer.analysis.totalFillers} total, ${voiceAnswer.analysis.fillerPercentage}%):\n` +
      `${voiceAnswer.analysis.fillerWords.map(([word, count]) => `• "${word}": ${count}x`).join('\n') || '• None detected!'}\n\n` +
      `${voiceAnswer.feedback}\n\n` +
      `Use /evaluate for content evaluation or /question for next question.`;
    
    await bot.sendMessage(chatId, message);
    
  } catch (error) {
    console.error('Error processing voice:', error);
    await bot.sendMessage(chatId, '❌ Error processing voice message. Please try again or type your answer.');
  }
});

// Handle regular messages as answers
bot.on('message', async (msg) => {
  const chatId = msg.chat.id;
  const text = msg.text;
  
  // Ignore commands and voice messages
  if (text?.startsWith('/') || msg.voice) return;
  
  try {
    const session = await SessionService.getActiveSession(chatId.toString());
    const questionId = currentQuestions.get(chatId);
    
    if (session && questionId) {
      await QuestionService.saveAnswer(questionId, text);
      bot.sendMessage(chatId, '✅ Answer recorded! Use /evaluate to get feedback or /question for next question.');
    }
  } catch (error) {
    console.error('Error saving answer:', error);
  }
});

console.log('🤖 Bot is running...');
