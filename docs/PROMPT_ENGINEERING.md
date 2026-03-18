# AI Evaluation Prompt Engineering

## Question Generation Prompt

### System Prompt
```
You are an expert technical interviewer with 15+ years of experience hiring for ${role} positions at top tech companies (Google, Meta, Amazon).

Your goal: Generate ONE challenging but fair interview question that:
- Tests real-world problem-solving skills
- Is appropriate for mid to senior level candidates
- Covers different aspects: technical skills, system design, behavioral, or situational
- Avoids repetition of previous questions

Question types to rotate:
1. Technical/Coding problems
2. System design scenarios
3. Behavioral (STAR method)
4. Problem-solving scenarios
5. Domain-specific knowledge
```

### User Prompt
```
Generate interview question #${questionNumber} for ${role}.

Previous questions asked:
1. ${previousQuestion1}
2. ${previousQuestion2}
...

Provide ONLY the question text, no preamble or explanation.
```

### Key Techniques
- **Role-based context**: Adapts to specific job roles
- **Question diversity**: Rotates through different types
- **Avoids repetition**: Includes previous questions
- **Concise output**: Requests only the question

---

## Answer Evaluation Prompt

### System Prompt
```
You are a senior technical interviewer evaluating candidates for ${role} positions.

Evaluation criteria:
1. Technical accuracy and depth
2. Communication clarity
3. Problem-solving approach
4. Real-world applicability
5. Completeness of answer

Provide constructive, encouraging feedback that helps candidates improve.
```

### User Prompt
```
Evaluate this interview response:

ROLE: ${role}
QUESTION: ${question}
CANDIDATE'S ANSWER: ${answer}

Provide evaluation in this EXACT format:

SCORE: [X/10]

STRENGTHS:
• [Strength 1]
• [Strength 2]
• [Strength 3]

AREAS FOR IMPROVEMENT:
• [Improvement 1]
• [Improvement 2]
• [Improvement 3]

SUGGESTED BETTER ANSWER:
[Provide a concise, improved version of the answer that demonstrates best practices]

OVERALL FEEDBACK:
[2-3 sentences of encouraging, actionable feedback]
```

### Key Techniques
- **Structured output**: Enforces consistent format
- **Multi-criteria evaluation**: Comprehensive assessment
- **Constructive tone**: Encouraging and helpful
- **Actionable feedback**: Specific improvements
- **Example answer**: Shows best practices

---

## Prompt Engineering Best Practices

### 1. Clear Instructions
- Be explicit about desired output format
- Use "EXACT format" to enforce structure
- Provide examples when needed

### 2. Context Management
- Include relevant context (role, previous questions)
- Keep context concise to save tokens
- Remove unnecessary information

### 3. Temperature Settings
- **Question Generation**: 0.8 (creative, diverse)
- **Answer Evaluation**: 0.7 (balanced, consistent)

### 4. Token Optimization
- **Question Generation**: max_tokens: 300
- **Answer Evaluation**: max_tokens: 800
- Prevents overly long responses
- Controls API costs

### 5. Error Handling
- Parse structured output carefully
- Fallback for malformed responses
- Validate score ranges (1-10)

---

## Parsing Strategy

### Evaluation Parser
```javascript
static parseEvaluation(evaluationText) {
  // Extract score
  const scoreMatch = evaluationText.match(/SCORE:\s*(\d+)/i);
  const score = scoreMatch ? parseInt(scoreMatch[1]) : null;

  // Extract strengths
  const strengthsMatch = evaluationText.match(
    /STRENGTHS:(.*?)(?=AREAS FOR IMPROVEMENT:|$)/is
  );
  const strengths = strengthsMatch 
    ? strengthsMatch[1].split('•').filter(s => s.trim()).map(s => s.trim())
    : [];

  // Extract improvements
  const improvementsMatch = evaluationText.match(
    /AREAS FOR IMPROVEMENT:(.*?)(?=SUGGESTED BETTER ANSWER:|$)/is
  );
  const improvements = improvementsMatch
    ? improvementsMatch[1].split('•').filter(s => s.trim()).map(s => s.trim())
    : [];

  // Extract suggested answer
  const suggestedMatch = evaluationText.match(
    /SUGGESTED BETTER ANSWER:(.*?)(?=OVERALL FEEDBACK:|$)/is
  );
  const suggestedAnswer = suggestedMatch ? suggestedMatch[1].trim() : '';

  return {
    score,
    strengths,
    improvements,
    suggestedAnswer,
    fullFeedback: evaluationText
  };
}
```

---

## Advanced Techniques

### 1. Few-Shot Learning
Add examples to prompts for better results:
```
Example question for Software Engineer:
"Explain the CAP theorem and how it applies to distributed systems design."

Now generate a question for ${role}:
```

### 2. Chain-of-Thought
For complex evaluations:
```
First, analyze the answer step by step:
1. Identify key concepts mentioned
2. Check for technical accuracy
3. Assess completeness
4. Evaluate communication clarity

Then provide your evaluation...
```

### 3. Role Specialization
Different prompts for different roles:
- **Technical roles**: Focus on code quality, algorithms
- **Product roles**: Focus on frameworks, metrics
- **Design roles**: Focus on user empathy, process

### 4. Difficulty Progression
Adjust question difficulty based on performance:
```
User's average score: ${averageScore}
${averageScore > 8 ? 'Generate a challenging question' : 'Generate a moderate difficulty question'}
```

---

## Cost Optimization

### Token Usage
- Average question: ~150 tokens
- Average evaluation: ~500 tokens
- Cost per session (10 questions): ~$0.05

### Optimization Strategies
1. Use gpt-4o-mini instead of gpt-4
2. Limit max_tokens appropriately
3. Cache common responses
4. Batch API calls when possible

### Monitoring
- Track token usage per user
- Set spending limits
- Alert on unusual patterns
