export class StudyPlanService {
  static generateStudyPlan(weakAreas, targetDate, currentLevel) {
    const daysUntilTarget = this.calculateDays(targetDate);
    const plan = {
      overview: {
        duration: `${daysUntilTarget} days`,
        targetDate,
        focusAreas: weakAreas,
        difficulty: currentLevel
      },
      weeklySchedule: this.createWeeklySchedule(weakAreas, daysUntilTarget),
      dailyRoutine: this.createDailyRoutine(currentLevel),
      milestones: this.createMilestones(daysUntilTarget),
      resources: this.getResources(weakAreas)
    };

    return plan;
  }

  static calculateDays(targetDate) {
    const target = new Date(targetDate);
    const today = new Date();
    const diff = target - today;
    return Math.max(Math.ceil(diff / (1000 * 60 * 60 * 24)), 7);
  }

  static createWeeklySchedule(weakAreas, totalDays) {
    const weeks = Math.ceil(totalDays / 7);
    const schedule = [];

    for (let week = 1; week <= weeks; week++) {
      const focusArea = weakAreas[(week - 1) % weakAreas.length];
      
      schedule.push({
        week,
        focus: focusArea,
        monday: { topic: `${focusArea} - Theory`, hours: 2 },
        tuesday: { topic: `${focusArea} - Practice`, hours: 3 },
        wednesday: { topic: `${focusArea} - Problems`, hours: 3 },
        thursday: { topic: 'Mixed Practice', hours: 2 },
        friday: { topic: `${focusArea} - Advanced`, hours: 3 },
        saturday: { topic: 'Mock Interview', hours: 2 },
        sunday: { topic: 'Review & Rest', hours: 1 }
      });
    }

    return schedule;
  }

  static createDailyRoutine(level) {
    const routines = {
      fundamental: [
        { time: '09:00-10:00', activity: 'Theory Study', description: 'Learn new concepts' },
        { time: '10:00-11:30', activity: 'Easy Problems', description: 'Solve 3-4 problems' },
        { time: '11:30-12:00', activity: 'Break', description: 'Rest and review' },
        { time: '14:00-15:30', activity: 'Practice', description: 'More problems' },
        { time: '15:30-16:00', activity: 'Review', description: 'Review solutions' }
      ],
      intermediate: [
        { time: '09:00-10:00', activity: 'Advanced Theory', description: 'Deep dive concepts' },
        { time: '10:00-12:00', activity: 'Medium Problems', description: 'Solve 4-5 problems' },
        { time: '12:00-12:30', activity: 'Break', description: 'Rest' },
        { time: '14:00-16:00', activity: 'System Design', description: 'Design practice' },
        { time: '16:00-17:00', activity: 'Mock Interview', description: 'Practice interview' }
      ],
      advanced: [
        { time: '09:00-10:30', activity: 'Hard Problems', description: 'Challenging problems' },
        { time: '10:30-12:00', activity: 'System Design', description: 'Complex systems' },
        { time: '12:00-12:30', activity: 'Break', description: 'Rest' },
        { time: '14:00-16:00', activity: 'Mock Interviews', description: 'Full interviews' },
        { time: '16:00-17:00', activity: 'Behavioral Prep', description: 'STAR stories' }
      ]
    };

    return routines[level] || routines.intermediate;
  }

  static createMilestones(totalDays) {
    const milestones = [];
    const checkpoints = [
      Math.floor(totalDays * 0.25),
      Math.floor(totalDays * 0.5),
      Math.floor(totalDays * 0.75),
      totalDays
    ];

    const goals = [
      'Complete fundamentals, solve 30 easy problems',
      'Master intermediate concepts, solve 40 medium problems',
      'Practice system design, solve 20 hard problems',
      'Full mock interviews, placement ready'
    ];

    checkpoints.forEach((day, index) => {
      milestones.push({
        day,
        goal: goals[index],
        assessment: 'Take mock interview to evaluate progress'
      });
    });

    return milestones;
  }

  static getResources(weakAreas) {
    const resourceMap = {
      'System Design': {
        videos: ['System Design Primer', 'Gaurav Sen YouTube'],
        books: ['Designing Data-Intensive Applications'],
        practice: ['SystemDesignInterview.com', 'Educative Grokking']
      },
      'Data Structures': {
        videos: ['Abdul Bari Algorithms', 'MIT OpenCourseWare'],
        books: ['Introduction to Algorithms'],
        practice: ['LeetCode', 'HackerRank']
      },
      'Algorithms': {
        videos: ['William Fiset', 'Back To Back SWE'],
        books: ['Cracking the Coding Interview'],
        practice: ['LeetCode Patterns', 'Codeforces']
      },
      'Behavioral': {
        videos: ['Jeff H Sipe', 'Dan Croitor'],
        books: ['Cracking the PM Interview'],
        practice: ['Pramp', 'Interviewing.io']
      }
    };

    return weakAreas.map(area => ({
      area,
      resources: resourceMap[area] || resourceMap['Data Structures']
    }));
  }
}
