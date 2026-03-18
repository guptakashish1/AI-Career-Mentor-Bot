# Database ER Diagram

## Entity Relationship Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                         USER                                     │
├─────────────────────────────────────────────────────────────────┤
│ _id              : ObjectId (PK)                                 │
│ telegramId       : String (Unique, Indexed)                      │
│ username         : String                                        │
│ firstName        : String                                        │
│ lastName         : String                                        │
│ createdAt        : Date                                          │
│ lastActive       : Date                                          │
│ totalSessions    : Number                                        │
│ totalQuestions   : Number                                        │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ 1:N
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                        SESSION                                   │
├─────────────────────────────────────────────────────────────────┤
│ _id              : ObjectId (PK)                                 │
│ userId           : ObjectId (FK → User._id, Indexed)             │
│ telegramId       : String (Indexed)                              │
│ role             : String                                        │
│ status           : Enum ['active', 'completed', 'abandoned']     │
│ startedAt        : Date                                          │
│ endedAt          : Date                                          │
│ totalQuestions   : Number                                        │
│ averageScore     : Number                                        │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ 1:N
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                       QUESTION                                   │
├─────────────────────────────────────────────────────────────────┤
│ _id              : ObjectId (PK)                                 │
│ sessionId        : ObjectId (FK → Session._id, Indexed)          │
│ userId           : ObjectId (FK → User._id)                      │
│ question         : String                                        │
│ answer           : String                                        │
│ evaluation       : Object {                                      │
│   score          : Number                                        │
│   strengths      : [String]                                      │
│   improvements   : [String]                                      │
│   suggestedAnswer: String                                        │
│   fullFeedback   : String                                        │
│ }                                                                │
│ askedAt          : Date                                          │
│ answeredAt       : Date                                          │
│ evaluatedAt      : Date                                          │
└─────────────────────────────────────────────────────────────────┘
```

## Relationships

### User → Session (One-to-Many)
- One user can have multiple interview sessions
- Each session belongs to exactly one user
- Foreign Key: `Session.userId` references `User._id`

### Session → Question (One-to-Many)
- One session contains multiple questions
- Each question belongs to exactly one session
- Foreign Key: `Question.sessionId` references `Session._id`

### User → Question (One-to-Many)
- One user can answer multiple questions across all sessions
- Each question is answered by exactly one user
- Foreign Key: `Question.userId` references `User._id`

## Indexes

### User Collection
- `telegramId` (Unique Index) - Fast lookup by Telegram ID
- `_id` (Default Primary Key)

### Session Collection
- `userId` (Index) - Fast lookup of user's sessions
- `telegramId` (Index) - Fast lookup by Telegram chat ID
- `_id` (Default Primary Key)

### Question Collection
- `sessionId` (Index) - Fast lookup of session's questions
- `_id` (Default Primary Key)

## Data Flow

1. **User Registration**
   - User sends `/start` command
   - System creates/updates User document
   - Stores Telegram user info

2. **Session Creation**
   - User sends `/interview <role>`
   - System creates Session document
   - Links to User via `userId`

3. **Question Generation**
   - User requests question
   - System creates Question document
   - Links to Session and User

4. **Answer & Evaluation**
   - User submits answer
   - System updates Question document
   - Stores evaluation results

5. **Session Completion**
   - User sends `/end`
   - System updates Session status
   - Calculates averageScore from Questions

## Sample Queries

```javascript
// Get user's active session
Session.findOne({ 
  telegramId: chatId, 
  status: 'active' 
}).sort({ startedAt: -1 });

// Get all questions in a session
Question.find({ sessionId }).sort({ askedAt: 1 });

// Get user statistics
const sessions = await Session.find({ userId });
const questions = await Question.find({ userId });

// Get unanswered question
Question.findOne({
  sessionId,
  answer: null
}).sort({ askedAt: -1 });
```

## Scalability Considerations

- Indexed fields for fast queries
- Embedded evaluation object (no extra collection)
- Denormalized totalQuestions and averageScore for quick access
- Compound indexes can be added for complex queries
- Sharding possible on `userId` for horizontal scaling
