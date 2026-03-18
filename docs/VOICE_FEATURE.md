# Voice Answer Feature Documentation

## Overview

The AI Career Mentor bot now supports voice message answers with comprehensive speech analysis including:
- Speech-to-text transcription (Whisper API)
- Clarity and fluency scoring
- Filler word detection
- Speaking rate analysis
- Communication feedback

## Features

### 1. Speech-to-Text Transcription
- Uses OpenAI Whisper API for accurate transcription
- Supports multiple languages (optimized for English)
- Word-level timestamps for detailed analysis

### 2. Speech Analysis Metrics

#### Speaking Rate
- Calculates words per minute (WPM)
- Optimal range: 120-180 WPM
- Too slow (<120): May indicate uncertainty
- Too fast (>180): May reduce clarity

#### Filler Word Detection
Detects common filler words:
- **Verbal fillers**: um, umm, uh, uhh
- **Discourse markers**: like, you know, basically, actually
- **Hedges**: sort of, kind of, I mean
- **Overused words**: literally, just, well, so, right

#### Pause Detection
- Identifies pauses longer than 1.5 seconds
- Helps identify hesitation points
- Useful for improving flow

#### Clarity Score (0-100)
Calculated based on:
- Filler word percentage (max -30 points)
- Speaking rate deviation (max -20 points)
- Long pauses (max -15 points)
- Answer length (max -15 points)

### 3. Fluency Rating
- **Excellent** (90-100): Professional, clear communication
- **Very Good** (80-89): Strong communication skills
- **Good** (70-79): Competent with minor issues
- **Fair** (60-69): Needs some improvement
- **Needs Improvement** (50-59): Significant issues
- **Poor** (<50): Major communication problems

### 4. AI-Powered Feedback
- Communication score (1-10)
- Specific strengths identified
- Actionable improvement areas
- Practical tips for better communication

## Usage

### For Users

1. Start an interview session:
```
/interview Software Engineer
```

2. Receive a question from the bot

3. Record and send a voice message (instead of typing)

4. Bot automatically:
   - Transcribes your speech
   - Analyzes communication metrics
   - Detects filler words
   - Provides detailed feedback

5. Use `/evaluate` for content evaluation (optional)

### Sample Output

```
🎤 VOICE ANALYSIS

📝 Transcription:
"REST uses multiple endpoints for different resources while GraphQL uses a single endpoint..."

📊 SPEECH METRICS:
• Words: 87
• Duration: 45s
• Speaking Rate: 116 WPM
• Clarity Score: 78/100
• Fluency: Good

🗣️ FILLER WORDS (5 total, 5.7%):
• "um": 2x
• "like": 2x
• "basically": 1x

COMMUNICATION SCORE: 7/10

STRENGTHS:
• Clear articulation and steady pace
• Good use of technical terminology

AREAS TO IMPROVE:
• Reduce filler words (5.7% detected)
• Increase speaking rate slightly (116 WPM is a bit slow)

TIPS:
• Practice pausing instead of using "um" or "like"
• Aim for 130-150 WPM for optimal clarity
```

## Technical Implementation

### Architecture

```
Voice Message → Telegram Bot
    ↓
Download Audio File (.ogg)
    ↓
Whisper API (Transcription)
    ↓
Speech Analysis Engine
    ↓
AI Feedback Generation
    ↓
Save to Database
    ↓
Send Results to User
```

### Database Schema

```javascript
VoiceAnswer {
  questionId: ObjectId,
  userId: ObjectId,
  transcription: {
    text: String,
    duration: Number,
    words: Array
  },
  analysis: {
    totalWords: Number,
    wordsPerMinute: Number,
    fillerWords: Array,
    totalFillers: Number,
    fillerPercentage: Number,
    longPauses: Number,
    clarityScore: Number,
    fluencyRating: String
  },
  feedback: String,
  communicationScore: Number,
  createdAt: Date
}
```

### API Calls

#### Whisper API
```javascript
const transcription = await openai.audio.transcriptions.create({
  file: audioFile,
  model: 'whisper-1',
  language: 'en',
  response_format: 'verbose_json',
  timestamp_granularities: ['word']
});
```

#### GPT-4 for Feedback
```javascript
const response = await openai.chat.completions.create({
  model: 'gpt-4o-mini',
  messages: [{ role: 'user', content: prompt }],
  temperature: 0.7,
  max_tokens: 500
});
```

## Cost Analysis

### Per Voice Message
- Whisper API: ~$0.006 per minute
- GPT-4o-mini: ~$0.002 per feedback
- Total: ~$0.008 per voice answer

### Example Costs
- 10 voice answers: $0.08
- 100 voice answers: $0.80
- 1000 voice answers: $8.00

## Best Practices

### For Users
1. **Speak clearly** at a moderate pace (130-150 WPM)
2. **Minimize filler words** by pausing instead
3. **Keep answers focused** (30-150 words ideal)
4. **Practice regularly** to improve metrics
5. **Review feedback** carefully for improvement

### For Developers
1. **Clean up audio files** after processing
2. **Handle errors gracefully** (network, API limits)
3. **Validate audio format** before processing
4. **Monitor API costs** and set limits
5. **Cache transcriptions** to avoid re-processing

## Troubleshooting

### Common Issues

**Voice message not processing**
- Check audio file format (Telegram sends .ogg)
- Verify Whisper API key is valid
- Ensure temp directory exists and is writable

**Inaccurate transcription**
- Background noise can affect accuracy
- Encourage users to record in quiet environment
- Consider adding noise reduction preprocessing

**High filler word count**
- May be false positives for legitimate word usage
- Adjust detection thresholds if needed
- Context-aware filtering can improve accuracy

## Future Enhancements

1. **Emotion Detection**: Analyze tone and confidence
2. **Pronunciation Analysis**: Identify mispronunciations
3. **Accent Adaptation**: Better support for non-native speakers
4. **Real-time Feedback**: Stream processing for instant feedback
5. **Comparison Mode**: Compare with expert answers
6. **Progress Tracking**: Track improvement over time
7. **Custom Vocabulary**: Industry-specific term recognition

## Privacy & Security

- Audio files are deleted immediately after processing
- Transcriptions stored securely in MongoDB
- No audio files retained on server
- Users can request data deletion anytime

## Limitations

1. **Audio Quality**: Poor quality affects transcription
2. **Background Noise**: Can reduce accuracy
3. **Accents**: May affect transcription accuracy
4. **Language**: Optimized for English only
5. **File Size**: Telegram limits voice messages to 20MB
6. **Duration**: Very long messages may timeout

## Statistics Tracking

Users can view their voice answer statistics:
```
/stats

🎤 VOICE ANSWERS:
Total Voice Responses: 15
Avg Clarity Score: 82/100
Avg Speaking Rate: 145 WPM
Avg Filler Words: 3.2%
```

## Integration with Existing Features

- Voice transcriptions saved as text answers
- Can use `/evaluate` for content evaluation
- Voice stats included in overall statistics
- Works seamlessly with session management
