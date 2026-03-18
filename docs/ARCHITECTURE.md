# Backend Architecture

## System Overview

```
┌─────────────────────────────────────────────────────────────┐
│                     Telegram Bot API                         │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│                    Bot Controller                            │
│                    (src/bot.js)                              │
│  - Command handlers (/start, /interview, /question, etc.)   │
│  - Message routing                                           │
│  - Error handling                                            │
└──────────────────────┬──────────────────────────────────────┘
                       │
        ┌──────────────┼──────────────┬──────────────┐
        ▼              ▼              ▼              ▼
┌──────────────┐ ┌──────────┐ ┌──────────────┐ ┌──────────┐
│UserService   │ │Session   │ │Question      │ │AI        │
│              │ │Service   │ │Service       │ │Service   │
└──────┬───────┘ └────┬─────┘ └──────┬───────┘ └────┬─────┘
       │              │               │              │
       ▼              ▼               ▼              ▼
┌──────────────┐ ┌──────────┐ ┌──────────────┐ ┌──────────┐
│User Model    │ │Session   │ │Question      │ │OpenAI    │
│              │ │Model     │ │Model         │ │API       │
└──────┬───────┘ └────┬─────┘ └──────┬───────┘ └──────────┘
       │              │               │
       └──────────────┴───────────────┘
                      │
                      ▼
              ┌──────────────┐
              │   MongoDB    │
              └──────────────┘
```

## Layer Architecture

### 1. Controller Layer (bot.js)
- Handles Telegram bot commands
- Routes messages to appropriate services
- Manages user sessions
- Error handling and logging

### 2. Service Layer
- **UserService**: User management and statistics
- **SessionService**: Interview session lifecycle
- **QuestionService**: Question CRUD operations
- **AIService**: OpenAI integration and prompt engineering

### 3. Model Layer
- **User**: User profile and statistics
- **Session**: Interview session data
- **Question**: Questions, answers, and evaluations

### 4. External Services
- **Telegram Bot API**: User interface
- **OpenAI API**: AI-powered features
- **MongoDB**: Data persistence


## Directory Structure

```
ai-career-mentor/
├── src/
│   ├── bot.js                 # Main bot controller
│   ├── config/
│   │   └── database.js        # MongoDB connection
│   ├── models/
│   │   ├── User.js            # User schema
│   │   ├── Session.js         # Session schema
│   │   └── Question.js        # Question schema
│   └── services/
│       ├── userService.js     # User operations
│       ├── sessionService.js  # Session management
│       ├── questionService.js # Question operations
│       └── aiService.js       # AI integration
├── docs/
│   ├── ARCHITECTURE.md
│   ├── ER_DIAGRAM.md
│   ├── DEPLOYMENT_GUIDE.md
│   ├── RESUME_DESCRIPTION.md
│   └── CONVERSATION_FLOW.md
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## Data Flow

### Interview Session Flow
1. User sends `/interview <role>`
2. Bot creates User (if new) via UserService
3. SessionService creates new Session
4. AIService generates first question
5. QuestionService saves question to DB
6. Bot sends question to user

### Answer Evaluation Flow
1. User types answer
2. Bot saves answer via QuestionService
3. User sends `/evaluate`
4. AIService evaluates answer using GPT-4
5. QuestionService saves evaluation
6. Bot sends formatted feedback

## Key Design Patterns

### Service Layer Pattern
- Separates business logic from controllers
- Reusable service methods
- Easy to test and maintain

### Repository Pattern
- Mongoose models act as repositories
- Abstraction over database operations
- Easy to swap databases if needed

### Dependency Injection
- Services receive dependencies (OpenAI, DB)
- Easier testing with mocks
- Loose coupling

## Scalability Considerations

### Horizontal Scaling
- Stateless bot instances
- Session data in MongoDB
- Can run multiple bot instances

### Caching Strategy
- Cache user sessions in Redis
- Cache frequent queries
- Reduce database load

### Rate Limiting
- Implement per-user rate limits
- Prevent API abuse
- Protect OpenAI API costs
