# AI Career Mentor Telegram Bot

An intelligent Telegram bot powered by GPT-4 that helps professionals prepare for interviews through personalized question generation, real-time answer evaluation, and actionable improvement suggestions. Now with voice message support for speech analysis!

## Features

- 🎯 **Role-Specific Questions**: Generate tailored interview questions for any job role
- 🤖 **AI-Powered Evaluation**: Get detailed feedback with scoring (1-10) and improvement suggestions
- 🎤 **Voice Answer Support**: Record voice responses with speech-to-text transcription
- 🗣️ **Speech Analysis**: Clarity scoring, fluency rating, and filler word detection
- 📊 **Progress Tracking**: Monitor your performance with session statistics
- 💾 **Persistent Sessions**: Resume interviews anytime with MongoDB storage
- 🔄 **Question Diversity**: Intelligent rotation through technical, behavioral, and situational questions
- 📈 **Performance Analytics**: Track average scores and completion rates

## Voice Feature Highlights

- **Speech-to-Text**: Powered by OpenAI Whisper API
- **Filler Word Detection**: Identifies "um", "like", "basically", and 13+ other fillers
- **Speaking Rate Analysis**: Optimal 120-180 WPM range
- **Clarity Score**: 0-100 scoring based on multiple factors
- **Communication Feedback**: AI-generated tips for improvement

## Tech Stack

- **Backend**: Node.js
- **Database**: MongoDB with Mongoose ODM
- **AI**: OpenAI GPT-4o-mini + Whisper API
- **Bot Framework**: node-telegram-bot-api
- **Architecture**: Service Layer Pattern, MVC

## Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- Telegram Bot Token
- OpenAI API Key

### Installation

1. Clone repository:
```bash
git clone https://github.com/yourusername/ai-career-mentor.git
cd ai-career-mentor
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment:
```bash
cp .env.example .env
# Edit .env with your credentials
```

4. Start the bot:
```bash
npm start
```

## Usage

### Commands
- `/start` - Welcome message and bot introduction
- `/interview <role>` - Start interview session
- `/question` - Generate next interview question
- `/evaluate` - Get AI feedback on your answer
- `/stats` - View your performance statistics
- `/end` - Complete current interview session
- `/help` - Show all available commands

### Answering Questions
- **Text**: Type your answer as a message
- **Voice**: Record and send a voice message 🎤

### Example Workflow
```
/interview Data Scientist
[Bot generates question]
[Send voice message OR type answer]
/evaluate
[Bot provides detailed feedback]
/question
/end
```

## Documentation

- [Architecture Overview](docs/ARCHITECTURE.md)
- [Database ER Diagram](docs/ER_DIAGRAM.md)
- [Deployment Guide](docs/DEPLOYMENT_GUIDE.md)
- [Prompt Engineering](docs/PROMPT_ENGINEERING.md)
- [Voice Feature Guide](docs/VOICE_FEATURE.md)
- [Voice Examples](docs/VOICE_EXAMPLES.md)
- [Sample Conversations](docs/CONVERSATION_FLOW.md)
- [Resume Description](docs/RESUME_DESCRIPTION.md)

## Deployment

Deploy to your preferred platform:
- [Render](docs/DEPLOYMENT_GUIDE.md#option-1-deploy-to-render)
- [Railway](docs/DEPLOYMENT_GUIDE.md#option-2-deploy-to-railway)
- [Heroku](docs/DEPLOYMENT_GUIDE.md#option-3-deploy-to-heroku)
- [VPS](docs/DEPLOYMENT_GUIDE.md#option-4-deploy-to-vps-digitaloceanaws)

## License

MIT License
