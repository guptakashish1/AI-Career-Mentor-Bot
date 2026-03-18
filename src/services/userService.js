import { User } from '../models/User.js';

export class UserService {
  static async findOrCreate(telegramUser) {
    let user = await User.findOne({ telegramId: telegramUser.id.toString() });
    
    if (!user) {
      user = await User.create({
        telegramId: telegramUser.id.toString(),
        username: telegramUser.username,
        firstName: telegramUser.first_name,
        lastName: telegramUser.last_name
      });
    } else {
      user.lastActive = new Date();
      await user.save();
    }
    
    return user;
  }

  static async updateStats(userId, sessionCompleted = false) {
    const update = { lastActive: new Date() };
    if (sessionCompleted) {
      update.$inc = { totalSessions: 1 };
    }
    return User.findByIdAndUpdate(userId, update, { new: true });
  }

  static async incrementQuestions(userId) {
    return User.findByIdAndUpdate(
      userId,
      { $inc: { totalQuestions: 1 } },
      { new: true }
    );
  }
}
