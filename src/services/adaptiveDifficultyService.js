export class AdaptiveDifficultyService {
  static calculateDifficulty(userStats, recentScores) {
    // Calculate average of last 5 scores
    const recent = recentScores.slice(-5);
    const avgScore = recent.length > 0 
      ? recent.reduce((sum, s) => sum + s, 0) / recent.length 
      : 5;

    // Determine difficulty level
    if (avgScore >= 8.5) return 'expert';
    if (avgScore >= 7) return 'advanced';
    if (avgScore >= 5) return 'intermediate';
    return 'fundamental';
  }

  static getDifficultyPrompt(difficulty, role) {
    const prompts = {
      fundamental: `Generate a FUNDAMENTAL level question for ${role}.
Focus on:
- Basic concepts and definitions
- Simple problem-solving
- Core principles
- Entry-level understanding`,

      intermediate: `Generate an INTERMEDIATE level question for ${role}.
Focus on:
- Practical application
- Real-world scenarios
- Problem-solving with constraints
- Mid-level complexity`,

      advanced: `Generate an ADVANCED level question for ${role}.
Focus on:
- Complex scenarios
- Trade-off analysis
- Best practices
- Senior-level thinking`,

      expert: `Generate an EXPERT level question for ${role}.
Focus on:
- System design at scale
- Architecture decisions
- Performance optimization
- Production-level challenges
- Trade-offs and edge cases`
    };

    return prompts[difficulty] || prompts.intermediate;
  }

  static getSystemDesignPrompt(role) {
    const topics = [
      'Design a scalable URL shortener',
      'Design a distributed cache system',
      'Design a rate limiter',
      'Design a notification system',
      'Design a real-time chat application',
      'Design a video streaming platform',
      'Design a search autocomplete system',
      'Design a distributed file storage system'
    ];

    return topics[Math.floor(Math.random() * topics.length)];
  }

  static evaluateSystemDesign(answer) {
    const criteria = {
      databaseDesign: /database|sql|nosql|schema|table|index|partition/i.test(answer),
      caching: /cache|redis|memcache|cdn/i.test(answer),
      loadBalancing: /load.?balanc|distribut|horizontal.?scal|vertical.?scal/i.test(answer),
      scalability: /scal|throughput|latency|performance|bottleneck/i.test(answer),
      apiDesign: /api|endpoint|rest|graphql|http/i.test(answer),
      dataStructures: /hash|tree|queue|array|list|map/i.test(answer),
      security: /auth|security|encrypt|token|jwt/i.test(answer),
      monitoring: /monitor|log|metric|alert|observ/i.test(answer)
    };

    const score = Object.values(criteria).filter(Boolean).length;
    const maxScore = Object.keys(criteria).length;

    return {
      score: Math.round((score / maxScore) * 10),
      coverage: criteria,
      missingAreas: Object.entries(criteria)
        .filter(([_, mentioned]) => !mentioned)
        .map(([area]) => area)
    };
  }
}
